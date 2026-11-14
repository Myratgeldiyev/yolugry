from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.chat import services
from apps.chat.models import Conversation, Message
from apps.notifications import push
from tests.factories import BookingFactory, TripFactory, UserFactory

pytestmark = pytest.mark.django_db


def client_for(user):
    api = APIClient()
    api.force_authenticate(user)
    return api


@pytest.fixture
def booking():
    return BookingFactory(status="accepted")


@pytest.fixture
def chat(booking):
    res = client_for(booking.passenger).post("/api/v1/chats", {"trip_id": booking.trip_id})
    assert res.status_code == 201, res.json()
    return Conversation.objects.get(pk=res.json()["id"])


class TestStart:
    def test_passenger_starts_chat_with_driver_once(self, booking):
        api = client_for(booking.passenger)
        first = api.post("/api/v1/chats", {"trip_id": booking.trip_id})
        assert first.status_code == 201
        body = first.json()
        assert body["role"] == "passenger"
        assert body["other_user"]["id"] == str(booking.trip.driver_id)
        assert body["trip"]["from_city"] == "Ashgabat" and body["unread_count"] == 0
        assert body["last_message"] is None

        again = api.post("/api/v1/chats", {"trip_id": booking.trip_id})
        assert again.status_code == 200 and again.json()["id"] == body["id"]

    def test_driver_names_the_passenger(self, booking):
        driver = client_for(booking.trip.driver)
        assert driver.post("/api/v1/chats", {"trip_id": booking.trip_id}).status_code == 400
        res = driver.post(
            "/api/v1/chats", {"trip_id": booking.trip_id, "user_id": booking.passenger_id}
        )
        assert res.status_code == 201 and res.json()["role"] == "driver"

    @pytest.mark.parametrize("status", ["declined", "withdrawn", "canceled"])
    def test_needs_a_live_booking(self, status):
        booking = BookingFactory(status=status)
        res = client_for(booking.passenger).post("/api/v1/chats", {"trip_id": booking.trip_id})
        assert res.status_code == 403

    def test_pending_request_can_chat(self):
        booking = BookingFactory(status="pending")
        res = client_for(booking.passenger).post("/api/v1/chats", {"trip_id": booking.trip_id})
        assert res.status_code == 201

    def test_strangers_cannot(self):
        trip = TripFactory()
        res = client_for(UserFactory()).post("/api/v1/chats", {"trip_id": trip.id})
        assert res.status_code == 403


class TestMessages:
    def test_send_list_unread_and_read(self, chat, booking):
        passenger, driver = client_for(booking.passenger), client_for(booking.trip.driver)
        for text in ("Salam!", "  Where do we meet?  "):
            res = passenger.post(f"/api/v1/chats/{chat.id}/messages", {"text": text})
            assert res.status_code == 201
        assert res.json()["text"] == "Where do we meet?"

        # the driver sees 2 unread, the sender none
        [item] = driver.get("/api/v1/chats").json()
        assert item["unread_count"] == 2 and item["last_message"]["text"] == "Where do we meet?"
        assert passenger.get("/api/v1/chats").json()[0]["unread_count"] == 0
        assert driver.get("/api/v1/chats/unread-count").json() == {"count": 2}

        page = driver.get(f"/api/v1/chats/{chat.id}/messages").json()
        assert [m["text"] for m in page["results"]] == ["Salam!", "Where do we meet?"]
        assert page["has_more"] is False

        last_id = page["results"][-1]["id"]
        assert driver.post(f"/api/v1/chats/{chat.id}/read").json() == {"read_id": last_id}
        assert driver.get("/api/v1/chats/unread-count").json() == {"count": 0}
        # the passenger now sees that the driver read it
        assert passenger.get(f"/api/v1/chats/{chat.id}").json()["other_read_id"] == last_id

    def test_cursor_pagination(self, chat, booking):
        Message.objects.bulk_create(
            Message(conversation=chat, sender=booking.passenger, text=str(i)) for i in range(5)
        )
        api = client_for(booking.passenger)
        newest = api.get(f"/api/v1/chats/{chat.id}/messages?limit=2").json()
        assert [m["text"] for m in newest["results"]] == ["3", "4"] and newest["has_more"]
        before = newest["results"][0]["id"]
        older = api.get(f"/api/v1/chats/{chat.id}/messages?limit=2&before={before}").json()
        assert [m["text"] for m in older["results"]] == ["1", "2"]

    def test_chat_list_is_newest_first(self, chat, booking):
        other = BookingFactory(passenger=booking.passenger, status="accepted")
        api = client_for(booking.passenger)
        newer = api.post("/api/v1/chats", {"trip_id": other.trip_id}).json()
        api.post(f"/api/v1/chats/{chat.id}/messages", {"text": "bump"})
        assert [c["id"] for c in api.get("/api/v1/chats").json()] == [chat.id, newer["id"]]

    @pytest.mark.parametrize("text", ["", "   ", "x" * 2001])
    def test_text_rules(self, chat, booking, text):
        res = client_for(booking.passenger).post(
            f"/api/v1/chats/{chat.id}/messages", {"text": text}
        )
        assert res.status_code == 400

    def test_canceled_trip_closes_chat(self, chat, booking):
        booking.trip.status = "canceled"
        booking.trip.save()
        api = client_for(booking.passenger)
        assert api.post(f"/api/v1/chats/{chat.id}/messages", {"text": "?"}).status_code == 400
        assert api.get(f"/api/v1/chats/{chat.id}").json()["trip"]["status"] == "cancelled"

    def test_outsiders_see_nothing(self, chat):
        stranger = client_for(UserFactory())
        assert stranger.get("/api/v1/chats").json() == []
        for path in ("", "/messages"):
            assert stranger.get(f"/api/v1/chats/{chat.id}{path}").status_code == 404
        assert stranger.post(f"/api/v1/chats/{chat.id}/messages", {"text": "hi"}).status_code == 404

    def test_needs_login(self, api):
        assert api.get("/api/v1/chats").status_code == 401


class TestPresence:
    def test_is_online_follows_last_seen(self, chat, booking):
        driver = booking.trip.driver
        api = client_for(booking.passenger)
        assert api.get(f"/api/v1/chats/{chat.id}").json()["other_user"]["is_online"] is False

        driver.last_seen = timezone.now()
        driver.save()
        other = api.get(f"/api/v1/chats/{chat.id}").json()["other_user"]
        assert other["is_online"] is True and other["last_seen"]

        driver.last_seen = timezone.now() - timedelta(minutes=5)
        driver.save()
        assert api.get(f"/api/v1/chats/{chat.id}").json()["other_user"]["is_online"] is False


class TestPush:
    @pytest.fixture
    def pushed(self, monkeypatch):
        sent = []
        monkeypatch.setattr(push, "send_chat", lambda m, to: sent.append((m.text, to)))
        return sent

    def test_offline_recipient_gets_a_push(
        self, chat, booking, pushed, django_capture_on_commit_callbacks
    ):
        with django_capture_on_commit_callbacks(execute=True):
            services.send(chat, booking.passenger, "Where do we meet?")
        assert pushed == [("Where do we meet?", booking.trip.driver)]

    def test_online_recipient_does_not(
        self, chat, booking, pushed, django_capture_on_commit_callbacks
    ):
        booking.passenger.last_seen = timezone.now()
        booking.passenger.save()
        with django_capture_on_commit_callbacks(execute=True):
            services.send(chat, booking.trip.driver, "At the station")
        assert pushed == []
