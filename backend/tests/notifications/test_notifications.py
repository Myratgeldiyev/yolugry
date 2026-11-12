import pytest
from rest_framework.test import APIClient

from apps.notifications.models import Device, Notification
from tests.factories import BookingFactory, TripFactory, UserFactory

pytestmark = pytest.mark.django_db


def client_for(user):
    api = APIClient()
    api.force_authenticate(user)
    return api


@pytest.fixture
def trip():
    return TripFactory(max_passengers=3)


def types_for(user):
    return list(Notification.objects.filter(user=user).values_list("type", flat=True))


class TestEvents:
    def test_request_accept_decline(self, trip):
        passenger = UserFactory()
        client_for(passenger).post(f"/api/v1/client-trips/book/{trip.id}", {"person_count": 1})
        assert types_for(trip.driver) == ["book_request"]

        booking = trip.bookings.get()
        client_for(trip.driver).post(f"/api/v1/trips/{trip.id}/book-requests/{booking.id}/accept")
        assert types_for(passenger) == ["booking_accepted"]

        other = BookingFactory(trip=trip)
        client_for(trip.driver).post(f"/api/v1/trips/{trip.id}/book-requests/{other.id}/decline")
        assert types_for(other.passenger) == ["booking_declined"]

    def test_instant_booking_tells_driver_about_new_passenger(self):
        trip = TripFactory(instant_booking=True)
        client_for(UserFactory()).post(f"/api/v1/client-trips/book/{trip.id}", {"person_count": 1})
        assert types_for(trip.driver) == ["new_passenger"]

    def test_withdraw_and_leave(self, trip):
        pending = BookingFactory(trip=trip)
        client_for(pending.passenger).post(f"/api/v1/client-trips/cancel_book/{trip.id}")
        accepted = BookingFactory(trip=trip, status="accepted")
        client_for(accepted.passenger).post(f"/api/v1/client-trips/cancel/{trip.id}")
        assert types_for(trip.driver) == ["passenger_left", "request_withdrawn"]

    def test_status_changes_reach_accepted_passengers(self, trip):
        accepted = BookingFactory(trip=trip, status="accepted").passenger
        declined = BookingFactory(trip=trip, status="declined").passenger
        driver = client_for(trip.driver)
        for status in ("continue", "completed"):
            res = driver.post(f"/api/v1/driver-trips/{trip.id}/status", {"status": status})
            assert res.status_code == 200, res.json()
        assert types_for(accepted) == ["trip_finished", "trip_started"]
        assert types_for(declined) == []

    def test_cancel_reaches_pending_and_accepted(self, trip):
        accepted = BookingFactory(trip=trip, status="accepted").passenger
        pending = BookingFactory(trip=trip).passenger
        client_for(trip.driver).post(
            f"/api/v1/driver-trips/{trip.id}/status", {"status": "cancelled"}
        )
        assert types_for(accepted) == types_for(pending) == ["trip_canceled"]

    def test_delivered_only_after_commit(self, trip, django_capture_on_commit_callbacks):
        with django_capture_on_commit_callbacks() as callbacks:
            BookingFactory(trip=trip)  # no event: created directly
            client_for(UserFactory()).post(
                f"/api/v1/client-trips/book/{trip.id}", {"person_count": 1}
            )
        assert len(callbacks) == 1


class TestList:
    def test_shape_and_language(self, trip):
        passenger = UserFactory(first_name="Merdan")
        client_for(passenger).post(f"/api/v1/client-trips/book/{trip.id}", {"person_count": 2})
        driver = client_for(trip.driver)

        [item] = driver.get("/api/v1/notifications").json()
        assert item["message_type"] == "book_request" and item["read"] is False
        assert item["trip_id"] == str(trip.id)
        assert item["from_city"]["name"] == "Ashgabat"
        assert item["message"] == "Merdan asks to join your trip Ashgabat → Mary."
        assert item["book_request"]["active"] is True
        assert item["book_request"]["user"]["first_name"] == "Merdan"
        assert item["passenger"]["person_count"] == 2
        assert item["subscription"] is None

        [ru] = driver.get("/api/v1/notifications", HTTP_ACCEPT_LANGUAGE="ru").json()
        assert ru["message"].startswith("Merdan просит место")

        # once answered, the request is no longer actionable
        booking = trip.bookings.get()
        driver.post(f"/api/v1/trips/{trip.id}/book-requests/{booking.id}/decline")
        [item] = driver.get("/api/v1/notifications").json()
        assert item["book_request"]["active"] is False

    def test_only_own_and_mark_all_read(self, trip):
        BookingFactory(trip=trip)
        client_for(UserFactory()).post(f"/api/v1/client-trips/book/{trip.id}", {"person_count": 1})
        stranger = client_for(UserFactory())
        assert stranger.get("/api/v1/notifications").json() == []

        driver = client_for(trip.driver)
        assert driver.post("/api/v1/notifications/read").json() == {"updated": 1}
        assert all(n["read"] for n in driver.get("/api/v1/notifications").json())

    def test_needs_login(self, api):
        assert api.get("/api/v1/notifications").status_code == 401


class TestDevices:
    def test_register_then_update_same_token(self, auth_api):
        data = {"registration_id": "tok-1", "name": "Chrome", "type": "web", "language": "tk"}
        res = auth_api.post("/api/v1/notifications/devices", data)
        assert res.status_code == 201, res.json()
        assert res.json()["registration_id"] == "tok-1" and res.json()["active"] is True

        other = client_for(UserFactory())
        res = other.post("/api/v1/notifications/devices", {**data, "language": "ru"})
        assert res.status_code == 200
        # a browser token belongs to whoever logged in on it last
        device = Device.objects.get()
        assert device.user != auth_api.user and device.language == "ru"
