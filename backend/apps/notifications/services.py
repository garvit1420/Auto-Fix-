from apps.notifications.models import Notification, NotificationType
from apps.notifications.tasks import send_email_notification
from apps.utils.realtime import broadcast, user_group


def notify(user, title, body="", notification_type=NotificationType.SYSTEM, related_booking=None, send_email=True):
    """Single entry point every app uses to notify a user — persists a
    Notification row, queues the async email, and pushes it over the user's
    WebSocket notification group. Other apps should call this rather than
    building emails/notifications themselves."""
    notification = Notification.objects.create(
        recipient=user,
        notification_type=notification_type,
        title=title,
        body=body,
        related_booking=related_booking,
    )
    if send_email and user.email:
        send_email_notification.delay(user.id, title, body)

    from apps.notifications.serializers import NotificationSerializer

    broadcast(
        user_group(user.id),
        {"type": "notification.new", "notification": NotificationSerializer(notification).data},
    )
    return notification
