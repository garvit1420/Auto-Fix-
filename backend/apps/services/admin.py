from django.contrib import admin

from apps.services.models import Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "base_price", "is_active")
    list_filter = ("category", "is_active")
    search_fields = ("name", "category")
    prepopulated_fields = {"slug": ("name",)}
