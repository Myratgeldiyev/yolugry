import os

from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.dev")

# Initialise Django before importing anything that touches models.
django_asgi_app = get_asgi_application()

from channels.routing import ProtocolTypeRouter, URLRouter  # noqa: E402
from channels.security.websocket import OriginValidator  # noqa: E402
from django.conf import settings  # noqa: E402

from apps.chat.routing import websocket_urlpatterns as chat_routes  # noqa: E402
from apps.notifications.routing import websocket_urlpatterns as notification_routes  # noqa: E402

# Auth is the JWT in the query string (apps/accounts/ws.py).
websocket_urlpatterns = [*notification_routes, *chat_routes]

application = ProtocolTypeRouter(
    {
        "http": django_asgi_app,
        # Browsers open the socket from the Next.js origin, not the API host.
        "websocket": OriginValidator(
            URLRouter(websocket_urlpatterns), settings.CORS_ALLOWED_ORIGINS
        ),
    }
)
