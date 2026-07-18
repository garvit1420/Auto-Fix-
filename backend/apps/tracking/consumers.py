from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.utils import timezone

from apps.authentication.constants import Roles
from apps.utils.realtime import booking_group


class BookingTrackingConsumer(AsyncJsonWebsocketConsumer):
    """ws/bookings/<booking_id>/ — scoped to exactly the two parties on that
    booking. Pushes status changes (fed by apps.bookings.services) and relays
    the mechanic's live location while the job is active."""

    async def connect(self):
        self.booking_id = self.scope["url_route"]["kwargs"]["booking_id"]
        self.group_name = booking_group(self.booking_id)
        user = self.scope["user"]

        if not user.is_authenticated:
            await self.close(code=4401)
            return

        if not await self._user_is_party_to_booking(user):
            await self.close(code=4403)
            return

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive_json(self, content, **kwargs):
        if content.get("type") == "location.update":
            await self._handle_location_update(content)

    async def _handle_location_update(self, content):
        user = self.scope["user"]
        if user.role != Roles.MECHANIC:
            return
        lat, lng = content.get("lat"), content.get("lng")
        if lat is None or lng is None:
            return

        await self._persist_location(user, lat, lng)
        await self.channel_layer.group_send(
            self.group_name,
            {
                "type": "booking.location_update",
                "lat": lat,
                "lng": lng,
                "recorded_at": timezone.now().isoformat(),
            },
        )

    async def booking_status_update(self, event):
        await self.send_json(event)

    async def booking_location_update(self, event):
        await self.send_json(event)

    @database_sync_to_async
    def _user_is_party_to_booking(self, user):
        from apps.bookings.models import Booking

        try:
            booking = Booking.objects.select_related("customer", "mechanic").get(pk=self.booking_id)
        except Booking.DoesNotExist:
            return False
        if user.role == Roles.CUSTOMER:
            return booking.customer.user_id == user.id
        if user.role == Roles.MECHANIC:
            return booking.mechanic_id is not None and booking.mechanic.user_id == user.id
        return False

    @database_sync_to_async
    def _persist_location(self, user, lat, lng):
        from apps.mechanics.models import MechanicProfile
        from apps.tracking.models import LocationPing

        mechanic = MechanicProfile.objects.get(user=user)
        mechanic.last_lat = lat
        mechanic.last_lng = lng
        mechanic.last_location_at = timezone.now()
        mechanic.save(update_fields=["last_lat", "last_lng", "last_location_at"])
        LocationPing.objects.create(mechanic=mechanic, booking_id=self.booking_id, lat=lat, lng=lng)
