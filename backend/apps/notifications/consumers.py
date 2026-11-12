"""ws/notifications?access_token=<jwt>&lang=<tk|ru|en>

Client → server actions: list_notifications {page, page_size},
read_notification {notification_id}, read_all, ping (presence heartbeat).
Server → client: the list (IWebSocket), each new notification as
INotifications with action "new_notification", and chat activity
("chat_message", "chat_read") so unread badges update on every page.
"""

import math

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.utils import translation

from apps.accounts import presence
from apps.accounts.ws import UNAUTHORIZED, authenticate, language, refuse

from .models import Notification
from .serializers import NotificationSerializer
from .services import group_name
from .views import notifications_for

MAX_PAGE_SIZE = 50


class NotificationConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.lang = language(self.scope)
        self.user = await authenticate(self.scope)
        if self.user is None:
            await refuse(self, UNAUTHORIZED)
            return
        self.group = group_name(self.user.pk)
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()
        await database_sync_to_async(presence.touch)(self.user.pk)

    async def disconnect(self, code):
        if getattr(self, "group", None):
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def receive_json(self, content, **kwargs):
        action = content.get("action") if isinstance(content, dict) else None
        if action == "list_notifications":
            await self.send_json(await self._page(content.get("page"), content.get("page_size")))
        elif action == "read_notification":
            await self._mark_read(content.get("notification_id"))
            await self.send_json(await self._page(1, 20))
        elif action == "read_all":
            await self._mark_read(None)
            await self.send_json(await self._page(1, 20))
        elif action == "ping":
            await database_sync_to_async(presence.touch)(self.user.pk)

    async def notification_created(self, event):
        data = await self._one(event["id"])
        if data:
            await self.send_json({"action": "new_notification", **data})

    async def chat_message(self, event):
        await self.send_json(
            {
                "action": "chat_message",
                "conversation_id": event["conversation_id"],
                "message": event["message"],
            }
        )

    async def chat_read(self, event):
        await self.send_json({"action": "chat_read", **_without_type(event)})

    @database_sync_to_async
    def _page(self, page, page_size) -> dict:
        page = _positive(page, 1)
        size = min(_positive(page_size, 20), MAX_PAGE_SIZE)
        qs = notifications_for(self.user)
        total = qs.count()
        items = qs[(page - 1) * size : page * size]
        with translation.override(self.lang):
            notifications = NotificationSerializer(items, many=True).data
        return {
            "action": "list_notifications",
            "page": page,
            "page_size": size,
            "total_items": total,
            "total_pages": math.ceil(total / size),
            "unread_count": qs.filter(read=False).count(),
            "notifications": notifications,
        }

    @database_sync_to_async
    def _one(self, pk) -> dict | None:
        n = notifications_for(self.user).filter(pk=pk).first()
        if n is None:
            return None
        with translation.override(self.lang):
            return dict(NotificationSerializer(n).data)

    @database_sync_to_async
    def _mark_read(self, pk) -> None:
        qs = Notification.objects.filter(user=self.user, read=False)
        if pk is not None:
            qs = qs.filter(pk=_positive(pk, 0))
        qs.update(read=True)


def _positive(value, default: int) -> int:
    try:
        n = int(value)
    except (TypeError, ValueError):
        return default
    return n if n > 0 else default


def _without_type(event: dict) -> dict:
    return {k: v for k, v in event.items() if k != "type"}
