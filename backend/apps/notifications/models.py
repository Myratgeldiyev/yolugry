from django.conf import settings
from django.db import models
from django.utils.translation import gettext_lazy as _


class Notification(models.Model):
    """Something that happened to a user's trip or booking.

    The text is not stored: `message` is rendered from `type` in the reader's
    language, so a notification reads correctly after switching languages.
    """

    class Type(models.TextChoices):
        BOOK_REQUEST = "book_request", _("New booking request")
        NEW_PASSENGER = "new_passenger", _("New passenger")
        REQUEST_WITHDRAWN = "request_withdrawn", _("Request withdrawn")
        PASSENGER_LEFT = "passenger_left", _("Passenger left")
        BOOKING_ACCEPTED = "booking_accepted", _("Booking accepted")
        BOOKING_DECLINED = "booking_declined", _("Booking declined")
        TRIP_STARTED = "trip_started", _("Trip started")
        TRIP_FINISHED = "trip_finished", _("Trip finished")
        TRIP_CANCELED = "trip_canceled", _("Trip canceled")
        REVIEW_RECEIVED = "review_received", _("New review")
        PASSPORT_VERIFIED = "passport_verified", _("Passport verified")
        PASSPORT_REJECTED = "passport_rejected", _("Passport rejected")
        LICENSE_VERIFIED = "license_verified", _("Driver license verified")
        LICENSE_REJECTED = "license_rejected", _("Driver license rejected")
        SUBSCRIPTION_ACTIVATED = "subscription_activated", _("Premium activated")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications"
    )
    type = models.CharField(max_length=30, choices=Type.choices)
    # Who caused it (passenger, driver or reviewer).
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    trip = models.ForeignKey(
        "trips.Trip", null=True, blank=True, on_delete=models.CASCADE, related_name="+"
    )
    booking = models.ForeignKey(
        "trips.Booking", null=True, blank=True, on_delete=models.CASCADE, related_name="+"
    )
    read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        indexes = [models.Index(fields=["user", "read"])]

    def __str__(self):
        return f"{self.user}: {self.type}"


class Device(models.Model):
    """A browser registered for FCM push (iNotifyDev)."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="devices"
    )
    name = models.CharField(max_length=100, blank=True)
    registration_id = models.CharField(max_length=512, unique=True)
    device_id = models.CharField(max_length=150, blank=True)
    type = models.CharField(max_length=10, default="web")
    # Push text is rendered in the language the page had when it registered.
    language = models.CharField(max_length=5, default=settings.LANGUAGE_CODE)
    active = models.BooleanField(default=True)
    date_created = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user} {self.type} {self.name}"
