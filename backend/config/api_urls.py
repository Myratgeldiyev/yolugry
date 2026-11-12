"""All /api/v1/ routes, one include per app."""

from django.urls import include, path

urlpatterns = [
    path("", include("apps.accounts.urls")),
    path("", include("apps.geo.urls")),
    path("", include("apps.cars.urls")),
    path("", include("apps.content.urls")),
    path("", include("apps.trips.urls")),
    path("", include("apps.reviews.urls")),
    path("", include("apps.notifications.urls")),
    path("", include("apps.chat.urls")),
    path("", include("apps.billing.urls")),
    path("", include("apps.demo.urls")),
]
