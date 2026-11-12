"""ws/chat/<id>?access_token=<jwt>

Client → server: {type: "message", text, client_id}, {type: "typing"},
{type: "read"}.
Server → client: {type: "message", message}, {type: "sent", client_id,
message} (to the sender only), {type: "typing", user_id},
{type: "read", user_id, read_id}, {type: "presence", user_id, is_online},
{type: "error", message, client_id}.
Only the chat's driver and passenger may connect (others get 4403).
"""

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.utils import translation
from rest_framework.exceptions import APIException

from apps.accounts import presence
from apps.accounts.ws import FORBIDDEN, UNAUTHORIZED, authenticate, language, refuse

from . import services
from .models import Conversation
from .serializers import MessageSerializer


class ChatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.group = None
        self.lang = language(self.scope)
        self.user = await authenticate(self.scope)
        if self.user is None:
            await refuse(self, UNAUTHORIZED)
            return
        self.chat = await self._load(self.scope["url_route"]["kwargs"]["pk"])
        if self.chat is None:
            await refuse(self, FORBIDDEN)
            return
        self.group = services.chat_group(self.chat.pk)
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()
        await database_sync_to_async(presence.touch)(self.user.pk)
        await self._presence(True)

    async def disconnect(self, code):
        if self.group:
            await self.channel_layer.group_discard(self.group, self.channel_name)
            # Still online if another tab keeps the app open (notifications ping).
            await self._presence(await database_sync_to_async(self._online)())

    async def receive_json(self, content, **kwargs):
        kind = content.get("type") if isinstance(content, dict) else None
        if kind == "message":
            await self._send_message(content.get("text"), content.get("client_id"))
        elif kind == "typing":
            await self.channel_layer.group_send(
                self.group, {"type": "chat.typing", "user_id": self.user.pk}
            )
        elif kind == "read":
            await database_sync_to_async(services.mark_read)(self.chat, self.user)

    async def _send_message(self, text, client_id):
        try:
            message = await database_sync_to_async(self._create)(text)
        except APIException as exc:
            with translation.override(self.lang):
                detail = exc.detail
                if isinstance(detail, dict):
                    detail = next(iter(detail.values()))
                if isinstance(detail, list):
                    detail = detail[0]
                text = str(detail)
            await self.send_json({"type": "error", "message": text, "client_id": client_id})
            return
        await self.send_json({"type": "sent", "client_id": client_id, "message": message})

    def _create(self, text) -> dict:
        with translation.override(self.lang):
            # Refresh: the trip may have been canceled since connecting.
            self.chat.trip.refresh_from_db(fields=["status"])
            return dict(MessageSerializer(services.send(self.chat, self.user, text)).data)

    def _online(self) -> bool:
        self.user.refresh_from_db(fields=["last_seen"])
        return presence.is_online(self.user)

    async def _presence(self, online: bool):
        await self.channel_layer.group_send(
            self.group, {"type": "chat.presence", "user_id": self.user.pk, "is_online": online}
        )

    # group events

    async def chat_message(self, event):
        await self.send_json({"type": "message", "message": event["message"]})

    async def chat_read(self, event):
        await self.send_json(
            {"type": "read", "user_id": event["user_id"], "read_id": event["read_id"]}
        )

    async def chat_typing(self, event):
        if event["user_id"] != self.user.pk:
            await self.send_json({"type": "typing", "user_id": event["user_id"]})

    async def chat_presence(self, event):
        if event["user_id"] != self.user.pk:
            await self.send_json(
                {"type": "presence", "user_id": event["user_id"], "is_online": event["is_online"]}
            )

    @database_sync_to_async
    def _load(self, pk):
        chat = Conversation.objects.select_related("trip").filter(pk=pk).first()
        return chat if chat and chat.is_member(self.user) else None
