from rest_framework import serializers

from apps.accounts.presence import is_online
from apps.reviews.serializers import ReviewUserSerializer

from .models import Conversation, Message


class ChatUserSerializer(ReviewUserSerializer):
    is_online = serializers.SerializerMethodField()
    last_seen = serializers.DateTimeField()

    def get_is_online(self, obj) -> bool:
        return is_online(obj)


class MessageSerializer(serializers.ModelSerializer):
    sender_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = Message
        fields = ["id", "sender_id", "text", "created_at"]


class ChatTripSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    from_city = serializers.CharField(source="from_city.name")
    to_city = serializers.CharField(source="to_city.name")
    date = serializers.DateField()
    start_time = serializers.TimeField(format="%H:%M")
    # The frontend's vocabulary: active / full / continue / completed / cancelled.
    status = serializers.SerializerMethodField()

    def get_status(self, obj) -> str:
        from apps.trips.services import public_status

        return public_status(obj)


class ConversationSerializer(serializers.ModelSerializer):
    """A chat as the requesting user sees it (expects services.for_user annotations)."""

    trip = ChatTripSerializer()
    other_user = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.IntegerField(source="unread", default=0)
    other_read_id = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = [
            "id",
            "trip",
            "role",
            "other_user",
            "last_message",
            "unread_count",
            "other_read_id",
            "updated_at",
        ]

    def _user(self):
        return self.context["request"].user

    def get_other_user(self, obj) -> dict:
        return ChatUserSerializer(obj.other(self._user()), context=self.context).data

    def get_role(self, obj) -> str:
        """The requesting user's role in this chat."""
        return "driver" if self._user().pk == obj.driver_id else "passenger"

    def get_last_message(self, obj) -> dict | None:
        last_id = getattr(obj, "last_message_id", None)
        if not last_id:
            return None
        message = self.context.get("messages", {}).get(last_id) or Message.objects.get(pk=last_id)
        return MessageSerializer(message).data

    def get_other_read_id(self, obj) -> int:
        """Messages up to this id were seen by the other side (read receipts)."""
        return obj.other_read_id(self._user())


class StartChatSerializer(serializers.Serializer):
    trip_id = serializers.IntegerField()
    user_id = serializers.IntegerField(required=False, allow_null=True)


class SendMessageSerializer(serializers.Serializer):
    text = serializers.CharField(max_length=2000, trim_whitespace=True)
