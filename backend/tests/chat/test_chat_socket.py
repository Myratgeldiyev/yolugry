import pytest
from channels.db import database_sync_to_async

from apps.chat.models import Conversation, Message
from tests.factories import BookingFactory, UserFactory
from tests.ws import WebsocketCommunicator, run, token_for

pytestmark = pytest.mark.django_db


def chat_socket(chat_id, user=None, lang="en"):
    token = token_for(user) if user else ""
    return WebsocketCommunicator(f"/ws/chat/{chat_id}?access_token={token}&lang={lang}")


def notifications_socket(user):
    return WebsocketCommunicator(f"/ws/notifications?access_token={token_for(user)}")


@pytest.fixture
def chat():
    booking = BookingFactory(status="accepted")
    return Conversation.objects.create(
        trip=booking.trip, driver=booking.trip.driver, passenger=booking.passenger
    )


def test_only_members_connect(chat):
    stranger = UserFactory()

    async def scenario():
        for user, code in ((None, 4401), (stranger, 4403)):
            ws = chat_socket(chat.id, user)
            connected, _ = await ws.connect()
            assert connected and await ws.closed_with() == code
        ws = chat_socket(999999, chat.driver)
        await ws.connect()
        assert await ws.closed_with() == 4403

    run(scenario)


def test_message_typing_read_and_presence(chat):
    driver, passenger = chat.driver, chat.passenger

    async def scenario():
        d = chat_socket(chat.id, driver)
        await d.connect()
        p = chat_socket(chat.id, passenger)
        await p.connect()
        assert await d.receive_json_from() == {
            "type": "presence", "user_id": passenger.pk, "is_online": True,
        }  # fmt: skip
        badge = notifications_socket(driver)
        await badge.connect()

        await p.send_json_to({"type": "typing"})
        assert await d.receive_json_from() == {"type": "typing", "user_id": passenger.pk}

        await p.send_json_to({"type": "message", "text": "Salam!", "client_id": "c1"})
        sent = await p.receive_json_from()
        assert sent["type"] == "sent" and sent["client_id"] == "c1"
        assert sent["message"]["text"] == "Salam!" and sent["message"]["sender_id"] == passenger.pk

        await _commit()  # on_commit fan-out (tests run inside a transaction)
        assert (await d.receive_json_from())["message"]["id"] == sent["message"]["id"]
        assert (await p.receive_json_from())["type"] == "message"  # own echo, deduped by id
        pushed = await badge.receive_json_from()
        assert pushed["action"] == "chat_message" and pushed["conversation_id"] == chat.id

        await d.send_json_to({"type": "read"})
        read = await p.receive_json_from()
        assert read == {"type": "read", "user_id": driver.pk, "read_id": sent["message"]["id"]}

        await p.send_json_to({"type": "message", "text": "   ", "client_id": "c2"})
        error = await p.receive_json_from()
        assert error["type"] == "error" and error["client_id"] == "c2"

        for ws in (d, p, badge):
            await ws.disconnect()

    run(scenario)
    assert Message.objects.count() == 1


def test_errors_follow_the_socket_language(chat):
    async def scenario():
        ws = chat_socket(chat.id, chat.passenger, lang="ru")
        await ws.connect()
        await ws.send_json_to({"type": "message", "text": "", "client_id": "x"})
        assert (await ws.receive_json_from())["message"] == "Напишите сообщение."
        await ws.disconnect()

    run(scenario)


@database_sync_to_async
def _commit():
    """Run the on_commit callbacks the test transaction is holding back."""
    from django.db import connection

    callbacks = connection.run_on_commit[:]
    connection.run_on_commit.clear()
    for _sids, func, _robust in callbacks:
        func()
