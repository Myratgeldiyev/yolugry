from drf_spectacular.utils import extend_schema
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Device, Notification
from .serializers import DeviceSerializer, NotificationSerializer

LIST_SIZE = 50


def notifications_for(user):
    return Notification.objects.filter(user=user).select_related(
        "actor",
        "trip__from_city__region",
        "trip__to_city__region",
        "booking__passenger",
    )


class NotificationListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer
    pagination_class = None

    def get_queryset(self):
        return notifications_for(self.request.user)[:LIST_SIZE]


class MarkAllReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(request=None, responses={200: dict})
    def post(self, request):
        n = Notification.objects.filter(user=request.user, read=False).update(read=True)
        return Response({"updated": n})


class DeviceView(APIView):
    """Register (or re-register) this browser's FCM token."""

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @extend_schema(request=DeviceSerializer, responses={201: DeviceSerializer})
    def post(self, request):
        serializer = DeviceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        # In form data a missing checkbox means False; a new registration means on.
        if "active" not in request.data:
            data["active"] = True
        device, created = Device.objects.update_or_create(
            registration_id=data.pop("registration_id"), defaults={**data, "user": request.user}
        )
        return Response(
            DeviceSerializer(device).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )
