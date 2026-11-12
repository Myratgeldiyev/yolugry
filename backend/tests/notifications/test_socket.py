"""ws/notifications end to end, through the real ASGI app and in-memory layer."""

import json
from urllib.parse import urlsplit

import pytest
from asgiref.sync import async_to_sync
from asgiref.testing import ApplicationCommunicator
from rest_framework_simplejwt.tokens import AccessToken

from apps.notifications import services
from apps.notifications.models import Notification
from config.asgi import application
from tests.factories import BookingFactory, UserFactory

pytestmark = pytest.mark.django_db
ORIGIN = [(b"origin", b"http://localhost:3000")]


@pytest.fixture(autouse=True)
def _keep_test_connection(monkeypatch):
    # database_sync_to_async closes "old" connections after each call. In a
    # test that is the connection holding the test transaction (Postgres).
    monkeypatch.setattr("channels.db.close_old_connections", lambda: None)


class WebsocketCommunicator(ApplicationCommunicator):
    """The few parts of channels.testing's communicator we need.

    channels.testing imports daphne, which this project does not install.
    """

    def __init__(self, app, url, headers):
        parts = urlsplit(url)
        scope = {
            "type": "websocket",
            "path": parts.path,
            "query_string": parts.query.encode(),
            "headers": headers,
            "subprotocols": [],
        }
        super().__init__(app, scope)

    async def connect(self, timeout=1):
        await self.send_input({"type": "websocket.connect"})
        response = await self.receive_output(timeout)
        if response["type"] == "websocket.close":
            return False, response.get("code", 1000)
        return True, None

    async def send_json_to(self, data):
        await self.send_input({"type": "websocket.receive", "text": json.dumps(data)})

    async def receive_json_from(self, timeout=1):
        response = await self.receive_output(timeout)
        assert response["type"] == "websocket.send", response
        return json.loads(response["text"])

    async def disconnect(self, code=1000, timeout=1):
        await self.send_input({"type": "websocket.disconnect", "code": code})
        await self.wait(timeout)


def connect(token="", lang="en", headers=ORIGIN):
    return WebsocketCommunicator(
        application, f"/ws/notifications?access_token={token}&lang={lang}", headers=headers
    )


def token_for(user):
    return str(AccessToken.for_user(user))


def run(coro_fn):
    return async_to_sync(coro_fn)()


def test_guests_and_bad_tokens_are_refused():
    async def scenario():
        for token in ("", "not-a-jwt"):
            ws = connect(token)
            connected, _ = await ws.connect()
            assert connected
            closed = await ws.receive_output(1)
            assert closed == {"type": "websocket.close", "code": 4401}

    run(scenario)


def test_foreign_origin_is_refused():
    user = UserFactory()

    async def scenario():
        ws = connect(token_for(user), headers=[(b"origin", b"https://evil.example")])
        connected, _ = await ws.connect()
        assert not connected

    run(scenario)


def test_list_read_and_live_push():
    booking = BookingFactory()
    driver = booking.trip.driver
    old = Notification.objects.create(user=driver, type="book_request", actor=booking.passenger,
                                      trip=booking.trip, booking=booking)  # fmt: skip

    async def scenario():
        ws = connect(token_for(driver), lang="tk")
        connected, _ = await ws.connect()
        assert connected

        await ws.send_json_to({"action": "list_notifications", "page": 1, "page_size": 10})
        page = await ws.receive_json_from()
        assert page["action"] == "list_notifications"
        assert page["total_items"] == 1 and page["unread_count"] == 1
        assert "goşulmak isleýär" in page["notifications"][0]["message"]

        await ws.send_json_to({"action": "read_notification", "notification_id": old.id})
        page = await ws.receive_json_from()
        assert page["unread_count"] == 0

        new = await _create(driver, booking)
        await _deliver(new)
        pushed = await ws.receive_json_from()
        assert pushed["action"] == "new_notification" and pushed["id"] == str(new.id)
        assert pushed["message_type"] == "passenger_left"

        await ws.send_json_to({"action": "unknown"})
        assert await ws.receive_nothing()
        await ws.disconnect()

    run(scenario)


def test_other_users_do_not_receive_it():
    booking = BookingFactory()
    stranger = UserFactory()

    async def scenario():
        ws = connect(token_for(stranger))
        await ws.connect()
        n = await _create(booking.trip.driver, booking)
        await _deliver(n)
        assert await ws.receive_nothing()
        await ws.disconnect()

    run(scenario)


from channels.db import database_sync_to_async  # noqa: E402


@database_sync_to_async
def _create(user, booking):
    return Notification.objects.create(
        user=user, type="passenger_left", actor=booking.passenger, trip=booking.trip,
        booking=booking,
    )  # fmt: skip


@database_sync_to_async
def _deliver(n):
    services.deliver(n)
