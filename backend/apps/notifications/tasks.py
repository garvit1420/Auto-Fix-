from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail


@shared_task
def send_email_notification(user_id, subject, message):
    from apps.authentication.models import User

    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return
    if not user.email:
        return
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=True)
