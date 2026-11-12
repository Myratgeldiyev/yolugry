import pytest
from rest_framework.test import APIClient

from apps.notifications.models import Notification
from apps.reviews.models import Review
from tests.factories import BookingFactory, TripFactory, UserFactory

pytestmark = pytest.mark.django_db
URL = "/api/v1/user/sent-comments"


def client_for(user):
    api = APIClient()
    api.force_authenticate(user)
    return api


@pytest.fixture
def finished():
    trip = TripFactory(status="finished")
    trip.passenger = BookingFactory(trip=trip, status="accepted").passenger
    return trip


def test_passenger_reviews_driver(finished):
    api = client_for(finished.passenger)
    res = api.post(URL, {"trip_id": finished.id, "rating": 4, "text": "Smooth ride"})
    assert res.status_code == 201, res.json()
    body = res.json()
    assert body["to_user_id"] == str(finished.driver_id)
    assert body["rating"] == "4" and body["text"] == "Smooth ride"
    assert set(body) == {"id", "to_user_id", "rating", "text", "time"}

    # the driver is told about it
    n = Notification.objects.get(user=finished.driver)
    assert n.type == "review_received" and n.actor == finished.passenger


def test_driver_reviews_a_named_passenger(finished):
    api = client_for(finished.driver)
    assert api.post(URL, {"trip_id": finished.id, "rating": 5}).status_code == 400
    res = api.post(URL, {"trip_id": finished.id, "rating": 5, "to_user_id": finished.passenger.id})
    assert res.status_code == 201
    assert Review.objects.get().target == finished.passenger


@pytest.mark.parametrize("status", ["planned", "in_progress", "canceled"])
def test_only_finished_trips(status):
    trip = TripFactory(status=status)
    booking = BookingFactory(trip=trip, status="accepted")
    res = client_for(booking.passenger).post(URL, {"trip_id": trip.id, "rating": 5})
    assert res.status_code == 400


def test_outsiders_and_declined_passengers_cannot_review(finished):
    declined = BookingFactory(trip=finished, status="declined").passenger
    for user in (UserFactory(), declined):
        res = client_for(user).post(URL, {"trip_id": finished.id, "rating": 3})
        assert res.status_code == 403


def test_passenger_cannot_review_another_passenger(finished):
    other = BookingFactory(trip=finished, status="accepted").passenger
    res = client_for(finished.passenger).post(
        URL, {"trip_id": finished.id, "rating": 1, "to_user_id": other.id}
    )
    assert res.status_code == 400


def test_once_per_trip(finished):
    api = client_for(finished.passenger)
    assert api.post(URL, {"trip_id": finished.id, "rating": 5}).status_code == 201
    res = api.post(URL, {"trip_id": finished.id, "rating": 1})
    assert res.status_code == 400
    assert Review.objects.count() == 1


@pytest.mark.parametrize("rating", [0, 6, "x"])
def test_rating_range(finished, rating):
    res = client_for(finished.passenger).post(URL, {"trip_id": finished.id, "rating": rating})
    assert res.status_code == 400


def test_received_and_sent_lists_and_profile_rating(finished):
    other = TripFactory(driver=finished.driver, status="finished")
    other_passenger = BookingFactory(trip=other, status="accepted").passenger
    client_for(finished.passenger).post(URL, {"trip_id": finished.id, "rating": 5, "text": "A"})
    client_for(other_passenger).post(URL, {"trip_id": other.id, "rating": 4, "text": "B"})

    driver = client_for(finished.driver)
    received = driver.get("/api/v1/user/received-comments").json()
    assert received["count"] == 2
    assert [c["text"] for c in received["results"]] == ["B", "A"]  # newest first
    first = received["results"][0]
    assert set(first) == {"id", "from_user", "to_user", "verified", "rating", "text", "time"}
    assert first["from_user"]["id"] == str(other_passenger.id)
    assert driver.get("/api/v1/user/received-comments?limit=1").json()["next"]

    sent = client_for(finished.passenger).get("/api/v1/user/sent_comments").json()
    assert [c["text"] for c in sent] == ["A"]

    me = driver.get("/api/v1/user").json()
    assert me["rating"] == 4.5 and me["rating_count"] == 2
    public = APIClient().get(f"/api/v1/profiles/{finished.driver_id}").json()
    assert public["rating"] == 4.5 and len(public["received_comments"]) == 2


def test_lists_need_login(api):
    assert api.get("/api/v1/user/received-comments").status_code == 401
    assert api.post(URL, {}).status_code == 401
