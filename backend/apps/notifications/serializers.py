from rest_framework import serializers

from apps.accounts.serializers import _age
from apps.geo.serializers import CitySerializer
from apps.reviews.serializers import ReviewUserSerializer

from . import messages
from .models import Device, Notification


class NotificationUserSerializer(ReviewUserSerializer):
    last_name = serializers.CharField()
    age = serializers.SerializerMethodField()
    verified = serializers.SerializerMethodField()

    def get_age(self, obj) -> int | None:
        return _age(obj.birth_date)

    def get_verified(self, obj) -> bool:
        return False  # Sprint 6


class NotificationSerializer(serializers.ModelSerializer):
    """INotifications."""

    id = serializers.CharField(read_only=True)
    trip_id = serializers.SerializerMethodField()
    from_city = serializers.SerializerMethodField()
    to_city = serializers.SerializerMethodField()
    time = serializers.DateTimeField(source="created_at")
    message = serializers.SerializerMethodField()
    message_type = serializers.CharField(source="type")
    book_request = serializers.SerializerMethodField()
    passenger = serializers.SerializerMethodField()
    subscription = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = [
            "id",
            "trip_id",
            "from_city",
            "to_city",
            "time",
            "message",
            "book_request",
            "subscription",
            "passenger",
            "message_type",
            "read",
        ]

    def get_trip_id(self, obj) -> str | None:
        return str(obj.trip_id) if obj.trip_id else None

    def get_from_city(self, obj) -> dict | None:
        return CitySerializer(obj.trip.from_city).data if obj.trip_id else None

    def get_to_city(self, obj) -> dict | None:
        return CitySerializer(obj.trip.to_city).data if obj.trip_id else None

    def get_message(self, obj) -> str:
        return messages.render(obj)

    def _user(self, user) -> dict:
        return NotificationUserSerializer(user, context=self.context).data

    def get_book_request(self, obj) -> dict | None:
        if obj.type != Notification.Type.BOOK_REQUEST or not obj.booking_id:
            return None
        b = obj.booking
        # Plain dicts skip field rendering; the socket needs JSON-ready values.
        when = serializers.DateTimeField().to_representation
        return {
            "id": b.id,
            "user": self._user(b.passenger),
            "created_at": when(b.created_at),
            "modified_at": when(b.updated_at),
            "person_count": b.person_count,
            "expire_date": when(b.expire_date),
            # Accept/decline buttons only make sense while the request is pending.
            "active": b.status == b.Status.PENDING and not b.is_expired,
        }

    def get_passenger(self, obj) -> dict | None:
        if not obj.booking_id:
            return None
        b = obj.booking
        return {"id": b.id, "user": self._user(b.passenger), "person_count": b.person_count}

    def get_subscription(self, obj) -> None:
        return None  # Sprint 6 (Premium)


class DeviceSerializer(serializers.ModelSerializer):
    """iNotifyDev."""

    id = serializers.CharField(read_only=True)

    class Meta:
        model = Device
        fields = [
            "id",
            "name",
            "registration_id",
            "device_id",
            "active",
            "date_created",
            "type",
            "language",
        ]
        read_only_fields = ["id", "date_created"]
        # Re-registering a token updates the row (see DeviceView).
        extra_kwargs = {"registration_id": {"validators": []}}
