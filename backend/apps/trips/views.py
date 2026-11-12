from datetime import timedelta

from django.db.models import Avg, Count, Exists, OuterRef, Prefetch
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.translation import gettext as _
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics, permissions, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.billing.services import premium_user_ids, prime_premium
from apps.geo.models import City
from apps.geo.serializers import CitySerializer

from . import services
from .filters import apply_trip_filters, date_param, int_param
from .models import Booking, CancelReason, SearchHistory, Trip
from .serializers import (
    BookingSerializer,
    BookSerializer,
    CancelReasonSerializer,
    CancelSerializer,
    MessageSerializer,
    SearchHistorySerializer,
    StatusSerializer,
    TripDetailSerializer,
    TripSerializer,
    TripWriteSerializer,
)

PARSERS = [MultiPartParser, FormParser, JSONParser]
# Premium drivers (driver_premium) come first among trips of the same day in
# the default order, and break ties in the orders the user picks.
ORDERINGS = {
    "price": ["price", "date", "start_time", "-driver_premium"],
    "-price": ["-price", "date", "start_time", "-driver_premium"],
    "start_time": ["date", "start_time", "-driver_premium"],
    "-start_time": ["-date", "-start_time", "-driver_premium"],
    "date": ["date", "-driver_premium", "start_time"],
}
SEARCH_HISTORY_SIZE = 10


def trip_queryset():
    return (
        Trip.objects.with_seats()
        .select_related(
            "driver",
            "car__model__brand",
            "from_city__region",
            "to_city__region",
        )
        .prefetch_related(
            "car__photos",
            Prefetch("bookings", queryset=Booking.objects.select_related("passenger")),
        )
    )


class TripPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 50


@extend_schema(
    parameters=[
        OpenApiParameter(name, str)
        for name in (
            "from_city",
            "to_city",
            "date",
            "person_count",
            "start_time_from",
            "start_time_to",
            "ordering",
        )  # fmt: skip
    ]
)
class TripSearchView(generics.ListAPIView):
    """Public search over upcoming trips with free seats."""

    serializer_class = TripSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = TripPagination

    def get_queryset(self):
        params = self.request.query_params
        qs = apply_trip_filters(trip_queryset().upcoming().filter(free_seats_db__gt=0), params)
        if (day := date_param(params, "date")) is not None:
            qs = qs.filter(date=day)
        qs = qs.annotate(
            driver_premium=Exists(premium_user_ids().filter(user_id=OuterRef("driver")))
        )
        return qs.order_by(*ORDERINGS.get(params.get("ordering", ""), ORDERINGS["date"]))

    def list(self, request, *args, **kwargs):
        self._remember_search()
        return super().list(request, *args, **kwargs)

    def paginate_queryset(self, queryset):
        page = super().paginate_queryset(queryset)
        # One query for the Premium badges of the drivers on this page.
        prime_premium([trip.driver for trip in page or []])
        return page

    def _remember_search(self):
        params = self.request.query_params
        user = self.request.user
        from_city, to_city = int_param(params, "from_city"), int_param(params, "to_city")
        if not user.is_authenticated or not from_city or not to_city:
            return
        if int_param(params, "page") not in (None, 1):
            return
        if not City.objects.filter(pk__in=[from_city, to_city]).count() == 2:
            return
        SearchHistory.objects.filter(user=user, from_city_id=from_city, to_city_id=to_city).delete()
        SearchHistory.objects.create(
            user=user,
            from_city_id=from_city,
            to_city_id=to_city,
            date=date_param(params, "date"),
            person_count=int_param(params, "person_count", minimum=1) or 1,
        )
        stale = SearchHistory.objects.filter(user=user).values_list("pk", flat=True)[
            SEARCH_HISTORY_SIZE:
        ]
        SearchHistory.objects.filter(pk__in=list(stale)).delete()


class TripDetailView(generics.RetrieveAPIView):
    serializer_class = TripDetailSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return trip_queryset()


class AvailabilityView(APIView):
    """Which days between start_date and end_date have a matching trip."""

    permission_classes = [permissions.AllowAny]
    MAX_DAYS = 62

    def get(self, request):
        params = request.query_params
        today = timezone.localdate()
        start = max(date_param(params, "start_date") or today, today)
        end = date_param(params, "end_date") or start + timedelta(days=13)
        end = min(end, start + timedelta(days=self.MAX_DAYS - 1))
        qs = apply_trip_filters(
            Trip.objects.with_seats().upcoming().filter(free_seats_db__gt=0), params
        )
        days_with_trips = set(
            qs.filter(date__range=(start, end)).values_list("date", flat=True).distinct()
        )
        days = (start + timedelta(days=i) for i in range((end - start).days + 1))
        return Response([{"date": d, "exists": d in days_with_trips} for d in days])


class AverageSavingView(APIView):
    """Average seat price on a route over the last 6 months (price hint for drivers)."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, from_city, to_city):
        if not (str(from_city).isdigit() and str(to_city).isdigit()):
            return Response({"average_value": None})
        since = timezone.localdate() - timedelta(days=180)
        avg = (
            Trip.objects.filter(from_city_id=from_city, to_city_id=to_city, date__gte=since)
            .exclude(status=Trip.Status.CANCELED)
            .aggregate(avg=Avg("price"))["avg"]
        )
        return Response({"average_value": None if avg is None else f"{avg:.2f}"})


class SearchHistoryView(generics.ListAPIView):
    serializer_class = SearchHistorySerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return SearchHistory.objects.filter(user=self.request.user).select_related(
            "from_city__region", "to_city__region"
        )[:SEARCH_HISTORY_SIZE]


class PopularRoutesView(APIView):
    permission_classes = [permissions.AllowAny]
    LIMIT = 6

    def get(self, request):
        since = timezone.localdate() - timedelta(days=180)
        rows = list(
            Trip.objects.filter(date__gte=since)
            .exclude(status=Trip.Status.CANCELED)
            .values("from_city", "to_city")
            .annotate(trip_count=Count("id"))
            .order_by("-trip_count", "from_city", "to_city")[: self.LIMIT]
        )
        ids = {row["from_city"] for row in rows} | {row["to_city"] for row in rows}
        cities = City.objects.select_related("region").in_bulk(ids)
        ctx = {"request": request}
        return Response(
            [
                {
                    "from_city": CitySerializer(cities[row["from_city"]], context=ctx).data,
                    "to_city": CitySerializer(cities[row["to_city"]], context=ctx).data,
                    "trip_count": row["trip_count"],
                }
                for row in rows
            ]
        )


class CancelReasonListView(generics.ListAPIView):
    serializer_class = CancelReasonSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        qs = CancelReason.objects.filter(is_active=True)
        role = self.request.query_params.get("role")
        if role in (CancelReason.Role.DRIVER, CancelReason.Role.PASSENGER):
            qs = qs.filter(role__in=[role, CancelReason.Role.ANY])
        return qs


# ---- driver ---------------------------------------------------------------


def detail_response(request, trip, status_code=status.HTTP_200_OK):
    trip = trip_queryset().get(pk=trip.pk)
    return Response(
        TripDetailSerializer(trip, context={"request": request}).data, status=status_code
    )


class DriverTripsView(generics.GenericAPIView):
    """GET: my active trips (planned / in progress). POST: publish a trip."""

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS
    serializer_class = TripWriteSerializer

    @extend_schema(responses=TripSerializer(many=True))
    def get(self, request):
        qs = trip_queryset().filter(
            driver=request.user, status__in=[Trip.Status.PLANNED, Trip.Status.IN_PROGRESS]
        )
        return Response(TripDetailSerializer(qs, many=True, context={"request": request}).data)

    @extend_schema(request=TripWriteSerializer, responses={201: TripDetailSerializer})
    def post(self, request):
        serializer = TripWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        trip = services.create_trip(request.user, **serializer.validated_data)
        return detail_response(request, trip, status.HTTP_201_CREATED)


class DriverTripDetailView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS
    serializer_class = TripWriteSerializer

    def get_queryset(self):
        return trip_queryset().filter(driver=self.request.user)

    @extend_schema(responses=TripDetailSerializer)
    def get(self, request, pk):
        return detail_response(request, self.get_object())

    def put(self, request, pk):
        return self._update(request)

    def patch(self, request, pk):
        return self._update(request)

    def _update(self, request):
        trip = self.get_object()
        serializer = TripWriteSerializer(trip, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        services.update_trip(trip, **serializer.validated_data)
        return detail_response(request, trip)

    def delete(self, request, pk):
        """Cancel the trip (it stays in history); optional reason in the body."""
        trip = self.get_object()
        data = CancelSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        services.change_status(
            trip, Trip.Status.CANCELED, data.validated_data.get("reason_id"),
            data.validated_data["cancel_text"],
        )  # fmt: skip
        return Response(status=status.HTTP_204_NO_CONTENT)


class DriverTripStatusView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS
    serializer_class = StatusSerializer

    def get_queryset(self):
        return Trip.objects.filter(driver=self.request.user)

    @extend_schema(request=StatusSerializer, responses=TripDetailSerializer)
    def post(self, request, pk):
        serializer = StatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        trip = services.change_status(
            self.get_object(), data["status"], data.get("reason_id"), data["cancel_text"]
        )
        return detail_response(request, trip)

    patch = post


class DriverHistoryView(generics.ListAPIView):
    serializer_class = TripSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return (
            trip_queryset()
            .filter(
                driver=self.request.user, status__in=[Trip.Status.FINISHED, Trip.Status.CANCELED]
            )
            .order_by("-date", "-start_time")
        )


class DriverHistoryDetailView(generics.RetrieveAPIView):
    serializer_class = TripDetailSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return trip_queryset().filter(
            driver=self.request.user, status__in=[Trip.Status.FINISHED, Trip.Status.CANCELED]
        )


class BookRequestsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses=BookingSerializer(many=True))
    def get(self, request, pk):
        trip = get_object_or_404(trip_queryset(), pk=pk)
        services.ensure_driver(trip, request.user)
        pending = [
            b
            for b in trip.bookings.all()
            if b.status == Booking.Status.PENDING and not b.is_expired
        ]
        ctx = {"request": request, "trip": trip}
        return Response(BookingSerializer(pending, many=True, context=ctx).data)


class BookRequestActionView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    action = None  # "accept" | "decline"

    @extend_schema(request=None, responses=MessageSerializer)
    def post(self, request, trip_id, req_id):
        trip = get_object_or_404(Trip, pk=trip_id)
        services.ensure_driver(trip, request.user)
        booking = get_object_or_404(Booking, pk=req_id, trip=trip)
        if self.action == "accept":
            services.accept(trip, booking)
            return Response({"message": _("Request accepted.")})
        services.decline(booking)
        return Response({"message": _("Request declined.")})


# ---- passenger ------------------------------------------------------------


def my_trips(user):
    # Subquery, not a join: a join on bookings would multiply the seat sums.
    return trip_queryset().filter(pk__in=Booking.objects.filter(passenger=user).values("trip_id"))


class ClientTripsView(generics.ListAPIView):
    """Trips I have requested or joined that have not finished yet."""

    serializer_class = TripSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        active = Booking.objects.active().filter(passenger=user).values("trip_id")
        return (
            trip_queryset()
            .filter(pk__in=active, status__in=[Trip.Status.PLANNED, Trip.Status.IN_PROGRESS])
            .order_by("date", "start_time")
        )


class ClientTripDetailView(generics.RetrieveAPIView):
    serializer_class = TripDetailSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return my_trips(self.request.user)


class ClientHistoryView(generics.ListAPIView):
    serializer_class = TripSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        active_now = Booking.objects.active().filter(
            passenger=user, trip__status__in=[Trip.Status.PLANNED, Trip.Status.IN_PROGRESS]
        )
        return (
            my_trips(user)
            .exclude(pk__in=active_now.values("trip_id"))
            .order_by("-date", "-start_time")
        )


class ClientHistoryDetailView(ClientTripDetailView):
    pass


class BookView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS

    @extend_schema(request=BookSerializer, responses={201: MessageSerializer})
    def post(self, request, pk):
        trip = get_object_or_404(Trip, pk=pk)
        serializer = BookSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = services.book(trip, request.user, **serializer.validated_data)
        message = (
            _("You are booked on this trip.")
            if booking.status == Booking.Status.ACCEPTED
            else _("Request sent. The driver will answer soon.")
        )
        return Response(
            {"message": message, "booking_id": booking.id, "status": booking.status},
            status=status.HTTP_201_CREATED,
        )


class LeaveTripView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS

    @extend_schema(request=CancelSerializer, responses=MessageSerializer)
    def post(self, request, pk):
        trip = get_object_or_404(Trip, pk=pk)
        serializer = CancelSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        services.leave(trip, request.user, data.get("reason_id"), data["cancel_text"])
        return Response({"message": _("You left the trip.")})


class WithdrawRequestView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS

    @extend_schema(request=None, responses=MessageSerializer)
    def post(self, request, pk):
        services.withdraw(get_object_or_404(Trip, pk=pk), request.user)
        return Response({"message": _("Request withdrawn.")})
