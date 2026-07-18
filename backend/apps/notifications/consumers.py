from channels.generic.websocket import AsyncJsonWebsocketConsumer

from apps.utils.realtime import user_group


class UserNotificationConsumer(AsyncJsonWebsocketConsumer):
    """ws/notifications/ — every authenticated user auto-joins their own
    group on connect. Lets a mechanic learn of a brand-new request without
    polling, and lets a customer off the tracking screen still get pushed
    status updates."""

    async def connect(self):
        user = self.scope["user"]
        if not user.is_authenticated:
            await self.close(code=4401)
            return
        self.group_name = user_group(user.id)
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def notification_new(self, event):
        await self.send_json(event)
