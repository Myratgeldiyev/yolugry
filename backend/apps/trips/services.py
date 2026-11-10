"""Trip and booking rules. Views stay thin; every state change goes through here.

Seat changes lock the trip row (select_for_update) so two passengers can never
book the last seat at the same time.
"""

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from django.utils.translation import gettext as _
from rest_framework import status
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError

from apps.billing.services import has_premium
from apps.cars.models import UserCar

from .models import Booking, CancelReason, Trip


class PaymentRequired(APIException):
    status_code = status.HTTP_402_PAYMENT_REQUIRED
    default_code = "payment_required"


# planned → in_progress → finished; planned/in_progress → canceled
TRANSITIONS = {
    Trip.Status.PLANNED: {Trip.Status.IN_PROGRESS, Trip.Status.CANCELED},
    Trip.Status.IN_PROGRESS: {Trip.Status.FINISHED, Trip.Status.CANCELED},
    Trip.Status.FINISHED: set(),
    Trip.Status.CANCELED: set(),
}
# The frontend speaks the original API's vocabulary; the database uses ours.
PUBLIC_STATUS = {
    Trip.Status.PLANNED: "active",  # or "full" when no seats are left
    Trip.Status.IN_PROGRESS: "continue",
    Trip.Status.FINISHED: "completed",
    Trip.Status.CANCELED: "cancelled",
}
STATUS_ALIASES = {
    "active": Trip.Status.PLANNED,
    "continue": Trip.Status.IN_PROGRESS,
    "completed": Trip.Status.FINISHED,
    "cancelled": Trip.Status.CANCELED,
}


def public_status(trip: Trip) -> str:
    if trip.status == Trip.Status.PLANNED and trip.free_seats == 0:
        return "full"
    return PUBLIC_STATUS[trip.status]


def active_car_for(user) -> UserCar:
    car = UserCar.objects.filter(user=user, is_active=True).first()
    if car is None:
        raise ValidationError({"car": [_("Add your car before publishing a trip.")]})
    return car


def trips_this_month(user) -> int:
    start = timezone.localdate().replace(day=1)
    return Trip.objects.filter(driver=user, created_at__date__gte=start).count()


def check_trip_limit(user) -> None:
    limit = settings.FREE_TRIPS_PER_MONTH
    # Demo accounts are seeded with many trips; visitors must still be able to publish.
    if user.email.endswith(f"@{settings.DEMO_EMAIL_DOMAIN}"):
        return
    if not has_premium(user) and trips_this_month(user) >= limit:
        raise PaymentRequired(
            _("Free plan allows %(limit)d trips per month. Upgrade to Premium to publish more.")
            % {"limit": limit}
        )


def validate_schedule(date, start_time) -> None:
    now = timezone.localtime()
    if date < now.date() or (date == now.date() and start_time <= now.time()):
        raise ValidationError({"date": [_("The trip must start in the future.")]})


@transaction.atomic
def create_trip(driver, **data) -> Trip:
    car = active_car_for(driver)
    check_trip_limit(driver)
    validate_schedule(data["date"], data["start_time"])
    if data["max_passengers"] > car.seats:
        raise ValidationError(
            {"max_passengers": [_("Your car has only %(n)d seats.") % {"n": car.seats}]}
        )
    return Trip.objects.create(driver=driver, car=car, **data)


@transaction.atomic
def update_trip(trip: Trip, **data) -> Trip:
    trip = Trip.objects.select_for_update().get(pk=trip.pk)
    if trip.status != Trip.Status.PLANNED:
        raise ValidationError(_("Only planned trips can be edited."))
    if "date" in data or "start_time" in data:
        validate_schedule(data.get("date", trip.date), data.get("start_time", trip.start_time))
    seats = data.get("max_passengers", trip.max_passengers)
    if seats < trip.booked_seats_count:
        raise ValidationError(
            {
                "max_passengers": [
                    _("%(n)d seats are already booked.") % {"n": trip.booked_seats_count}
                ]
            }
        )
    if seats > trip.car.seats:
        raise ValidationError(
            {"max_passengers": [_("Your car has only %(n)d seats.") % {"n": trip.car.seats}]}
        )
    for field, value in data.items():
        setattr(trip, field, value)
    trip.save()
    return trip


def _reason(reason_id):
    if not reason_id:
        return None
    return CancelReason.objects.filter(pk=reason_id, is_active=True).first()


@transaction.atomic
def change_status(trip: Trip, new_status: str, reason_id=None, text="") -> Trip:
    trip = Trip.objects.select_for_update().get(pk=trip.pk)
    new_status = STATUS_ALIASES.get(new_status, new_status)
    if new_status not in TRANSITIONS.get(trip.status, set()):
        raise ValidationError(
            {"status": [_("Cannot change a %(old)s trip to %(new)s.")
                        % {"old": trip.status, "new": new_status}]}
        )  # fmt: skip
    trip.status = new_status
    if new_status == Trip.Status.CANCELED:
        trip.cancel_reason, trip.cancel_text = _reason(reason_id), text[:500]
        trip.bookings.filter(status__in=[Booking.Status.PENDING, Booking.Status.ACCEPTED]).update(
            status=Booking.Status.CANCELED, updated_at=timezone.now()
        )
    trip.save()
    return trip


@transaction.atomic
def book(trip: Trip, passenger, person_count: int, message="", wait_hours=24) -> Booking:
    trip = Trip.objects.select_for_update().get(pk=trip.pk)
    if trip.driver_id == passenger.pk:
        raise ValidationError(_("You cannot book your own trip."))
    if not trip.is_open:
        raise ValidationError(_("This trip is no longer available."))
    if Booking.objects.active().filter(trip=trip, passenger=passenger).exists():
        raise ValidationError(_("You already have a booking on this trip."))
    if person_count > trip.free_seats:
        raise ValidationError(
            {"person_count": [_("Only %(n)d seats are left.") % {"n": trip.free_seats}]}
        )
    return Booking.objects.create(
        trip=trip,
        passenger=passenger,
        person_count=person_count,
        message=message[:500],
        status=Booking.Status.ACCEPTED if trip.instant_booking else Booking.Status.PENDING,
        expire_date=Booking.default_expiry(max(1, min(wait_hours, 72))),
    )


@transaction.atomic
def accept(trip: Trip, booking: Booking) -> Booking:
    trip = Trip.objects.select_for_update().get(pk=trip.pk)
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    if booking.status != Booking.Status.PENDING or booking.is_expired:
        raise ValidationError(_("This request is no longer pending."))
    if not trip.is_open:
        raise ValidationError(_("This trip is no longer available."))
    if booking.person_count > trip.free_seats:
        raise ValidationError(_("Not enough free seats to accept this request."))
    booking.status = Booking.Status.ACCEPTED
    booking.save(update_fields=["status", "updated_at"])
    return booking


def decline(booking: Booking) -> Booking:
    if booking.status != Booking.Status.PENDING:
        raise ValidationError(_("This request is no longer pending."))
    booking.status = Booking.Status.DECLINED
    booking.save(update_fields=["status", "updated_at"])
    return booking


def withdraw(trip: Trip, passenger) -> Booking:
    booking = Booking.objects.pending().filter(trip=trip, passenger=passenger).first()
    if booking is None:
        raise ValidationError(_("You have no pending request on this trip."))
    booking.status = Booking.Status.WITHDRAWN
    booking.save(update_fields=["status", "updated_at"])
    return booking


def leave(trip: Trip, passenger, reason_id=None, text="") -> Booking:
    booking = trip.bookings.filter(passenger=passenger, status=Booking.Status.ACCEPTED).first()
    if booking is None:
        raise ValidationError(_("You are not a passenger on this trip."))
    if trip.status not in (Trip.Status.PLANNED, Trip.Status.IN_PROGRESS):
        raise ValidationError(_("This trip is no longer available."))
    booking.status = Booking.Status.CANCELED
    booking.cancel_reason, booking.cancel_text = _reason(reason_id), text[:500]
    booking.save()
    return booking


def ensure_driver(trip: Trip, user) -> None:
    if trip.driver_id != user.pk:
        raise PermissionDenied(_("Only the driver can do this."))
