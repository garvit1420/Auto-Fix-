from django.db.models import Avg, Count
from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.mechanics.models import MechanicProfile


@receiver(post_save, sender="bookings.Review")
def update_mechanic_rating(sender, instance, **kwargs):
    """Keeps MechanicProfile.rating_avg/rating_count in sync whenever a review
    naming a mechanic as reviewee is saved. Cheap reads on the home-screen map
    matter far more than review-write throughput, hence the denormalization."""
    mechanic_profile = MechanicProfile.objects.filter(user=instance.reviewee).first()
    if mechanic_profile is None:
        return

    aggregate = instance.reviewee.reviews_received.aggregate(avg=Avg("rating"), count=Count("id"))
    mechanic_profile.rating_avg = aggregate["avg"] or 0
    mechanic_profile.rating_count = aggregate["count"] or 0
    mechanic_profile.save(update_fields=["rating_avg", "rating_count"])
