from django.urls import path

from apps.payments.views import InvoiceDownloadView, PayBookingView, PaymentDetailView, PaymentHistoryView

urlpatterns = [
    path("history/", PaymentHistoryView.as_view(), name="payment-history"),
    path("<int:booking_id>/", PaymentDetailView.as_view(), name="payment-detail"),
    path("<int:booking_id>/pay/", PayBookingView.as_view(), name="payment-pay"),
    path("<int:booking_id>/invoice/", InvoiceDownloadView.as_view(), name="payment-invoice"),
]
