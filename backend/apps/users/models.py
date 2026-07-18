from django.conf import settings
from django.db import models

from apps.utils.models import TimeStampedModel
from apps.utils.validators import validate_image_upload


class CustomerProfile(TimeStampedModel):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="customer_profile"
    )
    default_address = models.CharField(max_length=255, blank=True)
    default_lat = models.FloatField(null=True, blank=True)
    default_lng = models.FloatField(null=True, blank=True)
    avatar = models.ImageField(
        upload_to="avatars/customers/", blank=True, null=True, validators=[validate_image_upload]
    )

    def __str__(self):
        return f"CustomerProfile<{self.user.email}>"


class VehicleType(models.TextChoices):
    CAR = "CAR", "Car"
    MOTORCYCLE = "MOTORCYCLE", "Motorcycle"
    TRUCK = "TRUCK", "Truck"
    SUV = "SUV", "SUV"
    VAN = "VAN", "Van"
    OTHER = "OTHER", "Other"


class FuelType(models.TextChoices):
    PETROL = "PETROL", "Petrol"
    DIESEL = "DIESEL", "Diesel"
    ELECTRIC = "ELECTRIC", "Electric"
    HYBRID = "HYBRID", "Hybrid"
    CNG = "CNG", "CNG"


class Vehicle(TimeStampedModel):
    customer = models.ForeignKey(CustomerProfile, on_delete=models.CASCADE, related_name="vehicles")
    vehicle_type = models.CharField(max_length=20, choices=VehicleType.choices)
    registration_number = models.CharField(max_length=32)
    fuel_type = models.CharField(max_length=20, choices=FuelType.choices)
    make = models.CharField(max_length=64, blank=True)
    model = models.CharField(max_length=64, blank=True)
    year = models.PositiveIntegerField(null=True, blank=True)
    is_default = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["customer", "registration_number"], name="unique_vehicle_per_customer"
            )
        ]
        ordering = ["-is_default", "-created_at"]

    def __str__(self):
        return f"{self.registration_number} ({self.get_vehicle_type_display()})"
