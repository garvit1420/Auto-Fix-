from django.contrib import admin

from apps.bookings.models import Booking, BookingStatusHistory, Review


class BookingStatusHistoryInline(admin.TabularInline):
    model = BookingStatusHistory
    extra = 0
    readonly_fields = ("from_status", "to_status", "changed_by", "changed_at", "notes")
    can_delete = False


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "customer", "mechanic", "service", "status", "final_price", "created_at")
    list_filter = ("status", "service")
    search_fields = ("customer__user__email", "mechanic__user__email", "id")
    inlines = [BookingStatusHistoryInline]


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("booking", "reviewer", "reviewee", "rating", "created_at")
    list_filter = ("rating",)
