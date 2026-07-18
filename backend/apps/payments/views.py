from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.authentication.constants import Roles
from apps.bookings.models import Booking
from apps.payments.models import Payment, PaymentMethod
from apps.payments.serializers import PaymentSerializer
from apps.payments.services import PaymentError, pay_booking
from apps.utils.permissions import IsCustomer


def _assert_booking_party(user, booking):
    is_customer = booking.customer.user_id == user.id
    is_mechanic = booking.mechanic_id and booking.mechanic.user_id == user.id
    if not (is_customer or is_mechanic):
        raise PermissionDenied("You are not part of this booking.")


class PaymentDetailView(APIView):
    def get(self, request, booking_id):
        booking = get_object_or_404(Booking, pk=booking_id)
        _assert_booking_party(request.user, booking)
        payment = getattr(booking, "payment", None)
        if payment is None:
            return Response({"detail": "No payment record yet."}, status=404)
        return Response(PaymentSerializer(payment).data)


class PayBookingView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request, booking_id):
        booking = get_object_or_404(Booking, pk=booking_id, customer=request.user.customer_profile)
        method = request.data.get("method")
        if method not in PaymentMethod.values:
            raise ValidationError({"method": "A valid payment method is required."})
        try:
            payment, _invoice = pay_booking(booking, method)
        except PaymentError as exc:
            raise ValidationError(str(exc))
        return Response(PaymentSerializer(payment).data)


class PaymentHistoryView(ListAPIView):
    serializer_class = PaymentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == Roles.CUSTOMER:
            return Payment.objects.filter(booking__customer=user.customer_profile).order_by("-created_at")
        if user.role == Roles.MECHANIC:
            return Payment.objects.filter(booking__mechanic=user.mechanic_profile).order_by("-created_at")
        return Payment.objects.none()


class InvoiceDownloadView(APIView):
    def get(self, request, booking_id):
        booking = get_object_or_404(Booking, pk=booking_id)
        _assert_booking_party(request.user, booking)
        invoice = getattr(booking, "invoice", None)
        if invoice is None or not invoice.pdf_file:
            return Response({"detail": "Invoice not available yet."}, status=404)
        return FileResponse(
            invoice.pdf_file.open("rb"),
            as_attachment=True,
            filename=f"{invoice.invoice_number}.pdf",
            content_type="application/pdf",
        )
