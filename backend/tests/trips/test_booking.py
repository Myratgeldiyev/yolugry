from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.trips.models import Booking
from tests.factories import BookingFactory, TripFactory, UserFactory

pytestmark = pytest.mark.django_db


def client_for(user):
    api = APIClient()
    api.force_authenticate(user)
    return api


@pytest.fixture
def trip():
    return TripFactory(max_passengers=3)


@pytest.fixture
def driver(trip):
    return client_for(trip.driver)


class TestBook:
    def test_request_then_driver_accepts(self, auth_api, driver, trip):
        res = auth_api.post(
            f"/api/v1/client-trips/book/{trip.id}",
            {"person_count": "2", "wait_hour": "1"},
            format="multipart",
        )
        assert res.status_code == 201, res.json()
        assert res.json()["status"] == "pending"
        booking = Booking.objects.get()
        assert timedelta(minutes=59) < booking.expire_date - timezone.now() <= timedelta(hours=1)

        requests = driver.get(f"/api/v1/trips/{trip.id}/book-requests").json()
        assert [r["id"] for r in requests] == [booking.id]
        assert requests[0]["user"]["first_name"] == "Aman"
        assert requests[0]["person_count"] == 2

        res = driver.post(f"/api/v1/trips/{trip.id}/book-requests/{booking.id}/accept")
        assert res.json() == {"message": "Request accepted."}
        detail = auth_api.get(f"/api/v1/trips/{trip.id}").json()
        assert detail["free_seats"] == 1 and detail["is_client"] is True
        assert detail["passengers"][0]["user"]["person_count"] == 2

    def test_instant_booking(self, auth_api):
        trip = TripFactory(instant_booking=True)
        res = auth_api.post(f"/api/v1/client-trips/book/{trip.id}", {"person_count": 1})
        assert res.json()["status"] == "accepted"
        assert res.json()["message"] == "You are booked on this trip."

    def test_decline(self, auth_api, driver, trip):
        booking = BookingFactory(trip=trip, passenger=auth_api.user)
        res = driver.post(f"/api/v1/trips/{trip.id}/book-requests/{booking.id}/decline")
        assert res.status_code == 200
        booking.refresh_from_db()
        assert booking.status == "declined"
        assert (
            driver.post(f"/api/v1/trips/{trip.id}/book-requests/{booking.id}/decline").status_code
            == 400
        )

    @pytest.mark.parametrize(
        ("setup", "message"),
        [
            ("own", "You cannot book your own trip."),
            ("canceled", "This trip is no longer available."),
            ("duplicate", "You already have a booking on this trip."),
            ("full", "Only 1 seats are left."),
        ],
    )
    def test_rules(self, setup, message, trip):
        passenger = trip.driver if setup == "own" else UserFactory()
        if setup == "canceled":
            trip.status = "canceled"
            trip.save()
        if setup == "duplicate":
            BookingFactory(trip=trip, passenger=passenger)
        if setup == "full":
            BookingFactory(trip=trip, person_count=2, status="accepted")
        res = client_for(passenger).post(
            f"/api/v1/client-trips/book/{trip.id}", {"person_count": 2 if setup == "full" else 1}
        )
        assert res.status_code == 400
        assert res.json()["message"] == message

    def test_expired_request_cannot_be_accepted_and_can_rebook(self, auth_api, driver, trip):
        old = BookingFactory(
            trip=trip, passenger=auth_api.user, expire_date=timezone.now() - timedelta(minutes=1)
        )
        assert driver.get(f"/api/v1/trips/{trip.id}/book-requests").json() == []
        res = driver.post(f"/api/v1/trips/{trip.id}/book-requests/{old.id}/accept")
        assert res.status_code == 400
        assert auth_api.post(f"/api/v1/client-trips/book/{trip.id}").status_code == 201

    def test_accept_rechecks_seats(self, driver, trip):
        first = BookingFactory(trip=trip, person_count=2)
        second = BookingFactory(trip=trip, person_count=2)
        driver.post(f"/api/v1/trips/{trip.id}/book-requests/{first.id}/accept")
        res = driver.post(f"/api/v1/trips/{trip.id}/book-requests/{second.id}/accept")
        assert res.status_code == 400
        assert res.json()["message"] == "Not enough free seats to accept this request."

    def test_only_driver_sees_and_answers_requests(self, auth_api, trip):
        booking = BookingFactory(trip=trip)
        assert auth_api.get(f"/api/v1/trips/{trip.id}/book-requests").status_code == 403
        res = auth_api.post(f"/api/v1/trips/{trip.id}/book-requests/{booking.id}/accept")
        assert res.status_code == 403

    def test_book_requires_login(self, api, trip):
        assert api.post(f"/api/v1/client-trips/book/{trip.id}").status_code == 401


class TestPassengerSide:
    def test_withdraw_pending(self, auth_api, trip):
        BookingFactory(trip=trip, passenger=auth_api.user)
        res = auth_api.post(f"/api/v1/client-trips/cancel_book/{trip.id}", {"wait_hours": "1"})
        assert res.json() == {"message": "Request withdrawn."}
        assert auth_api.post(f"/api/v1/client-trips/cancel_book/{trip.id}").status_code == 400

    def test_leave_accepted_with_reason(self, auth_api, trip):
        booking = BookingFactory(trip=trip, passenger=auth_api.user, status="accepted")
        res = auth_api.post(
            f"/api/v1/client-trips/cancel/{trip.id}",
            {"reason_id": "2", "cancel_text": "Found another ride", "trip_id": trip.id},
        )
        assert res.status_code == 200
        booking.refresh_from_db()
        assert booking.status == "canceled" and booking.cancel_reason_id == 2
        assert auth_api.post(f"/api/v1/client-trips/cancel/{trip.id}").status_code == 400

    def test_lists(self, auth_api):
        upcoming = BookingFactory(passenger=auth_api.user, status="accepted").trip
        pending = BookingFactory(passenger=auth_api.user).trip
        finished = BookingFactory(passenger=auth_api.user, status="accepted").trip
        finished.status = "finished"
        finished.save()
        declined = BookingFactory(passenger=auth_api.user, status="declined").trip

        active = {t["id"] for t in auth_api.get("/api/v1/client-trips").json()}
        assert active == {upcoming.id, pending.id}
        history = {t["id"] for t in auth_api.get("/api/v1/client-trips/history").json()}
        assert history == {finished.id, declined.id}

        mine = auth_api.get(f"/api/v1/client-trips/{pending.id}").json()
        assert mine["my_booking"]["status"] == "pending" and mine["is_client"] is False
        assert auth_api.get(f"/api/v1/client-trips/history/{finished.id}").status_code == 200
        assert auth_api.get(f"/api/v1/client-trips/{TripFactory().id}").status_code == 404
        assert auth_api.get("/api/v1/user").json()["completed_trips_as_passenger"] == 1

    def test_two_bookings_do_not_double_count_seats(self, auth_api, trip):
        BookingFactory(trip=trip, passenger=auth_api.user, status="withdrawn")
        BookingFactory(trip=trip, passenger=auth_api.user, status="accepted", person_count=2)
        assert auth_api.get(f"/api/v1/client-trips/{trip.id}").json()["free_seats"] == 1


class TestPhonePrivacy:
    def test_phones_only_between_driver_and_passengers(self, trip):
        trip.driver.phone = "+99365000001"
        trip.driver.save()
        rider = UserFactory(phone="+99365000002")
        BookingFactory(trip=trip, passenger=rider, status="accepted")

        def phones(user):
            api = client_for(user) if user else APIClient()
            body = api.get(f"/api/v1/trips/{trip.id}").json()
            return body["driver"]["phone"], body["passengers"][0]["user"]["phone"]

        assert phones(None) == ("", "")
        assert phones(UserFactory()) == ("", "")
        assert phones(rider) == ("+99365000001", "+99365000002")
        assert phones(trip.driver) == ("+99365000001", "+99365000002")
