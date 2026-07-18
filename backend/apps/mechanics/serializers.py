from rest_framework import serializers

from apps.mechanics.models import MechanicDocument, MechanicProfile, VerificationStatus, WorkingHours
from apps.services.models import Service


class WorkingHoursSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkingHours
        fields = ("id", "day_of_week", "start_time", "end_time")
        read_only_fields = ("id",)

    def validate_day_of_week(self, value):
        mechanic = self.context["request"].user.mechanic_profile
        existing = mechanic.working_hours.filter(day_of_week=value)
        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)
        if existing.exists():
            raise serializers.ValidationError("Working hours for this day already exist.")
        return value


class MechanicDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = MechanicDocument
        fields = ("id", "doc_type", "file", "verified", "created_at")
        read_only_fields = ("id", "verified", "created_at")


class MechanicProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    first_name = serializers.CharField(source="user.first_name", required=False)
    last_name = serializers.CharField(source="user.last_name", required=False)
    phone_number = serializers.CharField(source="user.phone_number", required=False)
    working_hours = WorkingHoursSerializer(many=True, read_only=True)
    documents = MechanicDocumentSerializer(many=True, read_only=True)
    services_offered = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Service.objects.filter(is_active=True), required=False
    )

    class Meta:
        model = MechanicProfile
        fields = (
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "garage_name",
            "garage_address",
            "bio",
            "years_experience",
            "service_radius_km",
            "is_available",
            "verification_status",
            "rating_avg",
            "rating_count",
            "services_offered",
            "working_hours",
            "documents",
        )
        read_only_fields = ("verification_status", "rating_avg", "rating_count")

    def validate_is_available(self, value):
        if value and self.instance.verification_status != VerificationStatus.APPROVED:
            raise serializers.ValidationError("Only admin-approved mechanics can go online.")
        return value

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        for field, value in user_data.items():
            setattr(instance.user, field, value)
        if user_data:
            instance.user.save(update_fields=list(user_data.keys()))
        return super().update(instance, validated_data)


class MechanicPublicSerializer(serializers.ModelSerializer):
    """Public-facing shape for the customer-side nearby-mechanics list/detail.

    `id` here is the MechanicProfile pk — the same value Booking.mechanic
    expects — not the underlying User id, so the frontend can pass it straight
    through to booking creation without translation.
    """

    name = serializers.SerializerMethodField()
    services_offered = serializers.SlugRelatedField(many=True, read_only=True, slug_field="slug")
    # default=None so this serializer also works for plain (non-annotated)
    # querysets, e.g. the single-mechanic detail view.
    distance_km = serializers.FloatField(read_only=True, default=None)

    class Meta:
        model = MechanicProfile
        fields = (
            "id",
            "name",
            "garage_name",
            "bio",
            "rating_avg",
            "rating_count",
            "is_available",
            "services_offered",
            "last_lat",
            "last_lng",
            "distance_km",
        )

    def get_name(self, obj):
        full_name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return full_name or obj.garage_name or obj.user.email
