from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from .models import Contact, Feedback, Link, Page, SiteMeta


class LogoSerializer(serializers.Serializer):
    logo = serializers.CharField()


class PageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Page
        fields = ["id", "description"]


class LinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = Link
        fields = ["id", "name", "link", "clicks"]


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = ["id", "name", "description", "icon"]


class SiteMetaSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteMeta
        fields = ["title", "description", "keywords"]


class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = ["id", "phone", "text", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_text(self, value):
        value = value.strip()
        if len(value) < 5:
            raise serializers.ValidationError(_("Please write at least a few words."))
        return value
