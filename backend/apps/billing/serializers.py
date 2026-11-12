from rest_framework import serializers

from .models import Plan, Subscription


class PlanSerializer(serializers.ModelSerializer):
    """IPlans."""

    plan_id = serializers.CharField(source="slug")
    price = serializers.DecimalField(max_digits=8, decimal_places=2, coerce_to_string=True)
    # What Stripe test mode charges, for the "you will be charged" line.
    charge_usd = serializers.SerializerMethodField()

    class Meta:
        model = Plan
        fields = [
            "id",
            "plan_id",
            "name",
            "description",
            "duration_days",
            "price",
            "discount_percent",
            "charge_usd",
        ]

    def get_charge_usd(self, obj) -> str:
        return f"{obj.stripe_amount / 100:.2f}"


class UserSubscriptionSerializer(serializers.Serializer):
    """IUserSub: the active period, or is_active false and nulls."""

    is_active = serializers.BooleanField()
    plan = PlanSerializer(allow_null=True)
    source = serializers.CharField(allow_null=True)
    start_date = serializers.DateTimeField(allow_null=True)
    end_date = serializers.DateTimeField(allow_null=True)

    @classmethod
    def of(cls, sub: Subscription | None, context=None) -> dict:
        if sub is None:
            data = {"is_active": False, "plan": None, "source": None}
            data |= {"start_date": None, "end_date": None}
        else:
            data = {
                "is_active": True,
                "plan": sub.plan,
                "source": sub.source,
                "start_date": sub.start_date,
                # Paid periods may follow each other; show the last end.
                "end_date": sub.user.subscriptions.order_by("-end_date")
                .values_list("end_date", flat=True)
                .first(),
            }
        return cls(data, context=context).data


class CreatePaymentSerializer(serializers.Serializer):
    plan_id = serializers.CharField(help_text="plan slug or numeric id")


class PaymentCreatedSerializer(serializers.Serializer):
    """ICreatePay."""

    orderId = serializers.CharField()  # noqa: N815 (frontend contract)
    formUrl = serializers.URLField()  # noqa: N815


class PaymentStatusSerializer(serializers.Serializer):
    status = serializers.CharField()
    is_premium = serializers.BooleanField()


class GiftCardSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=32)
