from rest_framework import serializers

from apps.users.models import CustomerProfile, Vehicle


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = (
            "id",
            "vehicle_type",
            "registration_number",
            "fuel_type",
            "make",
            "model",
            "year",
            "is_default",
            "created_at",
        )
        read_only_fields = ("id", "created_at")

    def validate_registration_number(self, value):
        customer = self.context["request"].user.customer_profile
        existing = customer.vehicles.filter(registration_number__iexact=value)
        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)
        if existing.exists():
            raise serializers.ValidationError("You already have a vehicle with this registration number.")
        return value

    def create(self, validated_data):
        customer = self.context["request"].user.customer_profile
        if validated_data.get("is_default"):
            customer.vehicles.update(is_default=False)
        return Vehicle.objects.create(customer=customer, **validated_data)

    def update(self, instance, validated_data):
        if validated_data.get("is_default"):
            instance.customer.vehicles.exclude(pk=instance.pk).update(is_default=False)
        return super().update(instance, validated_data)


class CustomerProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    first_name = serializers.CharField(source="user.first_name", required=False)
    last_name = serializers.CharField(source="user.last_name", required=False)
    phone_number = serializers.CharField(source="user.phone_number", required=False)
    vehicles = VehicleSerializer(many=True, read_only=True)

    class Meta:
        model = CustomerProfile
        fields = (
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "default_address",
            "default_lat",
            "default_lng",
            "avatar",
            "vehicles",
        )

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        for field, value in user_data.items():
            setattr(instance.user, field, value)
        if user_data:
            instance.user.save(update_fields=list(user_data.keys()))
        return super().update(instance, validated_data)
