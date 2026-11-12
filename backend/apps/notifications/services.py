"""Create notifications and deliver them over the socket and FCM.

Delivery runs after the surrounding transaction commits, so a rolled-back
booking never produces a notification on the user's screen.
"""

import logging

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction

from . import push
from .models import Notification

log = logging.getLogger(__name__)
T = Notification.Type


def group_name(user_id) -> str:
    return f"notifications_{user_id}"


def notify(user, type, *, actor=None, trip=None, booking=None) -> Notification:
    n = Notification.objects.create(user=user, type=type, actor=actor, trip=trip, booking=booking)
    transaction.on_commit(lambda: deliver(n))
    return n


def deliver(n: Notification) -> None:
    try:
        async_to_sync(get_channel_layer().group_send)(
            group_name(n.user_id), {"type": "notification.created", "id": n.id}
        )
    except Exception:  # Redis down must not break the request that caused it.
        log.exception("socket delivery failed for notification %s", n.id)
    push.send(n)


# Events, called from apps.trips.services and apps.reviews.services.


def notify_booking(booking) -> None:
    accepted = booking.status == booking.Status.ACCEPTED
    notify(
        booking.trip.driver,
        T.NEW_PASSENGER if accepted else T.BOOK_REQUEST,
        actor=booking.passenger,
        trip=booking.trip,
        booking=booking,
    )


def notify_passenger(booking, type) -> None:
    """Accepted / declined: the driver answered the passenger."""
    notify(booking.passenger, type, actor=booking.trip.driver, trip=booking.trip, booking=booking)


def notify_driver(booking, type) -> None:
    """Withdrawn / left: the passenger changed their mind."""
    notify(booking.trip.driver, type, actor=booking.passenger, trip=booking.trip, booking=booking)


def notify_trip_status(trip, passengers, type) -> None:
    for passenger in passengers:
        notify(passenger, type, actor=trip.driver, trip=trip)


def notify_review(review) -> None:
    notify(review.target, T.REVIEW_RECEIVED, actor=review.author, trip=review.trip)
