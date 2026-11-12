"""ws/notifications end to end, through the real ASGI app and in-memory layer."""

import pytest

from apps.notifications import services
from apps.notifications.models import Notification
from tests.factories import BookingFactory, UserFactory
from tests.ws import ORIGIN, WebsocketCommunicator, run, token_for

pytestmark = pytest.mark.django_db


def connect(token="", lang="en", headers=ORIGIN):
    return WebsocketCommunicator(f"/ws/notifications?access_token={token}&lang={lang}", headers)


def test_guests_and_bad_tokens_are_refused():
    async def scenario():
        for token in ("", "not-a-jwt"):
            ws = connect(token)
            connected, _ = await ws.connect()
            assert connected and await ws.closed_with() == 4401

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
