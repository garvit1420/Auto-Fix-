from django.db import models


class LocationPing(models.Model):
    """Only persisted while a booking is actively being tracked (trip replay);
    routine background pings just overwrite MechanicProfile.last_lat/lng
    instead, to avoid unbounded growth from idle location polling."""

    mechanic = models.ForeignKey(
        "mechanics.MechanicProfile", on_delete=models.CASCADE, related_name="location_pings"
    )
    booking = models.ForeignKey(
        "bookings.Booking",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="location_pings",
    )
    lat = models.FloatField()
    lng = models.FloatField()
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-recorded_at"]
        indexes = [models.Index(fields=["booking", "-recorded_at"])]

    def __str__(self):
        return f"Ping({self.lat}, {self.lng}) @ {self.recorded_at}"
