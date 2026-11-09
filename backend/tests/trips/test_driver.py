from datetime import date, timedelta

import pytest
from django.utils import timezone

from apps.trips.models import Booking, Trip
from tests.factories import BookingFactory, TripFactory, UserCarFactory, UserFactory, city

pytestmark = pytest.mark.django_db
URL = "/api/v1/driver-trips"


def form(**over):
    data = {
        "from_city_id": city("ashgabat").id,
        "to_city_id": city("mary").id,
        "date": (date.today() + timedelta(days=3)).isoformat(),
        "start_time": "08:30",
        "end_time": "08:30",  # frontend sends start_time again
        "price": "90",
        "car_id": "999",  # ignored
        "instant_booking": "false",
        "max_passengers": "3",
    }
    data.update(over)
    return data


@pytest.fixture
def driver_api(auth_api):
    UserCarFactory(user=auth_api.user, seats=4)
    return auth_api


class TestCreate:
    def test_publishes_with_frontend_form(self, driver_api):
        res = driver_api.post(URL, form(), format="multipart")
        assert res.status_code == 201, res.json()
        body = res.json()
        assert body["from_city"]["name"] == "Ashgabat" and body["to_city"]["name"] == "Mary"
        assert body["start_time"] == "08:30" and body["end_time"] is None
        assert body["free_seats"] == 3 and body["is_driver"] is True
        assert body["car"]["model"]["brand"]["name"] == "Toyota"
        assert body["passengers"] == [] and body["book_requests"] == []
        assert Trip.objects.get().car.user == driver_api.user

    def test_requires_a_car(self, auth_api):
        """Old task 219: no trip without a car."""
        res = auth_api.post(URL, form(), format="multipart")
        assert res.status_code == 400
        assert res.json()["message"] == "Add your car before publishing a trip."

    @pytest.mark.parametrize(
        ("over", "field"),
        [
            ({"to_city_id": None}, "to_city_id"),
            ({"date": "2020-01-01"}, "date"),
            ({"max_passengers": "6"}, "max_passengers"),
            ({"max_passengers": "0"}, "max_passengers"),
            ({"price": "0"}, "price"),
            ({"from_city_id": "99999"}, "from_city_id"),
        ],
    )
    def test_validation(self, driver_api, over, field):
        if over.get("to_city_id", "") is None:
            over = {"to_city_id": city("ashgabat").id}
        res = driver_api.post(URL, form(**over), format="multipart")
        assert res.status_code == 400, res.json()
        assert field in res.json()["errors"]

    def test_today_in_the_past_rejected(self, driver_api):
        now = timezone.localtime()
        if now.hour == 0:
            pytest.skip("no earlier time today")
        res = driver_api.post(
            URL, form(date=now.date().isoformat(), start_time="00:00"), format="multipart"
        )
        assert res.status_code == 400 and "date" in res.json()["errors"]

    def test_free_plan_limit(self, driver_api, settings):
        settings.FREE_TRIPS_PER_MONTH = 2
        for _ in range(2):
            assert driver_api.post(URL, form(), format="multipart").status_code == 201
        res = driver_api.post(URL, form(), format="multipart")
        assert res.status_code == 402
        assert "2 trips per month" in res.json()["message"]

    def test_premium_has_no_limit(self, driver_api, settings, monkeypatch):
        settings.FREE_TRIPS_PER_MONTH = 0
        monkeypatch.setattr("apps.trips.services.has_premium", lambda user: True)
        assert driver_api.post(URL, form(), format="multipart").status_code == 201


class TestManage:
    def test_list_only_my_active_trips(self, driver_api):
        mine = TripFactory(driver=driver_api.user)
        TripFactory(driver=driver_api.user, status="finished")
        TripFactory()  # someone else's
        assert [t["id"] for t in driver_api.get(URL).json()] == [mine.id]

    def test_detail_and_others_are_hidden(self, driver_api):
        mine, other = TripFactory(driver=driver_api.user), TripFactory()
        assert driver_api.get(f"{URL}/{mine.id}").status_code == 200
        assert driver_api.get(f"{URL}/{other.id}").status_code == 404

    def test_update(self, driver_api):
        trip = TripFactory(driver=driver_api.user, car=driver_api.user.cars.get())
        res = driver_api.patch(f"{URL}/{trip.id}", {"price": 120}, format="json")
        assert res.status_code == 200 and res.json()["price"] == 120

    def test_cannot_shrink_below_booked(self, driver_api):
        trip = TripFactory(driver=driver_api.user, car=driver_api.user.cars.get())
        BookingFactory(trip=trip, person_count=2, status="accepted")
        res = driver_api.put(f"{URL}/{trip.id}", {"max_passengers": 1}, format="multipart")
        assert res.status_code == 400 and "already booked" in res.json()["message"]

    def test_only_planned_trips_editable(self, driver_api):
        trip = TripFactory(driver=driver_api.user, status="in_progress")
        res = driver_api.patch(f"{URL}/{trip.id}", {"price": 1}, format="json")
        assert res.status_code == 400

    def test_delete_cancels_and_cancels_bookings(self, driver_api):
        trip = TripFactory(driver=driver_api.user)
        booking = BookingFactory(trip=trip, status="accepted")
        assert driver_api.delete(f"{URL}/{trip.id}").status_code == 204
        trip.refresh_from_db()
        booking.refresh_from_db()
        assert trip.status == "canceled" and booking.status == "canceled"


class TestStatus:
    def _post(self, api, trip, status, **extra):
        return api.post(f"{URL}/{trip.id}/status", {"status": status, **extra}, format="multipart")

    def test_full_lifecycle(self, driver_api):
        trip = TripFactory(driver=driver_api.user)
        assert self._post(driver_api, trip, "in_progress").json()["status"] == "in_progress"
        assert self._post(driver_api, trip, "finished").json()["status"] == "finished"
        assert self._post(driver_api, trip, "planned").status_code == 400

    def test_cancelled_spelling_with_reason(self, driver_api, auth_api):
        trip = TripFactory(driver=driver_api.user)
        res = driver_api.patch(
            f"{URL}/{trip.id}/status",
            {"status": "cancelled", "reason_id": 3, "cancel_text": "Car broke"},
            format="json",
        )
        assert res.status_code == 200 and res.json()["status"] == "canceled"
        trip.refresh_from_db()
        assert trip.cancel_reason_id == 3 and trip.cancel_text == "Car broke"

    def test_unknown_status(self, driver_api):
        trip = TripFactory(driver=driver_api.user)
        assert self._post(driver_api, trip, "flying").status_code == 400

    def test_only_driver(self, auth_api):
        assert self._post(auth_api, TripFactory(), "in_progress").status_code == 404


class TestHistory:
    def test_history_lists_finished_and_canceled(self, driver_api):
        done = TripFactory(driver=driver_api.user, status="finished")
        gone = TripFactory(driver=driver_api.user, status="canceled")
        TripFactory(driver=driver_api.user)
        ids = {t["id"] for t in driver_api.get(f"{URL}/history").json()}
        assert ids == {done.id, gone.id}
        assert driver_api.get(f"{URL}/history/{done.id}").status_code == 200

    def test_profile_counts_completed_trips(self, driver_api):
        TripFactory(driver=driver_api.user, status="finished")
        assert driver_api.get("/api/v1/user").json()["completed_trips_as_driver"] == 1
        public = UserFactory()
        assert (
            driver_api.get(f"/api/v1/profiles/{driver_api.user.id}").json()["completed_trips"] == 1
        )
        assert driver_api.get(f"/api/v1/profiles/{public.id}").json()["completed_trips"] == 0


def test_str():
    trip = TripFactory()
    assert str(trip).startswith("Ashgabat → Mary") and str(trip).endswith("09:00")
    booking = BookingFactory(trip=trip)
    assert "pending" in str(booking)
    assert Booking.objects.pending().count() == 1
