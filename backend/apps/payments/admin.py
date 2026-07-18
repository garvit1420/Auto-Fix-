from django.contrib import admin

from apps.payments.models import Invoice, Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("booking", "amount", "method", "status", "paid_at")
    list_filter = ("method", "status")


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ("invoice_number", "booking", "total", "generated_at")
    search_fields = ("invoice_number",)
