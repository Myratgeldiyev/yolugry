import json

import pytest

from apps.notifications import push, services
from apps.notifications.models import Device, Notification
from tests.factories import BookingFactory

pytestmark = pytest.mark.django_db


class FakeResponse:
    def __init__(self, status, body=None):
        self.status_code = status
        self._body = body or {}
        self.content = json.dumps(self._body).encode()
        self.text = self.content.decode()

    def json(self):
        return self._body


class FakeSession:
    def __init__(self, responses):
        self.responses = list(responses)
        self.sent = []

    def post(self, url, json, timeout):
        self.sent.append((url, json))
        return self.responses.pop(0)


@pytest.fixture
def notification():
    booking = BookingFactory()
    return Notification.objects.create(
        user=booking.trip.driver, type="book_request", actor=booking.passenger,
        trip=booking.trip, booking=booking,
    )  # fmt: skip


def test_off_without_credentials(settings, notification, monkeypatch):
    settings.FCM_CREDENTIALS = ""
    Device.objects.create(user=notification.user, registration_id="t")
    monkeypatch.setattr(push, "_session", lambda: pytest.fail("must not call FCM"))
    push.send(notification)


def test_sends_in_device_language_and_drops_dead_tokens(settings, notification, monkeypatch):
    settings.FCM_CREDENTIALS = "{}"
    alive = Device.objects.create(user=notification.user, registration_id="a", language="ru")
    dead = Device.objects.create(user=notification.user, registration_id="d", language="tk")
    session = FakeSession(
        [FakeResponse(200), FakeResponse(404, {"error": {"status": "NOT_FOUND"}})]
    )
    monkeypatch.setattr(push, "_session", lambda: (session, "yolugry-test"))

    push.send(notification)

    (url, first), (_, second) = session.sent
    assert url.endswith("/projects/yolugry-test/messages:send")
    assert first["message"]["token"] == "a"
    assert "просит место" in first["message"]["notification"]["body"]
    assert first["message"]["webpush"]["fcm_options"]["link"].endswith("/ru/user/notifications")
    assert "goşulmak isleýär" in second["message"]["notification"]["body"]
    alive.refresh_from_db(), dead.refresh_from_db()
    assert alive.active and not dead.active


def test_socket_failure_does_not_break_delivery(notification, monkeypatch):
    class Broken:
        async def group_send(self, *a):
            raise ConnectionError("redis down")

    sent = []
    monkeypatch.setattr(services, "get_channel_layer", Broken)
    monkeypatch.setattr(push, "send", sent.append)
    services.deliver(notification)
    assert sent == [notification]


def test_chat_message_links_to_the_chat(settings, monkeypatch):
    from apps.chat.models import Conversation, Message

    settings.FCM_CREDENTIALS = "{}"
    booking = BookingFactory(status="accepted")
    chat = Conversation.objects.create(
        trip=booking.trip, driver=booking.trip.driver, passenger=booking.passenger
    )
    message = Message.objects.create(conversation=chat, sender=booking.passenger, text="x" * 150)
    Device.objects.create(user=booking.trip.driver, registration_id="a", language="tk")
    session = FakeSession([FakeResponse(200)])
    monkeypatch.setattr(push, "_session", lambda: (session, "yolugry-test"))

    push.send_chat(message, booking.trip.driver)

    ((_, sent),) = session.sent
    body = sent["message"]["notification"]["body"]
    assert body.startswith(f"{booking.passenger.first_name}: ") and body.endswith("…")
    assert len(body) <= len(booking.passenger.first_name) + 102
    assert sent["message"]["webpush"]["fcm_options"]["link"].endswith(f"/tk/messages/{chat.id}")
