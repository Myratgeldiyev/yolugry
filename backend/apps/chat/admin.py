from django.contrib import admin

from .models import Conversation, Message


class MessageInline(admin.TabularInline):
    model = Message
    extra = 0
    raw_id_fields = ["sender"]
    readonly_fields = ["created_at"]


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ["id", "trip", "driver", "passenger", "updated_at"]
    search_fields = ["driver__email", "passenger__email"]
    raw_id_fields = ["trip", "driver", "passenger"]
    inlines = [MessageInline]
