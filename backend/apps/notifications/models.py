from django.conf import settings
from django.db import models

from apps.utils.models import TimeStampedModel


class NotificationType(models.TextChoices):
    BOOKING_STATUS = "BOOKING_STATUS", "Booking Status"
    NEW_REQUEST = "NEW_REQUEST", "New Request"
    PAYMENT = "PAYMENT", "Payment"
    SYSTEM = "SYSTEM", "System"


class Notification(TimeStampedModel):
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications"
    )
    notification_type = models.CharField(
        max_length=30, choices=NotificationType.choices, default=NotificationType.SYSTEM
    )
    title = models.CharField(max_length=150)
    body = models.CharField(max_length=500, blank=True)
    related_booking = models.ForeignKey(
        "bookings.Booking",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
    )
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} → {self.recipient.email}"
