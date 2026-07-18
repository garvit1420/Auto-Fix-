from django.conf import settings
from django.db import models

from apps.utils.models import TimeStampedModel
from apps.utils.validators import validate_document_upload


class VerificationStatus(models.TextChoices):
    PENDING = "PENDING", "Pending"
    APPROVED = "APPROVED", "Approved"
    REJECTED = "REJECTED", "Rejected"


class MechanicProfile(TimeStampedModel):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mechanic_profile"
    )
    garage_name = models.CharField(max_length=150, blank=True)
    garage_address = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)
    years_experience = models.PositiveIntegerField(default=0)
    service_radius_km = models.FloatField(default=15.0)
    is_available = models.BooleanField(default=False)
    verification_status = models.CharField(
        max_length=20, choices=VerificationStatus.choices, default=VerificationStatus.PENDING
    )

    # Denormalized current location, overwritten on every ping — a full
    # per-ping history is only persisted (see apps.tracking.LocationPing)
    # while a booking is actively being tracked.
    last_lat = models.FloatField(null=True, blank=True)
    last_lng = models.FloatField(null=True, blank=True)
    last_location_at = models.DateTimeField(null=True, blank=True)

    # Denormalized rating, kept in sync by apps.mechanics.signals on Review save.
    rating_avg = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    rating_count = models.PositiveIntegerField(default=0)

    services_offered = models.ManyToManyField(
        "services.Service", related_name="mechanics", blank=True
    )

    def __str__(self):
        return f"MechanicProfile<{self.user.email}>"

    @property
    def is_approved(self):
        return self.verification_status == VerificationStatus.APPROVED


class DocumentType(models.TextChoices):
    LICENSE = "LICENSE", "License"
    ID_PROOF = "ID_PROOF", "ID Proof"
    GARAGE_REGISTRATION = "GARAGE_REGISTRATION", "Garage Registration"


class MechanicDocument(TimeStampedModel):
    mechanic = models.ForeignKey(MechanicProfile, on_delete=models.CASCADE, related_name="documents")
    doc_type = models.CharField(max_length=30, choices=DocumentType.choices)
    file = models.FileField(upload_to="mechanic_documents/", validators=[validate_document_upload])
    verified = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.get_doc_type_display()} — {self.mechanic.user.email}"


class WorkingHours(models.Model):
    class Weekday(models.IntegerChoices):
        MONDAY = 0, "Monday"
        TUESDAY = 1, "Tuesday"
        WEDNESDAY = 2, "Wednesday"
        THURSDAY = 3, "Thursday"
        FRIDAY = 4, "Friday"
        SATURDAY = 5, "Saturday"
        SUNDAY = 6, "Sunday"

    mechanic = models.ForeignKey(MechanicProfile, on_delete=models.CASCADE, related_name="working_hours")
    day_of_week = models.IntegerField(choices=Weekday.choices)
    start_time = models.TimeField()
    end_time = models.TimeField()

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["mechanic", "day_of_week"], name="unique_working_hours_per_day")
        ]
        ordering = ["day_of_week"]
        verbose_name_plural = "Working hours"
