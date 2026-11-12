from rest_framework import serializers

from .models import Review


class ReviewUserSerializer(serializers.Serializer):
    id = serializers.CharField()
    first_name = serializers.CharField()
    avatar = serializers.SerializerMethodField()

    def get_avatar(self, obj) -> str | None:
        if not obj.avatar:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.avatar.url) if request else obj.avatar.url


class ReviewSerializer(serializers.ModelSerializer):
    """IReceivedComments.results / ISentComments."""

    id = serializers.CharField(read_only=True)
    from_user = ReviewUserSerializer(source="author")
    to_user = ReviewUserSerializer(source="target")
    verified = serializers.SerializerMethodField()
    time = serializers.DateTimeField(source="created_at")

    class Meta:
        model = Review
        fields = ["id", "from_user", "to_user", "verified", "rating", "text", "time"]

    # Sprint 6 (document verification): whether the author is verified.
    def get_verified(self, obj) -> bool:
        return False


class ReviewCreateSerializer(serializers.Serializer):
    trip_id = serializers.IntegerField()
    to_user_id = serializers.IntegerField(required=False, allow_null=True)
    rating = serializers.IntegerField(min_value=1, max_value=5)
    text = serializers.CharField(max_length=1000, required=False, allow_blank=True, default="")


class ReviewCreatedSerializer(serializers.ModelSerializer):
    """ICreateComment."""

    id = serializers.CharField(read_only=True)
    to_user_id = serializers.CharField(source="target_id")
    rating = serializers.CharField()
    time = serializers.DateTimeField(source="created_at")

    class Meta:
        model = Review
        fields = ["id", "to_user_id", "rating", "text", "time"]
