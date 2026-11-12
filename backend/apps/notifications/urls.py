from django.urls import path

from . import views

urlpatterns = [
    path("notifications", views.NotificationListView.as_view(), name="notifications"),
    path("notifications/read", views.MarkAllReadView.as_view(), name="notifications-read"),
    path("notifications/devices", views.DeviceView.as_view(), name="notification-devices"),
]
