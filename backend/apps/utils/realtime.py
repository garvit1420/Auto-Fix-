from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer


def broadcast(group_name, event):
    """Send `event` (a dict with a "type" key, e.g. "booking.status_update")
    to every consumer subscribed to `group_name`. Callers should invoke this
    from within transaction.on_commit(...) so a broadcast never races ahead
    of the database write it describes."""
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(group_name, event)


def booking_group(booking_id):
    return f"booking_{booking_id}"


def user_group(user_id):
    return f"user_{user_id}"
