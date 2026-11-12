from datetime import timedelta

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _


class Plan(models.Model):
    """A Premium plan for drivers. Names and descriptions are translated."""

    slug = models.SlugField(unique=True, help_text="monthly, yearly, …")
    name = models.CharField(max_length=50)
    description = models.CharField(max_length=300, blank=True)
    duration_days = models.PositiveSmallIntegerField(validators=[MinValueValidator(1)])
    # What the page shows (TMT) and what Stripe test mode charges (USD cents).
    price = models.DecimalField(max_digits=8, decimal_places=2)
    stripe_amount = models.PositiveIntegerField(help_text="USD cents charged by Stripe")
    discount_percent = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.name


class Subscription(models.Model):
    """A paid (or gifted) Premium period. Several may follow each other."""

    class Source(models.TextChoices):
        STRIPE = "stripe", _("Stripe")
        GIFT = "gift", _("Gift card")
        ADMIN = "admin", _("Admin")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="subscriptions"
    )
    plan = models.ForeignKey(Plan, on_delete=models.PROTECT, related_name="+")
    source = models.CharField(max_length=10, choices=Source.choices)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-end_date"]
        indexes = [models.Index(fields=["user", "end_date"])]

    def __str__(self):
        return f"{self.user} {self.plan} until {self.end_date:%Y-%m-%d}"

    @property
    def is_active(self) -> bool:
        now = timezone.now()
        return self.start_date <= now < self.end_date


class Payment(models.Model):
    """One Stripe Checkout attempt; `orderId` for the frontend."""

    class Status(models.TextChoices):
        PENDING = "pending", _("Pending")
        PAID = "paid", _("Paid")
        EXPIRED = "expired", _("Expired")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="payments"
    )
    plan = models.ForeignKey(Plan, on_delete=models.PROTECT, related_name="+")
    amount = models.PositiveIntegerField(help_text="USD cents")
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    stripe_session_id = models.CharField(max_length=255, unique=True, null=True, blank=True)
    subscription = models.OneToOneField(
        Subscription, null=True, blank=True, on_delete=models.SET_NULL, related_name="payment"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"#{self.pk} {self.user} {self.plan} ({self.status})"


class GiftCard(models.Model):
    code = models.CharField(max_length=32, unique=True)
    plan = models.ForeignKey(Plan, on_delete=models.PROTECT, related_name="+")
    # Demo codes can be used by many people; normal codes once.
    max_uses = models.PositiveIntegerField(default=1)
    expires_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.code


class GiftCardUse(models.Model):
    card = models.ForeignKey(GiftCard, on_delete=models.CASCADE, related_name="uses")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="+")
    subscription = models.OneToOneField(Subscription, on_delete=models.CASCADE, related_name="+")
    used_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["card", "user"], name="gift_card_once_per_user")
        ]

    def __str__(self):
        return f"{self.card} → {self.user}"


def period_after(user, days: int) -> tuple:
    """A new period starts when the current one ends (or now)."""
    now = timezone.now()
    last = (
        Subscription.objects.filter(user=user, end_date__gt=now)
        .order_by("-end_date")
        .values_list("end_date", flat=True)
        .first()
    )
    start = max(now, last) if last else now
    return start, start + timedelta(days=days)
