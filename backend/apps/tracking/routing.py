from django.urls import re_path

from apps.tracking.consumers import BookingTrackingConsumer

websocket_urlpatterns = [
    re_path(r"^ws/bookings/(?P<booking_id>\d+)/$", BookingTrackingConsumer.as_asgi()),
]
