from django.contrib import admin

from .models import Device, Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "type", "actor", "trip", "read", "created_at"]
    list_filter = ["type", "read"]
    search_fields = ["user__email"]
    raw_id_fields = ["user", "actor", "trip", "booking"]


@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "type", "name", "language", "active", "date_created"]
    list_filter = ["type", "active"]
    raw_id_fields = ["user"]
