from django.conf import settings
from django.db import models

from apps.utils.models import TimeStampedModel


class BookingStatus(models.TextChoices):
    PENDING = "PENDING", "Pending"
    ACCEPTED = "ACCEPTED", "Accepted"
    ON_THE_WAY = "ON_THE_WAY", "On The Way"
    ARRIVED = "ARRIVED", "Arrived"
    STARTED = "STARTED", "Started"
    COMPLETED = "COMPLETED", "Completed"
    CANCELLED = "CANCELLED", "Cancelled"


class Booking(TimeStampedModel):
    customer = models.ForeignKey(
        "users.CustomerProfile", on_delete=models.CASCADE, related_name="bookings"
    )
    mechanic = models.ForeignKey(
        "mechanics.MechanicProfile",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="bookings",
    )
    vehicle = models.ForeignKey("users.Vehicle", on_delete=models.PROTECT, related_name="bookings")
    service = models.ForeignKey("services.Service", on_delete=models.PROTECT, related_name="bookings")

    description = models.TextField(blank=True)
    pickup_lat = models.FloatField()
    pickup_lng = models.FloatField()
    pickup_address = models.CharField(max_length=255, blank=True)

    status = models.CharField(max_length=20, choices=BookingStatus.choices, default=BookingStatus.PENDING)
    # Snapshotted from service.base_price at creation time, so a later admin
    # price change never retroactively alters a historical booking.
    final_price = models.DecimalField(max_digits=10, decimal_places=2)
    cancel_reason = models.CharField(max_length=255, blank=True)

    accepted_at = models.DateTimeField(null=True, blank=True)
    on_the_way_at = models.DateTimeField(null=True, blank=True)
    arrived_at = models.DateTimeField(null=True, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)

    # A pending request broadcasts to every nearby mechanic; declining doesn't
    # change booking.status (it stays PENDING for everyone else) — it just
    # removes this booking from that mechanic's own incoming-requests feed.
    declined_by = models.ManyToManyField(
        "mechanics.MechanicProfile", related_name="declined_bookings", blank=True
    )

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status", "-created_at"])]

    def __str__(self):
        return f"Booking #{self.pk} ({self.status})"


class BookingStatusHistory(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="history")
    from_status = models.CharField(max_length=20, blank=True)
    to_status = models.CharField(max_length=20)
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="+"
    )
    changed_at = models.DateTimeField(auto_now_add=True)
    notes = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ["changed_at"]
        verbose_name_plural = "Booking status histories"

    def __str__(self):
        return f"Booking #{self.booking_id}: {self.from_status or '—'} → {self.to_status}"


class Review(TimeStampedModel):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="reviews")
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews_given"
    )
    reviewee = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews_received"
    )
    rating = models.PositiveSmallIntegerField()
    comment = models.TextField(blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["booking", "reviewer"], name="unique_review_per_booking_per_reviewer"
            ),
            models.CheckConstraint(
                condition=models.Q(rating__gte=1) & models.Q(rating__lte=5),
                name="rating_between_1_and_5",
            ),
        ]

    def __str__(self):
        return f"Review({self.rating}★) on Booking #{self.booking_id}"
