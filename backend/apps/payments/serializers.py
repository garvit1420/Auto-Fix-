from rest_framework import serializers

from apps.payments.models import Invoice, Payment


class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = ("invoice_number", "subtotal", "tax", "total", "pdf_file", "generated_at")


class PaymentSerializer(serializers.ModelSerializer):
    booking = serializers.IntegerField(source="booking_id", read_only=True)
    invoice = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = ("booking", "amount", "method", "status", "transaction_ref", "paid_at", "invoice")

    def get_invoice(self, payment):
        invoice = getattr(payment.booking, "invoice", None)
        return InvoiceSerializer(invoice).data if invoice else None
