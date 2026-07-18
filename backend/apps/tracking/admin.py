from django.contrib import admin

from apps.tracking.models import LocationPing


@admin.register(LocationPing)
class LocationPingAdmin(admin.ModelAdmin):
    list_display = ("mechanic", "booking", "lat", "lng", "recorded_at")
    list_filter = ("mechanic",)
