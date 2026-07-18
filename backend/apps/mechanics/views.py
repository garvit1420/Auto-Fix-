from datetime import timedelta

from django.conf import settings
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.generics import ListAPIView, RetrieveAPIView, RetrieveUpdateAPIView
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.bookings.models import Booking, BookingStatus
from apps.mechanics.models import MechanicDocument, MechanicProfile, VerificationStatus, WorkingHours
from apps.mechanics.serializers import (
    MechanicDocumentSerializer,
    MechanicProfileSerializer,
    MechanicPublicSerializer,
    WorkingHoursSerializer,
)
from apps.tracking.models import LocationPing
from apps.utils.geo import annotate_distance_km
from apps.utils.permissions import IsMechanic
from apps.utils.realtime import booking_group, broadcast

ACTIVE_TRACKING_STATUSES = (
    BookingStatus.ACCEPTED,
    BookingStatus.ON_THE_WAY,
    BookingStatus.ARRIVED,
    BookingStatus.STARTED,
)


class MechanicProfileView(RetrieveUpdateAPIView):
    serializer_class = MechanicProfileSerializer
    permission_classes = [IsMechanic]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_object(self):
        return self.request.user.mechanic_profile


class MechanicDocumentViewSet(viewsets.ModelViewSet):
    serializer_class = MechanicDocumentSerializer
    permission_classes = [IsMechanic]
    http_method_names = ["get", "post", "delete"]

    def get_queryset(self):
        return MechanicDocument.objects.filter(mechanic=self.request.user.mechanic_profile)

    def perform_create(self, serializer):
        serializer.save(mechanic=self.request.user.mechanic_profile)


class WorkingHoursViewSet(viewsets.ModelViewSet):
    serializer_class = WorkingHoursSerializer
    permission_classes = [IsMechanic]

    def get_queryset(self):
        return WorkingHours.objects.filter(mechanic=self.request.user.mechanic_profile)

    def perform_create(self, serializer):
        serializer.save(mechanic=self.request.user.mechanic_profile)


class LocationUpdateView(APIView):
    """REST fallback for reporting a mechanic's current location — the primary
    path during an active job is the BookingTrackingConsumer WebSocket."""

    permission_classes = [IsMechanic]

    def post(self, request):
        try:
            lat = float(request.data["lat"])
            lng = float(request.data["lng"])
        except (KeyError, TypeError, ValueError):
            raise ValidationError("lat and lng are required and must be numeric.")

        profile = request.user.mechanic_profile
        profile.last_lat = lat
        profile.last_lng = lng
        profile.last_location_at = timezone.now()
        profile.save(update_fields=["last_lat", "last_lng", "last_location_at"])

        active_booking_ids = Booking.objects.filter(
            mechanic=profile, status__in=ACTIVE_TRACKING_STATUSES
        ).values_list("id", flat=True)
        for booking_id in active_booking_ids:
            LocationPing.objects.create(mechanic=profile, booking_id=booking_id, lat=lat, lng=lng)
            broadcast(
                booking_group(booking_id),
                {
                    "type": "booking.location_update",
                    "lat": lat,
                    "lng": lng,
                    "recorded_at": profile.last_location_at.isoformat(),
                },
            )
        return Response({"detail": "Location updated."})


class NearbyMechanicsView(ListAPIView):
    """Haversine-based search (see apps.utils.geo) — approved, online mechanics
    within `radius` km of (lat, lng), optionally filtered by service, nearest first."""

    serializer_class = MechanicPublicSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        params = self.request.query_params
        try:
            lat = float(params["lat"])
            lng = float(params["lng"])
        except (KeyError, TypeError, ValueError):
            raise ValidationError("lat and lng query parameters are required and must be numeric.")

        try:
            radius = float(params.get("radius", settings.DEFAULT_SEARCH_RADIUS_KM))
        except ValueError:
            raise ValidationError("radius must be numeric.")

        queryset = (
            MechanicProfile.objects.filter(
                verification_status=VerificationStatus.APPROVED,
                is_available=True,
                last_lat__isnull=False,
                last_lng__isnull=False,
            )
            .select_related("user")
            .prefetch_related("services_offered")
        )

        service_id = params.get("service_id")
        if service_id:
            queryset = queryset.filter(services_offered__id=service_id)

        queryset = annotate_distance_km(queryset, lat, lng)
        return queryset.filter(distance_km__lte=radius).order_by("distance_km")


class MechanicPublicDetailView(RetrieveAPIView):
    queryset = MechanicProfile.objects.filter(verification_status=VerificationStatus.APPROVED)
    serializer_class = MechanicPublicSerializer
    permission_classes = [permissions.AllowAny]


class MechanicReviewsView(ListAPIView):
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_serializer_class(self):
        from apps.bookings.serializers import ReviewSerializer

        return ReviewSerializer

    def get_queryset(self):
        from apps.bookings.models import Review

        mechanic = get_object_or_404(
            MechanicProfile, pk=self.kwargs["pk"], verification_status=VerificationStatus.APPROVED
        )
        return Review.objects.filter(reviewee=mechanic.user).select_related("reviewer").order_by("-created_at")


class MechanicEarningsView(APIView):
    """Daily/weekly/monthly earnings, computed on-read from PAID payments —
    cheap at Phase 1 volumes, so no Celery Beat aggregation job is needed yet."""

    permission_classes = [IsMechanic]

    def get(self, request):
        from django.db.models import Count, Sum
        from django.db.models.functions import TruncDate, TruncMonth, TruncWeek

        from apps.payments.models import Payment, PaymentStatus

        period_lookup = {
            "daily": (TruncDate, timedelta(days=30)),
            "weekly": (TruncWeek, timedelta(weeks=12)),
            "monthly": (TruncMonth, timedelta(days=365)),
        }
        period = request.query_params.get("period", "daily")
        if period not in period_lookup:
            raise ValidationError("period must be one of: daily, weekly, monthly")
        trunc_class, lookback = period_lookup[period]

        mechanic = request.user.mechanic_profile
        since = timezone.now() - lookback

        paid_payments = Payment.objects.filter(
            booking__mechanic=mechanic, status=PaymentStatus.PAID, paid_at__gte=since
        )
        buckets = (
            paid_payments.annotate(bucket=trunc_class("paid_at"))
            .values("bucket")
            .annotate(total=Sum("amount"), jobs=Count("id"))
            .order_by("bucket")
        )
        total_all_time = (
            Payment.objects.filter(booking__mechanic=mechanic, status=PaymentStatus.PAID).aggregate(
                total=Sum("amount")
            )["total"]
            or 0
        )

        return Response(
            {
                "period": period,
                "buckets": [
                    # TruncDate yields a date, TruncWeek/TruncMonth yield a
                    # datetime — both support isoformat() directly.
                    {"date": row["bucket"].isoformat(), "total": row["total"], "jobs": row["jobs"]}
                    for row in buckets
                ],
                "total_all_time": total_all_time,
            }
        )
