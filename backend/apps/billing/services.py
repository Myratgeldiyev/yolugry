"""Premium: who has it, buying it with Stripe, and gift cards."""

from django.db import IntegrityError, transaction
from django.db.models import Q
from django.utils import timezone
from django.utils.translation import gettext as _
from rest_framework.exceptions import APIException, NotFound, ValidationError

from . import stripe
from .models import GiftCard, GiftCardUse, Payment, Plan, Subscription, period_after


class PaymentsUnavailable(APIException):
    status_code = 503
    default_code = "payments_unavailable"


def active_subscription(user) -> Subscription | None:
    if not getattr(user, "pk", None):
        return None
    cache = getattr(user, "_active_subscription", "unset")
    if cache == "unset":
        now = timezone.now()
        cache = (
            Subscription.objects.filter(user=user, start_date__lte=now, end_date__gt=now)
            .select_related("plan")
            .order_by("-end_date")
            .first()
        )
        user._active_subscription = cache
    return cache


def has_premium(user) -> bool:
    """Premium drivers get unlimited trips, a badge and higher search ranking."""
    return active_subscription(user) is not None


def prime_premium(users) -> None:
    """Load the active subscriptions of many users in one query."""
    users = [u for u in users if getattr(u, "pk", None)]
    if not users:
        return
    now = timezone.now()
    active = {}
    for sub in Subscription.objects.filter(
        user__in=users, start_date__lte=now, end_date__gt=now
    ).select_related("plan"):
        active.setdefault(sub.user_id, sub)
    for user in users:
        user._active_subscription = active.get(user.pk)


def premium_user_ids():
    """For annotating searches; a subquery of currently premium users."""
    now = timezone.now()
    return Subscription.objects.filter(start_date__lte=now, end_date__gt=now).values("user_id")


def _grant(user, plan, source) -> Subscription:
    from apps.notifications.models import Notification
    from apps.notifications.services import notify

    start, end = period_after(user, plan.duration_days)
    sub = Subscription.objects.create(
        user=user, plan=plan, source=source, start_date=start, end_date=end
    )
    user.__dict__.pop("_active_subscription", None)
    notify(user, Notification.Type.SUBSCRIPTION_ACTIVATED)
    return sub


def start_checkout(user, plan: Plan, success_url: str, cancel_url: str, locale: str) -> Payment:
    """`{PAYMENT_ID}` in success_url becomes the new payment's id."""
    if not stripe.enabled():
        raise PaymentsUnavailable(
            _("Card payments are not set up on this server. Try a gift card instead.")
        )
    payment = Payment.objects.create(user=user, plan=plan, amount=plan.stripe_amount)
    try:
        session = stripe.create_checkout_session(
            payment=payment,
            plan=plan,
            email=user.email,
            success_url=success_url.replace("{PAYMENT_ID}", str(payment.pk)),
            cancel_url=cancel_url,
            locale=locale,
        )
    except stripe.StripeError as exc:
        payment.delete()
        raise PaymentsUnavailable(_("The payment service is not available right now.")) from exc
    payment.stripe_session_id = session["id"]
    payment.save(update_fields=["stripe_session_id"])
    payment.checkout_url = session["url"]
    return payment


@transaction.atomic
def handle_event(event: dict) -> None:
    """Stripe webhook. Idempotent: Stripe may deliver an event more than once."""
    kind = event.get("type")
    session = event.get("data", {}).get("object", {})
    if kind not in ("checkout.session.completed", "checkout.session.expired"):
        return
    payment = (
        Payment.objects.select_for_update()
        .select_related("user", "plan")
        .filter(
            Q(stripe_session_id=session.get("id")) | Q(pk=_int(session.get("client_reference_id")))
        )
        .first()
    )
    if payment is None or payment.status != Payment.Status.PENDING:
        return
    if kind == "checkout.session.expired":
        payment.status = Payment.Status.EXPIRED
        payment.save(update_fields=["status"])
        return
    if session.get("payment_status") != "paid":
        return
    payment.subscription = _grant(payment.user, payment.plan, Subscription.Source.STRIPE)
    payment.status = Payment.Status.PAID
    payment.paid_at = timezone.now()
    payment.save(update_fields=["subscription", "status", "paid_at"])


def _int(value) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return 0


@transaction.atomic
def redeem(user, code: str) -> Subscription:
    card = (
        GiftCard.objects.select_for_update()
        .select_related("plan")
        .filter(code__iexact=(code or "").strip())
        .first()
    )
    if card is None or (card.expires_at and card.expires_at <= timezone.now()):
        raise NotFound(_("This gift card code is not valid."))
    if card.uses.filter(user=user).exists():
        raise ValidationError(_("You have already used this gift card."))
    if card.uses.count() >= card.max_uses:
        raise ValidationError(_("This gift card has already been used."))
    sub = _grant(user, card.plan, Subscription.Source.GIFT)
    try:
        with transaction.atomic():
            GiftCardUse.objects.create(card=card, user=user, subscription=sub)
    except IntegrityError:
        raise ValidationError(_("You have already used this gift card.")) from None
    return sub
