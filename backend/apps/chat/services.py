"""Who may chat, sending, reading, and fan-out to open sockets.

A chat belongs to a trip and connects its driver with one passenger who has
(or had) a pending or accepted booking on it. Every new message and read
receipt goes to the chat's socket group and to both users' notification
groups, so badges update on any page. A recipient with no open app gets a push.
"""

import logging

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import IntegrityError, transaction
from django.db.models import Count, F, OuterRef, Q, Subquery
from django.utils import timezone
from django.utils.translation import gettext as _
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.accounts.presence import is_online
from apps.notifications import push
from apps.notifications.services import group_name as notifications_group
from apps.trips.models import Booking, Trip

from .models import Conversation, Message

log = logging.getLogger(__name__)
MAX_LENGTH = 2000
CHAT_STATUSES = [Booking.Status.PENDING, Booking.Status.ACCEPTED]


def chat_group(conversation_id) -> str:
    return f"chat_{conversation_id}"


def _can_chat(trip: Trip, passenger_id) -> bool:
    return trip.bookings.filter(passenger_id=passenger_id, status__in=CHAT_STATUSES).exists()


def start(user, trip: Trip, other_id=None) -> tuple[Conversation, bool]:
    """Get or create the chat between `user` and the other side of `trip`."""
    if user.pk == trip.driver_id:
        if other_id is None:
            raise ValidationError({"user_id": [_("Choose a passenger of this trip.")]})
        passenger_id = int(other_id)
    else:
        if other_id is not None and int(other_id) != trip.driver_id:
            raise ValidationError({"user_id": [_("Passengers can write only to the driver.")]})
        passenger_id = user.pk
    if not _can_chat(trip, passenger_id):
        raise PermissionDenied(_("Chat is open to the driver and passengers who booked this trip."))
    try:
        with transaction.atomic():
            return Conversation.objects.get_or_create(
                trip=trip, passenger_id=passenger_id, defaults={"driver_id": trip.driver_id}
            )
    except IntegrityError:  # created by the other side at the same moment
        return Conversation.objects.get(trip=trip, passenger_id=passenger_id), False


def for_user(user):
    """The user's chats with `last_message_id` and `unread` annotations."""
    last = Message.objects.filter(conversation=OuterRef("pk")).order_by("-id").values("id")[:1]
    unread = Count(
        "messages",
        filter=~Q(messages__sender=user)
        & (
            Q(driver=user, messages__id__gt=F("driver_read_id"))
            | Q(passenger=user, messages__id__gt=F("passenger_read_id"))
        ),
    )
    return (
        Conversation.objects.filter(Q(driver=user) | Q(passenger=user))
        .select_related("driver", "passenger", "trip__from_city", "trip__to_city")
        .annotate(last_message_id=Subquery(last), unread=unread)
    )


def unread_total(user) -> int:
    return sum(c.unread for c in for_user(user))


def ensure_member(conversation: Conversation, user) -> None:
    if not conversation.is_member(user):
        raise PermissionDenied(_("This is not your chat."))


def send(conversation: Conversation, sender, text: str) -> Message:
    ensure_member(conversation, sender)
    text = (text or "").strip()
    if not text:
        raise ValidationError({"text": [_("Write a message.")]})
    if len(text) > MAX_LENGTH:
        raise ValidationError(
            {"text": [_("A message can be at most %(n)d characters.") % {"n": MAX_LENGTH}]}
        )
    if conversation.trip.status == Trip.Status.CANCELED:
        raise ValidationError(_("This trip was canceled; the chat is closed."))
    with transaction.atomic():
        message = Message.objects.create(conversation=conversation, sender=sender, text=text)
        # Writing means having read everything before it.
        field = "driver_read_id" if sender.pk == conversation.driver_id else "passenger_read_id"
        Conversation.objects.filter(pk=conversation.pk).update(
            updated_at=timezone.now(), **{field: message.id}
        )
        setattr(conversation, field, message.id)
    transaction.on_commit(lambda: _broadcast_message(conversation, message))
    return message


def mark_read(conversation: Conversation, user) -> int:
    """Mark everything read for `user`; returns the read message id."""
    ensure_member(conversation, user)
    last_id = conversation.messages.order_by("-id").values_list("id", flat=True).first() or 0
    field = "driver_read_id" if user.pk == conversation.driver_id else "passenger_read_id"
    if getattr(conversation, field) >= last_id:
        return last_id
    Conversation.objects.filter(pk=conversation.pk).update(**{field: last_id})
    setattr(conversation, field, last_id)
    _send_groups(
        [chat_group(conversation.pk), notifications_group(user.pk)],
        {"type": "chat.read", "conversation_id": conversation.pk, "user_id": user.pk,
         "read_id": last_id},
    )  # fmt: skip
    return last_id


def _broadcast_message(conversation: Conversation, message: Message) -> None:
    from .serializers import MessageSerializer

    payload = {
        "type": "chat.message",
        "conversation_id": conversation.pk,
        "message": MessageSerializer(message).data,
    }
    groups = [
        chat_group(conversation.pk),
        notifications_group(conversation.driver_id),
        notifications_group(conversation.passenger_id),
    ]
    _send_groups(groups, payload)
    # Open apps get the socket event; push reaches the others.
    recipient = (
        conversation.passenger
        if message.sender_id == conversation.driver_id
        else conversation.driver
    )
    if not is_online(recipient):
        try:
            push.send_chat(message, recipient)
        except Exception:  # push is best effort, like the socket fan-out
            log.exception("chat push failed")


def _send_groups(groups, payload) -> None:
    layer = get_channel_layer()
    try:
        for group in groups:
            async_to_sync(layer.group_send)(group, payload)
    except Exception:  # a broken layer must not fail the request
        log.exception("chat fan-out failed")
