from django.contrib import admin

from apps.mechanics.models import MechanicDocument, MechanicProfile, VerificationStatus, WorkingHours
from apps.notifications.services import notify


class MechanicDocumentInline(admin.TabularInline):
    model = MechanicDocument
    extra = 0


class WorkingHoursInline(admin.TabularInline):
    model = WorkingHours
    extra = 0


@admin.register(MechanicProfile)
class MechanicProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "garage_name",
        "verification_status",
        "is_available",
        "rating_avg",
        "rating_count",
    )
    list_filter = ("verification_status", "is_available")
    search_fields = ("user__email", "garage_name")
    inlines = [MechanicDocumentInline, WorkingHoursInline]
    actions = ["approve_mechanics", "reject_mechanics"]

    @admin.action(description="Approve selected mechanics")
    def approve_mechanics(self, request, queryset):
        updated = queryset.update(verification_status=VerificationStatus.APPROVED)
        for mechanic in queryset:
            notify(
                mechanic.user,
                title="You're verified!",
                body="Your mechanic account has been approved. You can now go online.",
            )
        self.message_user(request, f"{updated} mechanic(s) approved.")

    @admin.action(description="Reject selected mechanics")
    def reject_mechanics(self, request, queryset):
        updated = queryset.update(verification_status=VerificationStatus.REJECTED)
        for mechanic in queryset:
            notify(
                mechanic.user,
                title="Verification rejected",
                body="Your mechanic verification was rejected. Please contact support.",
            )
        self.message_user(request, f"{updated} mechanic(s) rejected.")


@admin.register(MechanicDocument)
class MechanicDocumentAdmin(admin.ModelAdmin):
    list_display = ("mechanic", "doc_type", "verified", "created_at")
    list_filter = ("doc_type", "verified")
