import uuid
from decimal import Decimal

from django.core.files.base import ContentFile
from django.utils import timezone

from apps.bookings.models import BookingStatus
from apps.payments.models import Invoice, Payment, PaymentStatus
from apps.payments.pdf import render_invoice_pdf

TAX_RATE = Decimal("0.05")  # flat simulated platform/service fee


class PaymentError(Exception):
    pass


def pay_booking(booking, method):
    """Simulated payment: no real gateway call, just records the method,
    marks it paid, and generates the PDF invoice. Only completed bookings
    (i.e. work has actually been done) can be paid for."""
    if booking.status != BookingStatus.COMPLETED:
        raise PaymentError("Only a completed booking can be paid for.")

    payment, _ = Payment.objects.get_or_create(booking=booking, defaults={"amount": booking.final_price})
    if payment.status == PaymentStatus.PAID:
        raise PaymentError("This booking has already been paid.")

    payment.amount = booking.final_price
    payment.method = method
    payment.status = PaymentStatus.PAID
    payment.transaction_ref = f"SIM-{uuid.uuid4().hex[:12].upper()}"
    payment.paid_at = timezone.now()
    payment.save()

    invoice = _generate_invoice(booking, payment)
    return payment, invoice


def _generate_invoice(booking, payment):
    subtotal = booking.final_price
    tax = (subtotal * TAX_RATE).quantize(Decimal("0.01"))
    total = subtotal + tax

    invoice, _ = Invoice.objects.update_or_create(
        booking=booking,
        defaults={
            "invoice_number": f"INV-{booking.pk:06d}",
            "subtotal": subtotal,
            "tax": tax,
            "total": total,
        },
    )
    pdf_bytes = render_invoice_pdf(booking, payment, invoice)
    invoice.pdf_file.save(f"{invoice.invoice_number}.pdf", ContentFile(pdf_bytes), save=True)
    return invoice
