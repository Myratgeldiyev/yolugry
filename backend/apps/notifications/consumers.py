"""ws/notifications?access_token=<jwt>&lang=<tk|ru|en>

Client → server actions: list_notifications {page, page_size},
read_notification {notification_id}, read_all.
Server → client: the list (IWebSocket), and each new notification as
INotifications with action "new_notification".
"""

import math
from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.conf import settings
from django.contrib.auth import get_user_model
from django.utils import translation
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken

from .models import Notification
from .serializers import NotificationSerializer
from .services import group_name
from .views import notifications_for

UNAUTHORIZED = 4401
MAX_PAGE_SIZE = 50


def _user_from_token(token: str):
    try:
        user_id = AccessToken(token)["user_id"]
    except (TokenError, KeyError):
        return None
    return get_user_model().objects.filter(pk=user_id, is_active=True).first()


class NotificationConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        query = parse_qs(self.scope.get("query_string", b"").decode())
        lang = query.get("lang", [""])[0]
        self.lang = lang if lang in dict(settings.LANGUAGES) else settings.LANGUAGE_CODE
        self.user = await database_sync_to_async(_user_from_token)(
            query.get("access_token", [""])[0]
        )
        if self.user is None:
            # Closing before accept() is an HTTP 403, which browsers report as
            # 1006. Accept first so the client sees 4401 and can refresh.
            await self.accept()
            await self.close(code=UNAUTHORIZED)
            return
        self.group = group_name(self.user.pk)
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()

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

    async def notification_created(self, event):
        data = await self._one(event["id"])
        if data:
            await self.send_json({"action": "new_notification", **data})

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
