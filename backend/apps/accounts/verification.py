"""Document verification: submit, review, and the statuses profiles show.

A user may submit a document when they have none of that kind or the last
one was rejected. Staff review it in the admin; the user is notified.
"""

from django.db import transaction
from django.utils import timezone
from django.utils.translation import gettext as _
from rest_framework.exceptions import ValidationError

from .models import Document

NONE = "none"


def latest(user, kind, cache: dict | None = None) -> Document | None:
    """The user's newest document of `kind`.

    Serializers pass a dict (their context) so one response loads each
    user's documents once.
    """
    if cache is None or user.pk not in cache:
        docs = {}
        for doc in Document.objects.filter(user=user).order_by("kind", "-created_at", "-id"):
            docs.setdefault(doc.kind, doc)
        if cache is None:
            return docs.get(kind)
        cache[user.pk] = docs
    return cache[user.pk].get(kind)


def status(user, kind, cache=None) -> str:
    doc = latest(user, kind, cache)
    return doc.status if doc else NONE


def reject_reason(user, kind, cache=None) -> str:
    doc = latest(user, kind, cache)
    return doc.reject_reason if doc and doc.status == Document.Status.REJECTED else ""


def is_verified(user, kind=Document.Kind.PASSPORT, cache=None) -> bool:
    return status(user, kind, cache) == Document.Status.VERIFIED


def submit(user, kind, front, selfie, back=None) -> Document:
    current = status(user, kind)
    if current == Document.Status.PENDING:
        raise ValidationError(_("Your document is already being checked."))
    if current == Document.Status.VERIFIED:
        raise ValidationError(_("This document is already verified."))
    doc = Document(user=user, kind=kind, front=front, selfie=selfie, back=back or "")
    doc.full_clean(exclude=["user"])
    doc.save()
    return doc


@transaction.atomic
def review(doc: Document, approve: bool, reason="") -> Document:
    from apps.notifications.models import Notification
    from apps.notifications.services import notify

    doc.status = Document.Status.VERIFIED if approve else Document.Status.REJECTED
    doc.reject_reason = "" if approve else reason[:300]
    doc.reviewed_at = timezone.now()
    doc.save(update_fields=["status", "reject_reason", "reviewed_at"])
    type_ = {
        (Document.Kind.PASSPORT, True): Notification.Type.PASSPORT_VERIFIED,
        (Document.Kind.PASSPORT, False): Notification.Type.PASSPORT_REJECTED,
        (Document.Kind.DRIVER_LICENSE, True): Notification.Type.LICENSE_VERIFIED,
        (Document.Kind.DRIVER_LICENSE, False): Notification.Type.LICENSE_REJECTED,
    }[(doc.kind, approve)]
    notify(doc.user, type_)
    return doc
