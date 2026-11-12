"""Socket test helpers, driving the real ASGI app with the in-memory layer.

channels.testing imports daphne, which this project does not install, so
this is the small part of its communicator the tests need.
"""

import json
from urllib.parse import urlsplit

from asgiref.sync import async_to_sync
from asgiref.testing import ApplicationCommunicator
from rest_framework_simplejwt.tokens import AccessToken

from config.asgi import application

ORIGIN = [(b"origin", b"http://localhost:3000")]


class WebsocketCommunicator(ApplicationCommunicator):
    def __init__(self, url, headers=ORIGIN):
        parts = urlsplit(url)
        scope = {
            "type": "websocket",
            "path": parts.path,
            "query_string": parts.query.encode(),
            "headers": headers,
            "subprotocols": [],
        }
        super().__init__(application, scope)

    async def connect(self, timeout=1):
        await self.send_input({"type": "websocket.connect"})
        response = await self.receive_output(timeout)
        if response["type"] == "websocket.close":
            return False, response.get("code", 1000)
        return True, None

    async def closed_with(self, timeout=1):
        """Close code sent after accepting (auth failures)."""
        response = await self.receive_output(timeout)
        assert response["type"] == "websocket.close", response
        return response.get("code")

    async def send_json_to(self, data):
        await self.send_input({"type": "websocket.receive", "text": json.dumps(data)})

    async def receive_json_from(self, timeout=1):
        response = await self.receive_output(timeout)
        assert response["type"] == "websocket.send", response
        return json.loads(response["text"])

    async def disconnect(self, code=1000, timeout=1):
        await self.send_input({"type": "websocket.disconnect", "code": code})
        await self.wait(timeout)


def token_for(user):
    return str(AccessToken.for_user(user))


def run(coro_fn):
    return async_to_sync(coro_fn)()
