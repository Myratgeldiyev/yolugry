import pytest
from django.core.management import call_command

from apps.accounts.models import User
from apps.demo.seed import (
    DEMO_DOMAIN,
    DRIVER_EMAIL,
    PASSENGER_EMAIL,
    is_demo_user,
    reset_demo,
)
from apps.notifications.models import Notification
from apps.reviews.models import Review
from apps.trips.models import Booking, Trip
from tests.factories import BookingFactory, UserFactory

pytestmark = pytest.mark.django_db


def test_seed_builds_a_usable_world():
    counts = reset_demo()
    assert counts["users"] == 10 and counts["trips"] > 40 and counts["bookings"] > 20
    assert Trip.objects.upcoming().count() > 30
    assert Trip.objects.filter(status="finished").exists()
    driver = User.objects.get(email=DRIVER_EMAIL)
    assert not driver.has_usable_password() and not driver.is_new_user
    assert is_demo_user(driver)
    # the demo driver always has a request to answer
    assert Booking.objects.filter(trip__driver=driver, status="pending").exists()
    assert Notification.objects.filter(user=driver, type="book_request").exists()
    assert Review.objects.filter(target=driver).exists()
    # the demo passenger can still review its latest finished trip
    passenger = User.objects.get(email=PASSENGER_EMAIL)
    [finished] = Notification.objects.filter(user=passenger, type="trip_finished")
    # and has a chat with the demo driver, one message unread
    from apps.chat.services import unread_total

    assert unread_total(passenger) == 1 and unread_total(driver) == 0
    assert not Review.objects.filter(trip=finished.trip, author=passenger).exists()


def test_reset_is_repeatable_and_keeps_real_users():
    real = UserFactory()
    reset_demo()
    first = Trip.objects.count()
    BookingFactory(passenger=real, trip=Trip.objects.upcoming().first())
    reset_demo()
    assert Trip.objects.count() == first
    assert User.objects.filter(pk=real.pk).exists()
    assert User.objects.filter(email__endswith=f"@{DEMO_DOMAIN}").count() == 10


def test_command(capsys):
    call_command("seed_demo")
    assert "demo data:" in capsys.readouterr().out


class TestDemoLogin:
    url = "/api/v1/auth/demo"

    @pytest.mark.parametrize("role", ["driver", "passenger"])
    def test_login_seeds_on_first_use(self, api, role):
        res = api.post(self.url, {"role": role}, format="json")
        assert res.status_code == 200
        assert res.json()["is_new_user"] is False
        me = api.get("/api/v1/user", HTTP_AUTHORIZATION=f"Bearer {res.json()['access']}")
        assert me.json()["email"] == f"{role}@{DEMO_DOMAIN}"

    def test_driver_sees_trips_and_requests(self, api):
        token = api.post(self.url, {"role": "driver"}, format="json").json()["access"]
        api.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        trips = api.get("/api/v1/driver-trips").json()
        assert trips and any(t["book_requests"] for t in trips)

    def test_bad_role(self, api):
        assert api.post(self.url, {"role": "admin"}, format="json").status_code == 400

    def test_disabled(self, api, settings):
        settings.DEMO_MODE = False
        res = api.post(self.url, {"role": "driver"}, format="json")
        assert res.status_code == 404 and res.json()["message"] == "Demo mode is turned off."


class TestReset:
    url = "/api/v1/demo/reset"

    def test_requires_matching_token(self, api, settings):
        settings.DEMO_RESET_TOKEN = "s3cret-token"
        assert api.post(self.url).status_code == 403
        assert api.post(self.url, HTTP_X_DEMO_TOKEN="wrong").status_code == 403
        res = api.post(self.url, HTTP_X_DEMO_TOKEN="s3cret-token")
        assert res.status_code == 200 and res.json()["users"] == 10

    def test_disabled_without_token(self, api, settings):
        settings.DEMO_RESET_TOKEN = ""
        assert api.post(self.url, HTTP_X_DEMO_TOKEN="").status_code == 403


def _age_demo(days):
    from datetime import timedelta

    from django.utils import timezone

    User.objects.filter(email=DRIVER_EMAIL).update(
        date_joined=timezone.now() - timedelta(days=days)
    )


class TestRefresh:
    """Demo data rebuilds itself once a day, so upcoming trips never run out."""

    def _driver_id(self):
        return User.objects.get(email=DRIVER_EMAIL).pk

    def test_login_keeps_fresh_data(self, api):
        reset_demo()
        before = self._driver_id()
        api.post("/api/v1/auth/demo", {"role": "driver"}, format="json")
        assert self._driver_id() == before

    def test_login_rebuilds_day_old_data(self, api):
        reset_demo()
        before = self._driver_id()
        _age_demo(days=2)
        api.post("/api/v1/auth/demo", {"role": "driver"}, format="json")
        assert self._driver_id() != before

    def test_guest_request_rebuilds_day_old_data(self, api):
        reset_demo()
        before = self._driver_id()
        _age_demo(days=2)
        assert api.get("/api/v1/cities").status_code == 200
        assert self._driver_id() != before
        assert Trip.objects.upcoming().count() > 30

    def test_guest_request_does_not_seed_from_scratch(self, api):
        api.get("/api/v1/cities")
        assert not User.objects.filter(email=DRIVER_EMAIL).exists()

    def test_guest_request_ignores_demo_when_disabled(self, api, settings):
        settings.DEMO_MODE = False
        reset_demo()
        before = self._driver_id()
        _age_demo(days=2)
        api.get("/api/v1/cities")
        assert self._driver_id() == before


def test_demo_driver_can_publish_despite_free_limit(api, settings):
    from datetime import date, timedelta

    from tests.factories import city

    settings.FREE_TRIPS_PER_MONTH = 1
    token = api.post("/api/v1/auth/demo", {"role": "driver"}, format="json").json()["access"]
    api.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    form = {
        "from_city_id": city("ashgabat").id,
        "to_city_id": city("mary").id,
        "date": (date.today() + timedelta(days=5)).isoformat(),
        "start_time": "07:15",
        "end_time": "07:15",
        "price": "85",
        "car_id": "",
        "instant_booking": "true",
        "max_passengers": "3",
    }
    res = api.post("/api/v1/driver-trips", form, format="multipart")
    assert res.status_code == 201, res.json()
    assert res.json()["status"] == "active" and res.json()["instant_booking"] is True
