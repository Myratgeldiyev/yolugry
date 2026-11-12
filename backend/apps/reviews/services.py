"""Who may review whom.

Only a finished trip can be reviewed, and only between its driver and an
accepted passenger. A passenger reviews the driver by default; a driver must
name the passenger. Each pair reviews each other at most once per trip.
"""

from django.db import IntegrityError, transaction
from django.db.models import Avg, Count
from django.utils.translation import gettext as _
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.trips.models import Booking, Trip

from .models import Review


def passenger_ids(trip: Trip) -> set[int]:
    return set(
        trip.bookings.filter(status=Booking.Status.ACCEPTED).values_list("passenger_id", flat=True)
    )


def create_review(author, trip: Trip, rating: int, text="", target_id=None) -> Review:
    if trip.status != Trip.Status.FINISHED:
        raise ValidationError(_("You can review a trip only after it is finished."))
    passengers = passenger_ids(trip)
    if author.pk == trip.driver_id:
        if target_id is None or int(target_id) not in passengers:
            raise ValidationError({"to_user_id": [_("Choose a passenger of this trip.")]})
        target_id = int(target_id)
    elif author.pk in passengers:
        if target_id is not None and int(target_id) != trip.driver_id:
            raise ValidationError({"to_user_id": [_("Passengers can review only the driver.")]})
        target_id = trip.driver_id
    else:
        raise PermissionDenied(_("Only the driver and passengers of this trip can leave a review."))
    try:
        with transaction.atomic():
            review = Review.objects.create(
                trip=trip, author=author, target_id=target_id, rating=rating, text=text[:1000]
            )
    except IntegrityError:
        raise ValidationError(_("You have already reviewed this trip.")) from None
    from apps.notifications.services import notify_review

    notify_review(review)
    return review


def rating_summary(user) -> tuple[float | None, int]:
    agg = Review.objects.filter(target=user).aggregate(avg=Avg("rating"), n=Count("id"))
    return (round(agg["avg"], 1) if agg["avg"] is not None else None), agg["n"]
