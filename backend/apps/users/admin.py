from django.contrib import admin

from apps.users.models import CustomerProfile, Vehicle


class VehicleInline(admin.TabularInline):
    model = Vehicle
    extra = 0


@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "default_address", "created_at")
    search_fields = ("user__email", "default_address")
    inlines = [VehicleInline]


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ("registration_number", "customer", "vehicle_type", "fuel_type", "is_default")
    list_filter = ("vehicle_type", "fuel_type", "is_default")
    search_fields = ("registration_number", "customer__user__email")
