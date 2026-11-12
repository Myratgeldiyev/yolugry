"""Shared socket auth: `?access_token=<jwt>&lang=<code>` in the query string."""

from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken

# Close codes. Closing before accept() is an HTTP 403 that browsers report as
# 1006, so consumers accept first and then close with one of these.
UNAUTHORIZED = 4401
FORBIDDEN = 4403


def _query(scope) -> dict:
    return parse_qs(scope.get("query_string", b"").decode())


def language(scope) -> str:
    lang = _query(scope).get("lang", [""])[0]
    return lang if lang in dict(settings.LANGUAGES) else settings.LANGUAGE_CODE


@database_sync_to_async
def authenticate(scope):
    token = _query(scope).get("access_token", [""])[0]
    try:
        user_id = AccessToken(token)["user_id"]
    except (TokenError, KeyError):
        return None
    return get_user_model().objects.filter(pk=user_id, is_active=True).first()


async def refuse(consumer, code: int) -> None:
    await consumer.accept()
    await consumer.close(code=code)
