from django.shortcuts import get_object_or_404
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from apps.authentication.constants import Roles
from apps.bookings.models import Booking, BookingStatus, Review
from apps.bookings.serializers import BookingSerializer, BookingStatusHistorySerializer, ReviewSerializer
from apps.bookings.services import (
    InvalidTransitionError,
    accept_booking,
    advance_booking,
    cancel_booking,
    create_booking,
    decline_booking,
)
from apps.utils.geo import annotate_distance_km

BOOKING_RELATIONS = (
    "customer__user",
    "mechanic__user",
    "vehicle",
    "service",
)


class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        if user.role == Roles.CUSTOMER:
            return Booking.objects.filter(customer=user.customer_profile).select_related(*BOOKING_RELATIONS)
        if user.role == Roles.MECHANIC:
            return Booking.objects.filter(mechanic=user.mechanic_profile).select_related(*BOOKING_RELATIONS)
        return Booking.objects.none()

    def perform_create(self, serializer):
        if self.request.user.role != Roles.CUSTOMER:
            raise PermissionDenied("Only customers can request service.")
        data = serializer.validated_data
        booking = create_booking(
            customer_profile=self.request.user.customer_profile,
            vehicle=data["vehicle"],
            service=data["service"],
            pickup_lat=data["pickup_lat"],
            pickup_lng=data["pickup_lng"],
            description=data.get("description", ""),
            pickup_address=data.get("pickup_address", ""),
        )
        serializer.instance = booking

    @action(detail=False, methods=["get"])
    def incoming(self, request):
        """PENDING requests broadcast to this mechanic — not yet accepted by anyone,
        within their service radius, for a service they offer, not already declined."""
        if request.user.role != Roles.MECHANIC:
            raise PermissionDenied("Only mechanics can view incoming requests.")

        mechanic = request.user.mechanic_profile
        if mechanic.last_lat is None or mechanic.last_lng is None:
            return Response([])

        queryset = (
            Booking.objects.filter(status=BookingStatus.PENDING, service__in=mechanic.services_offered.all())
            .exclude(declined_by=mechanic)
            .select_related(*BOOKING_RELATIONS)
        )
        queryset = annotate_distance_km(queryset, mechanic.last_lat, mechanic.last_lng, "pickup_lat", "pickup_lng")
        queryset = queryset.filter(distance_km__lte=mechanic.service_radius_km).order_by("distance_km")

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def accept(self, request, pk=None):
        if request.user.role != Roles.MECHANIC:
            raise PermissionDenied("Only mechanics can accept requests.")
        try:
            booking = accept_booking(pk, request.user.mechanic_profile)
        except InvalidTransitionError as exc:
            raise ValidationError(str(exc))
        return Response(self.get_serializer(booking).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        if request.user.role != Roles.MECHANIC:
            raise PermissionDenied("Only mechanics can decline requests.")
        booking = get_object_or_404(Booking, pk=pk)
        try:
            decline_booking(booking, request.user.mechanic_profile)
        except InvalidTransitionError as exc:
            raise ValidationError(str(exc))
        return Response({"detail": "Declined."})

    def _advance(self, request, pk, target_status):
        booking = self.get_object()
        try:
            booking = advance_booking(booking, request.user, target_status)
        except InvalidTransitionError as exc:
            raise ValidationError(str(exc))
        return Response(self.get_serializer(booking).data)

    @action(detail=True, methods=["post"], url_path="on-the-way")
    def on_the_way(self, request, pk=None):
        return self._advance(request, pk, BookingStatus.ON_THE_WAY)

    @action(detail=True, methods=["post"])
    def arrived(self, request, pk=None):
        return self._advance(request, pk, BookingStatus.ARRIVED)

    @action(detail=True, methods=["post"])
    def start(self, request, pk=None):
        return self._advance(request, pk, BookingStatus.STARTED)

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        return self._advance(request, pk, BookingStatus.COMPLETED)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        try:
            booking = cancel_booking(booking, request.user, request.data.get("reason", ""))
        except InvalidTransitionError as exc:
            raise ValidationError(str(exc))
        return Response(self.get_serializer(booking).data)

    @action(detail=True, methods=["get"])
    def history(self, request, pk=None):
        booking = self.get_object()
        serializer = BookingStatusHistorySerializer(booking.history.all(), many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["get", "post"])
    def review(self, request, pk=None):
        booking = self.get_object()

        if request.method == "GET":
            return Response(ReviewSerializer(booking.reviews.all(), many=True).data)

        if booking.status != BookingStatus.COMPLETED:
            raise ValidationError("You can only review a completed booking.")
        if Review.objects.filter(booking=booking, reviewer=request.user).exists():
            raise ValidationError("You have already reviewed this booking.")

        if request.user.role == Roles.CUSTOMER:
            reviewee = booking.mechanic.user
        elif request.user.role == Roles.MECHANIC:
            reviewee = booking.customer.user
        else:
            raise PermissionDenied("Only booking participants can leave a review.")

        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review = Review.objects.create(
            booking=booking, reviewer=request.user, reviewee=reviewee, **serializer.validated_data
        )
        return Response(ReviewSerializer(review).data, status=201)
