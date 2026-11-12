from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from apps.accounts.presence import is_online
from apps.accounts.serializers import PublicProfileSerializer
from apps.cars.serializers import UserCarSerializer
from apps.geo.models import City
from apps.geo.serializers import CitySerializer

from .models import MAX_SEATS, Booking, CancelReason, SearchHistory, Trip

TIME_FORMAT = "%H:%M"


def _viewer(context):
    request = context.get("request")
    user = getattr(request, "user", None)
    return user if user is not None and user.is_authenticated else None


def can_see_phones(trip: Trip, user) -> bool:
    """Phone numbers are shared only between the driver and accepted passengers."""
    if user is None:
        return False
    if trip.driver_id == user.pk:
        return True
    return any(
        b.passenger_id == user.pk and b.status == Booking.Status.ACCEPTED
        for b in trip.bookings.all()
    )


class CancelReasonSerializer(serializers.ModelSerializer):
    class Meta:
        model = CancelReason
        fields = ["id", "description"]


class DriverSerializer(PublicProfileSerializer):
    phone = serializers.SerializerMethodField()

    class Meta(PublicProfileSerializer.Meta):
        fields = [*PublicProfileSerializer.Meta.fields, "phone"]

    def get_phone(self, obj) -> str:
        trip = self.context.get("trip")
        return obj.phone if trip and can_see_phones(trip, _viewer(self.context)) else ""


class CarBriefSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    brand = serializers.CharField(source="model.brand.name")
    model = serializers.CharField(source="model.name")
    year = serializers.IntegerField()
    number = serializers.CharField()
    seats = serializers.IntegerField()
    thumbnail = serializers.SerializerMethodField()

    def get_thumbnail(self, car) -> str | None:
        photos = list(car.photos.all())
        if not photos:
            return None
        request = self.context.get("request")
        url = photos[0].image.url
        return request.build_absolute_uri(url) if request else url


class PassengerUserSerializer(PublicProfileSerializer):
    phone = serializers.SerializerMethodField()
    completed_trips_as_driver = serializers.SerializerMethodField()
    completed_trips_as_passenger = serializers.SerializerMethodField()
    is_online = serializers.SerializerMethodField()
    last_seen = serializers.SerializerMethodField()

    class Meta(PublicProfileSerializer.Meta):
        fields = [
            *PublicProfileSerializer.Meta.fields,
            "phone",
            "completed_trips_as_driver",
            "completed_trips_as_passenger",
            "is_online",
            "last_seen",
        ]

    def get_phone(self, obj) -> str:
        trip = self.context.get("trip")
        return obj.phone if trip and can_see_phones(trip, _viewer(self.context)) else ""

    def get_completed_trips_as_driver(self, obj) -> int:
        return completed_as_driver(obj)

    def get_completed_trips_as_passenger(self, obj) -> int:
        return completed_as_passenger(obj)

    def get_is_online(self, obj) -> bool:
        return is_online(obj)

    def get_last_seen(self, obj) -> str | None:
        return obj.last_seen.isoformat() if obj.last_seen else None


class BookingSerializer(serializers.ModelSerializer):
    """IDriverRequest and passenger entries: {id, user, person_count, ...}."""

    user = serializers.SerializerMethodField()
    active = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = ["id", "user", "person_count", "message", "status", "expire_date", "active"]

    def get_user(self, obj) -> dict:
        data = PassengerUserSerializer(obj.passenger, context=self.context).data
        data["person_count"] = obj.person_count
        return data

    def get_active(self, obj) -> bool:
        return obj.status == Booking.Status.ACCEPTED or (
            obj.status == Booking.Status.PENDING and not obj.is_expired
        )


def completed_as_driver(user) -> int:
    return Trip.objects.filter(driver=user, status=Trip.Status.FINISHED).count()


def completed_as_passenger(user) -> int:
    return Booking.objects.filter(
        passenger=user, status=Booking.Status.ACCEPTED, trip__status=Trip.Status.FINISHED
    ).count()


class TripSerializer(serializers.ModelSerializer):
    """ITrips result / IDriverTrips: one trip in a list."""

    from_city = CitySerializer()
    to_city = CitySerializer()
    driver = serializers.SerializerMethodField()
    car = serializers.SerializerMethodField()
    start_time = serializers.TimeField(format=TIME_FORMAT)
    end_time = serializers.TimeField(format=TIME_FORMAT)
    free_seats = serializers.SerializerMethodField()
    is_driver = serializers.SerializerMethodField()
    is_client = serializers.SerializerMethodField()
    my_booking = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()

    class Meta:
        model = Trip
        fields = [
            "id",
            "from_city",
            "to_city",
            "driver",
            "car",
            "is_client",
            "is_driver",
            "my_booking",
            "status",
            "date",
            "start_time",
            "end_time",
            "instant_booking",
            "price",
            "max_passengers",
            "free_seats",
        ]

    def _ctx(self, trip):
        return {**self.context, "trip": trip}

    def get_driver(self, trip) -> dict:
        return DriverSerializer(trip.driver, context=self._ctx(trip)).data

    def get_car(self, trip) -> dict:
        return CarBriefSerializer(trip.car, context=self.context).data

    def get_free_seats(self, trip) -> int:
        return trip.free_seats

    def get_status(self, trip) -> str:
        from .services import public_status

        return public_status(trip)

    def get_is_driver(self, trip) -> bool:
        user = _viewer(self.context)
        return bool(user and trip.driver_id == user.pk)

    def _my_booking(self, trip):
        user = _viewer(self.context)
        if user is None:
            return None
        mine = [b for b in trip.bookings.all() if b.passenger_id == user.pk]
        active = [
            b
            for b in mine
            if b.status == Booking.Status.ACCEPTED
            or (b.status == Booking.Status.PENDING and not b.is_expired)
        ]
        return (active or mine or [None])[-1]

    def get_is_client(self, trip) -> bool:
        booking = self._my_booking(trip)
        return bool(booking and booking.status == Booking.Status.ACCEPTED)

    def get_my_booking(self, trip) -> dict | None:
        booking = self._my_booking(trip)
        if booking is None:
            return None
        return {
            "id": booking.id,
            "status": "expired" if booking.is_expired else booking.status,
            "person_count": booking.person_count,
        }


class TripDetailSerializer(TripSerializer):
    """ITripResponse: adds the full car, passengers and (for the driver) requests."""

    car = serializers.SerializerMethodField()
    passengers = serializers.SerializerMethodField()
    book_requests = serializers.SerializerMethodField()

    class Meta(TripSerializer.Meta):
        fields = [*TripSerializer.Meta.fields, "passengers", "book_requests"]

    def get_car(self, trip) -> dict:
        return UserCarSerializer(trip.car, context=self.context).data

    def get_passengers(self, trip) -> list:
        accepted = [b for b in trip.bookings.all() if b.status == Booking.Status.ACCEPTED]
        return BookingSerializer(accepted, many=True, context=self._ctx(trip)).data

    def get_book_requests(self, trip) -> list:
        if not self.get_is_driver(trip):
            return []
        pending = [
            b
            for b in trip.bookings.all()
            if b.status == Booking.Status.PENDING and not b.is_expired
        ]
        return BookingSerializer(pending, many=True, context=self._ctx(trip)).data


class TripWriteSerializer(serializers.ModelSerializer):
    """Create/update form from add-driver-trip (car_id is ignored: the active car is used)."""

    from_city_id = serializers.PrimaryKeyRelatedField(
        source="from_city", queryset=City.objects.filter(is_active=True)
    )
    to_city_id = serializers.PrimaryKeyRelatedField(
        source="to_city", queryset=City.objects.filter(is_active=True)
    )
    start_time = serializers.TimeField()
    end_time = serializers.TimeField(required=False, allow_null=True)
    max_passengers = serializers.IntegerField(min_value=1, max_value=MAX_SEATS)

    class Meta:
        model = Trip
        fields = [
            "from_city_id",
            "to_city_id",
            "date",
            "start_time",
            "end_time",
            "price",
            "max_passengers",
            "instant_booking",
        ]

    def validate(self, attrs):
        start = attrs.get("from_city", getattr(self.instance, "from_city", None))
        end = attrs.get("to_city", getattr(self.instance, "to_city", None))
        if start and end and start == end:
            raise serializers.ValidationError(
                {"to_city_id": [_("Departure and destination must be different.")]}
            )
        # The frontend sends end_time = start_time when it has no arrival estimate.
        if attrs.get("end_time") and attrs.get("end_time") == attrs.get("start_time"):
            attrs["end_time"] = None
        return attrs


class StatusSerializer(serializers.Serializer):
    # Our values or the frontend's (active / continue / completed / cancelled).
    status = serializers.ChoiceField(
        choices=[*Trip.Status.values, "active", "continue", "completed", "cancelled"]
    )
    reason_id = serializers.IntegerField(required=False, allow_null=True)
    cancel_text = serializers.CharField(required=False, allow_blank=True, default="")


class BookSerializer(serializers.Serializer):
    person_count = serializers.IntegerField(min_value=1, max_value=MAX_SEATS, default=1)
    message = serializers.CharField(required=False, allow_blank=True, default="", max_length=500)
    wait_hours = serializers.IntegerField(required=False, min_value=1, max_value=72, default=24)

    def to_internal_value(self, data):
        data = data.copy() if hasattr(data, "copy") else dict(data)
        if "wait_hours" not in data and "wait_hour" in data:  # both spellings are sent
            data["wait_hours"] = data["wait_hour"]
        return super().to_internal_value(data)


class CancelSerializer(serializers.Serializer):
    reason_id = serializers.IntegerField(required=False, allow_null=True)
    cancel_text = serializers.CharField(required=False, allow_blank=True, default="")


class SearchHistorySerializer(serializers.ModelSerializer):
    from_city = CitySerializer()
    to_city = CitySerializer()

    class Meta:
        model = SearchHistory
        fields = ["id", "from_city", "to_city", "date", "person_count", "created_at"]


class MessageSerializer(serializers.Serializer):
    message = serializers.CharField()
