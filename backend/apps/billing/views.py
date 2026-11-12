import logging

from django.conf import settings
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils.translation import get_language
from drf_spectacular.utils import extend_schema
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services, stripe
from .models import Payment, Plan
from .serializers import (
    CreatePaymentSerializer,
    GiftCardSerializer,
    PaymentCreatedSerializer,
    PaymentStatusSerializer,
    PlanSerializer,
    UserSubscriptionSerializer,
)

log = logging.getLogger(__name__)
PARSERS = [MultiPartParser, FormParser, JSONParser]


class PlanListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = PlanSerializer
    pagination_class = None
    queryset = Plan.objects.filter(is_active=True)


class UserSubscriptionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses=UserSubscriptionSerializer)
    def get(self, request):
        sub = services.active_subscription(request.user)
        return Response(UserSubscriptionSerializer.of(sub, {"request": request}))


class CreatePaymentView(APIView):
    """Start Stripe Checkout; the frontend redirects to `formUrl`."""

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS

    @extend_schema(request=CreatePaymentSerializer, responses={201: PaymentCreatedSerializer})
    def post(self, request):
        serializer = CreatePaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        key = serializer.validated_data["plan_id"]
        lookup = Q(slug=key) | (Q(pk=int(key)) if key.isdigit() else Q())
        plan = get_object_or_404(Plan.objects.filter(is_active=True), lookup)
        lang = get_language() or settings.LANGUAGE_CODE
        base = f"{settings.FRONTEND_URL}/{lang}/premium"
        payment = services.start_checkout(
            request.user,
            plan,
            success_url=f"{base}/return?order={{PAYMENT_ID}}",
            cancel_url=f"{base}/fail",
            locale=lang,
        )
        return Response(
            {"orderId": str(payment.pk), "formUrl": payment.checkout_url},
            status=status.HTTP_201_CREATED,
        )


class PaymentStatusView(APIView):
    """Polled by the return page until the webhook has activated Premium."""

    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses=PaymentStatusSerializer)
    def get(self, request, pk):
        payment = get_object_or_404(Payment, pk=pk, user=request.user)
        return Response(
            {"status": payment.status, "is_premium": services.has_premium(request.user)}
        )


@extend_schema(exclude=True)
class StripeWebhookView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # Stripe signs the body instead (no CSRF either)

    def post(self, request):
        try:
            event = stripe.parse_webhook(request.body, request.headers.get("Stripe-Signature", ""))
        except stripe.StripeError as exc:
            log.warning("rejected Stripe webhook: %s", exc)
            return Response({"message": "invalid signature"}, status=status.HTTP_400_BAD_REQUEST)
        services.handle_event(event)
        return Response({"received": True})


class GiftCardActivateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS
    throttle_scope = "giftcard"

    @extend_schema(request=GiftCardSerializer, responses=UserSubscriptionSerializer)
    def put(self, request):
        serializer = GiftCardSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        sub = services.redeem(request.user, serializer.validated_data["code"])
        return Response(UserSubscriptionSerializer.of(sub, {"request": request}))
