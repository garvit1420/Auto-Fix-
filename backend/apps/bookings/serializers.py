from rest_framework import serializers

from apps.bookings.models import Booking, BookingStatusHistory, Review
from apps.services.models import Service
from apps.services.serializers import ServiceSerializer
from apps.users.models import Vehicle
from apps.users.serializers import VehicleSerializer


class BookingMechanicSummarySerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.SerializerMethodField()
    garage_name = serializers.CharField()
    rating_avg = serializers.DecimalField(max_digits=3, decimal_places=2)
    rating_count = serializers.IntegerField()
    last_lat = serializers.FloatField()
    last_lng = serializers.FloatField()

    def get_name(self, obj):
        full_name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return full_name or obj.garage_name or obj.user.email


class BookingStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_email = serializers.EmailField(source="changed_by.email", read_only=True, default=None)

    class Meta:
        model = BookingStatusHistory
        fields = ("from_status", "to_status", "changed_by_email", "changed_at", "notes")


class BookingSerializer(serializers.ModelSerializer):
    vehicle = serializers.PrimaryKeyRelatedField(queryset=Vehicle.objects.all(), write_only=True)
    service = serializers.PrimaryKeyRelatedField(queryset=Service.objects.filter(is_active=True), write_only=True)

    vehicle_detail = VehicleSerializer(source="vehicle", read_only=True)
    service_detail = ServiceSerializer(source="service", read_only=True)
    mechanic_detail = BookingMechanicSummarySerializer(source="mechanic", read_only=True)

    class Meta:
        model = Booking
        fields = (
            "id",
            "vehicle",
            "service",
            "vehicle_detail",
            "service_detail",
            "mechanic_detail",
            "description",
            "pickup_lat",
            "pickup_lng",
            "pickup_address",
            "status",
            "final_price",
            "cancel_reason",
            "created_at",
            "accepted_at",
            "on_the_way_at",
            "arrived_at",
            "started_at",
            "completed_at",
            "cancelled_at",
        )
        read_only_fields = (
            "id",
            "status",
            "final_price",
            "cancel_reason",
            "created_at",
            "accepted_at",
            "on_the_way_at",
            "arrived_at",
            "started_at",
            "completed_at",
            "cancelled_at",
        )

    def validate_vehicle(self, vehicle):
        request = self.context["request"]
        if vehicle.customer_id != request.user.customer_profile.pk:
            raise serializers.ValidationError("That vehicle does not belong to you.")
        return vehicle


class ReviewSerializer(serializers.ModelSerializer):
    reviewer_email = serializers.EmailField(source="reviewer.email", read_only=True)
    reviewee_email = serializers.EmailField(source="reviewee.email", read_only=True)

    class Meta:
        model = Review
        fields = ("id", "booking", "reviewer_email", "reviewee_email", "rating", "comment", "created_at")
        read_only_fields = ("id", "booking", "reviewer_email", "reviewee_email", "created_at")

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value
