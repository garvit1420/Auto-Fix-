"""
Single choke point for every booking state change. All lifecycle DRF views
funnel through the functions here rather than mutating Booking directly, so
there is exactly one place that enforces valid transitions, records history,
and fires notifications.
"""

from django.db import transaction
from django.db.models import F
from django.utils import timezone

from apps.bookings.models import Booking, BookingStatus, BookingStatusHistory
from apps.mechanics.models import MechanicProfile, VerificationStatus
from apps.notifications.models import NotificationType
from apps.notifications.services import notify
from apps.utils.geo import annotate_distance_km
from apps.utils.realtime import booking_group, broadcast

# Fixed forward sequence once a mechanic is assigned, keyed by the status an
# advance call is trying to *reach* -> the status the booking must currently
# be in for that specific call to be valid. PENDING->ACCEPTED and the
# broadcast/decline flow are handled separately (accept_booking/decline_booking)
# since they involve assigning a mechanic, not just moving to the next state.
REQUIRED_CURRENT_STATUS = {
    BookingStatus.ON_THE_WAY: BookingStatus.ACCEPTED,
    BookingStatus.ARRIVED: BookingStatus.ON_THE_WAY,
    BookingStatus.STARTED: BookingStatus.ARRIVED,
    BookingStatus.COMPLETED: BookingStatus.STARTED,
}

TIMESTAMP_FIELD = {
    BookingStatus.ACCEPTED: "accepted_at",
    BookingStatus.ON_THE_WAY: "on_the_way_at",
    BookingStatus.ARRIVED: "arrived_at",
    BookingStatus.STARTED: "started_at",
    BookingStatus.COMPLETED: "completed_at",
    BookingStatus.CANCELLED: "cancelled_at",
}

# Cancellation is only allowed before work has actually started at the vehicle.
CANCELLABLE_STATUSES = {BookingStatus.PENDING, BookingStatus.ACCEPTED, BookingStatus.ON_THE_WAY}


class InvalidTransitionError(Exception):
    pass


def create_booking(customer_profile, vehicle, service, pickup_lat, pickup_lng, description="", pickup_address=""):
    if vehicle.customer_id != customer_profile.pk:
        raise InvalidTransitionError("That vehicle does not belong to you.")

    booking = Booking.objects.create(
        customer=customer_profile,
        vehicle=vehicle,
        service=service,
        description=description,
        pickup_lat=pickup_lat,
        pickup_lng=pickup_lng,
        pickup_address=pickup_address,
        final_price=service.base_price,
    )
    BookingStatusHistory.objects.create(
        booking=booking, from_status="", to_status=BookingStatus.PENDING, changed_by=customer_profile.user
    )
    transaction.on_commit(lambda: _notify_nearby_mechanics(booking))
    return booking


def _notify_nearby_mechanics(booking):
    nearby = annotate_distance_km(
        MechanicProfile.objects.filter(
            verification_status=VerificationStatus.APPROVED,
            is_available=True,
            last_lat__isnull=False,
            last_lng__isnull=False,
            services_offered=booking.service,
        ).exclude(declined_bookings=booking),
        booking.pickup_lat,
        booking.pickup_lng,
    ).filter(distance_km__lte=F("service_radius_km"))

    for mechanic in nearby:
        notify(
            mechanic.user,
            title="New service request nearby",
            body=f"{booking.service.name} needed {mechanic.distance_km:.1f} km away.",
            notification_type=NotificationType.NEW_REQUEST,
            related_booking=booking,
        )


@transaction.atomic
def accept_booking(booking_id, mechanic_profile):
    if not mechanic_profile.is_approved:
        raise InvalidTransitionError("Only admin-approved mechanics can accept requests.")
    if not mechanic_profile.is_available:
        raise InvalidTransitionError("Go online before accepting requests.")

    # Atomic conditional update — first mechanic to hit this wins the race;
    # every other concurrent accept attempt gets updated=0 and a clean error.
    updated = Booking.objects.filter(
        pk=booking_id, status=BookingStatus.PENDING, mechanic__isnull=True
    ).update(status=BookingStatus.ACCEPTED, mechanic=mechanic_profile, accepted_at=timezone.now())

    if not updated:
        raise InvalidTransitionError(
            "This request is no longer available — it may already be accepted or cancelled."
        )

    booking = Booking.objects.select_related("customer__user", "mechanic__user", "service").get(pk=booking_id)
    BookingStatusHistory.objects.create(
        booking=booking,
        from_status=BookingStatus.PENDING,
        to_status=BookingStatus.ACCEPTED,
        changed_by=mechanic_profile.user,
    )
    transaction.on_commit(lambda: _notify_customer(booking, "A mechanic accepted your request!"))
    transaction.on_commit(lambda: _broadcast_booking_status(booking))
    return booking


def decline_booking(booking, mechanic_profile):
    if booking.status != BookingStatus.PENDING:
        raise InvalidTransitionError("This request is no longer pending.")
    booking.declined_by.add(mechanic_profile)


def advance_booking(booking, actor, target_status, notes=""):
    """Mechanic-only: moves the booking to `target_status`, but only if it's
    currently in the exact status that precedes it — calling e.g. `complete`
    on a booking that's still ACCEPTED must fail, not silently perform
    whatever the "next" transition happens to be."""
    if not booking.mechanic_id or booking.mechanic.user_id != actor.id:
        raise InvalidTransitionError("Only the assigned mechanic can update this booking.")

    required_current = REQUIRED_CURRENT_STATUS.get(target_status)
    if required_current is None or booking.status != required_current:
        raise InvalidTransitionError(f"Booking cannot move to {target_status} from {booking.status}.")

    _record_transition(booking, target_status, actor, notes)
    return booking


def cancel_booking(booking, actor, reason=""):
    if booking.status not in CANCELLABLE_STATUSES:
        raise InvalidTransitionError(f"Booking cannot be cancelled from {booking.status}.")

    is_customer = booking.customer.user_id == actor.id
    is_mechanic = booking.mechanic_id and booking.mechanic.user_id == actor.id
    if not (is_customer or is_mechanic):
        raise InvalidTransitionError("You are not part of this booking.")

    booking.cancel_reason = reason
    _record_transition(booking, BookingStatus.CANCELLED, actor, notes=reason)
    return booking


def _record_transition(booking, to_status, actor, notes=""):
    from_status = booking.status
    booking.status = to_status
    timestamp_field = TIMESTAMP_FIELD.get(to_status)
    if timestamp_field:
        setattr(booking, timestamp_field, timezone.now())
    booking.save()

    BookingStatusHistory.objects.create(
        booking=booking, from_status=from_status, to_status=to_status, changed_by=actor, notes=notes
    )
    transaction.on_commit(lambda: _notify_status_change(booking, to_status, actor))
    transaction.on_commit(lambda: _broadcast_booking_status(booking))


def _notify_status_change(booking, new_status, actor):
    message = f"Booking #{booking.pk}: {booking.get_status_display()}"
    if booking.customer.user_id != actor.id:
        _notify_customer(booking, message)
    if booking.mechanic_id and booking.mechanic.user_id != actor.id:
        notify(
            booking.mechanic.user,
            title=message,
            body=booking.cancel_reason or "",
            notification_type=NotificationType.BOOKING_STATUS,
            related_booking=booking,
        )


def _broadcast_booking_status(booking):
    from apps.bookings.serializers import BookingSerializer

    broadcast(
        booking_group(booking.pk),
        {"type": "booking.status_update", "booking": BookingSerializer(booking).data},
    )


def _notify_customer(booking, message):
    notify(
        booking.customer.user,
        title=message,
        body=booking.cancel_reason or "",
        notification_type=NotificationType.BOOKING_STATUS,
        related_booking=booking,
    )
