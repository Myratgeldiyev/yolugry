"""Notification text, rendered in the active language."""

from django.utils.translation import gettext_lazy as _

from .models import Notification

T = Notification.Type

TEMPLATES = {
    T.BOOK_REQUEST: _("%(name)s asks to join your trip %(route)s."),
    T.NEW_PASSENGER: _("%(name)s booked your trip %(route)s."),
    T.REQUEST_WITHDRAWN: _("%(name)s withdrew the request for %(route)s."),
    T.PASSENGER_LEFT: _("%(name)s left your trip %(route)s."),
    T.BOOKING_ACCEPTED: _("The driver accepted your request for %(route)s."),
    T.BOOKING_DECLINED: _("The driver declined your request for %(route)s."),
    T.TRIP_STARTED: _("Your trip %(route)s has started."),
    T.TRIP_FINISHED: _("Trip %(route)s is finished. Leave a review for the driver."),
    T.TRIP_CANCELED: _("The driver canceled the trip %(route)s."),
    T.REVIEW_RECEIVED: _("%(name)s left you a review."),
}


def render(n: Notification) -> str:
    route = f"{n.trip.from_city.name} → {n.trip.to_city.name}" if n.trip_id else ""
    name = n.actor.first_name if n.actor_id else ""
    return str(TEMPLATES[n.type]) % {"name": name, "route": route}
