from datetime import timedelta

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q, Sum
from django.db.models.functions import Coalesce
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

MAX_SEATS = 8


class CancelReason(models.Model):
    class Role(models.TextChoices):
        ANY = "any", _("Anyone")
        DRIVER = "driver", _("Driver")
        PASSENGER = "passenger", _("Passenger")

    description = models.CharField(max_length=200)
    role = models.CharField(max_length=10, choices=Role.choices, default=Role.ANY)
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.description


class TripQuerySet(models.QuerySet):
    def with_seats(self):
        """Annotate `booked_seats` (accepted bookings) and `free_seats_db`."""
        booked = Coalesce(
            Sum("bookings__person_count", filter=Q(bookings__status=Booking.Status.ACCEPTED)), 0
        )
        return self.annotate(booked_seats=booked).annotate(
            free_seats_db=models.F("max_passengers") - models.F("booked_seats")
        )

    def upcoming(self):
        today = timezone.localdate()
        return self.filter(status=Trip.Status.PLANNED, date__gte=today)


class Trip(models.Model):
    class Status(models.TextChoices):
        PLANNED = "planned", _("Planned")
        IN_PROGRESS = "in_progress", _("In progress")
        FINISHED = "finished", _("Finished")
        CANCELED = "canceled", _("Canceled")

    driver = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="driver_trips"
    )
    car = models.ForeignKey("cars.UserCar", on_delete=models.PROTECT, related_name="trips")
    from_city = models.ForeignKey("geo.City", on_delete=models.PROTECT, related_name="+")
    to_city = models.ForeignKey("geo.City", on_delete=models.PROTECT, related_name="+")
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField(null=True, blank=True)
    price = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10_000)], help_text="TMT per seat"
    )
    max_passengers = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(MAX_SEATS)]
    )
    instant_booking = models.BooleanField(default=False)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PLANNED)
    cancel_reason = models.ForeignKey(
        CancelReason, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    cancel_text = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = TripQuerySet.as_manager()

    class Meta:
        ordering = ["date", "start_time"]
        indexes = [models.Index(fields=["from_city", "to_city", "date", "status"])]
        constraints = [
            models.CheckConstraint(
                condition=~Q(from_city=models.F("to_city")), name="trip_cities_differ"
            )
        ]

    def __str__(self):
        return f"{self.from_city} → {self.to_city} {self.date} {self.start_time:%H:%M}"

    @property
    def booked_seats_count(self) -> int:
        if hasattr(self, "booked_seats"):
            return self.booked_seats
        return self.bookings.filter(status=Booking.Status.ACCEPTED).aggregate(
            n=Coalesce(Sum("person_count"), 0)
        )["n"]

    @property
    def free_seats(self) -> int:
        return max(self.max_passengers - self.booked_seats_count, 0)

    @property
    def is_open(self) -> bool:
        return self.status == self.Status.PLANNED and self.date >= timezone.localdate()


class BookingQuerySet(models.QuerySet):
    def pending(self):
        return self.filter(status=Booking.Status.PENDING, expire_date__gt=timezone.now())

    def active(self):
        """Pending (not expired) or accepted."""
        return self.filter(
            Q(status=Booking.Status.ACCEPTED)
            | Q(status=Booking.Status.PENDING, expire_date__gt=timezone.now())
        )


class Booking(models.Model):
    """A passenger's request for seats; becomes a passenger once accepted."""

    class Status(models.TextChoices):
        PENDING = "pending", _("Pending")
        ACCEPTED = "accepted", _("Accepted")
        DECLINED = "declined", _("Declined")
        WITHDRAWN = "withdrawn", _("Withdrawn by passenger")
        CANCELED = "canceled", _("Canceled")

    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="bookings")
    passenger = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings"
    )
    person_count = models.PositiveSmallIntegerField(
        default=1, validators=[MinValueValidator(1), MaxValueValidator(MAX_SEATS)]
    )
    message = models.CharField(max_length=500, blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    expire_date = models.DateTimeField()
    cancel_reason = models.ForeignKey(
        CancelReason, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    cancel_text = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = BookingQuerySet.as_manager()

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.passenger} × {self.person_count} on {self.trip_id} ({self.status})"

    @staticmethod
    def default_expiry(wait_hours: int) -> "timezone.datetime":
        return timezone.now() + timedelta(hours=wait_hours)

    @property
    def is_expired(self) -> bool:
        return self.status == self.Status.PENDING and self.expire_date <= timezone.now()


class SearchHistory(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="searches"
    )
    from_city = models.ForeignKey("geo.City", on_delete=models.CASCADE, related_name="+")
    to_city = models.ForeignKey("geo.City", on_delete=models.CASCADE, related_name="+")
    date = models.DateField(null=True, blank=True)
    person_count = models.PositiveSmallIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "search history"

    def __str__(self):
        return f"{self.user}: {self.from_city} → {self.to_city}"
