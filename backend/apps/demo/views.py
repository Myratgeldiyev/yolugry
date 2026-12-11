import hmac

from django.conf import settings
from django.utils.translation import gettext as _
from drf_spectacular.utils import extend_schema
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.accounts.serializers import TokenResponseSerializer, tokens_for

from .seed import DRIVER_EMAIL, PASSENGER_EMAIL, ensure_demo, reset_demo


class DemoLoginSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=["driver", "passenger"])


class DemoLoginView(APIView):
    """One-click login as the demo driver or passenger (when DEMO_MODE is on)."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_scope = "auth"

    @extend_schema(request=DemoLoginSerializer, responses=TokenResponseSerializer)
    def post(self, request):
        if not settings.DEMO_MODE:
            return Response(
                {"message": _("Demo mode is turned off.")}, status=status.HTTP_404_NOT_FOUND
            )
        serializer = DemoLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ensure_demo()
        email = DRIVER_EMAIL if serializer.validated_data["role"] == "driver" else PASSENGER_EMAIL
        return Response(tokens_for(User.objects.get(email=email)))


class DemoResetView(APIView):
    """Rebuild demo data. Called by the manual GitHub Action with X-Demo-Token."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    @extend_schema(request=None, responses={200: dict})
    def post(self, request):
        expected = settings.DEMO_RESET_TOKEN
        given = request.headers.get("X-Demo-Token", "")
        if not expected or not hmac.compare_digest(given, expected):
            return Response({"message": _("Not allowed.")}, status=status.HTTP_403_FORBIDDEN)
        return Response(reset_demo())
