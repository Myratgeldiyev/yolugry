"""Keep demo data fresh for guests too, not only for demo logins."""

import time

from django.conf import settings

from .seed import refresh_demo_if_stale

CHECK_EVERY = 60 * 60  # seconds; one cheap query per process per hour


class DemoRefreshMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        self.checked_at = float("-inf")

    def __call__(self, request):
        now = time.monotonic()
        if (
            settings.DEMO_MODE
            and request.path.startswith("/api/")
            and now - self.checked_at > CHECK_EVERY
        ):
            self.checked_at = now
            refresh_demo_if_stale()
        return self.get_response(request)
