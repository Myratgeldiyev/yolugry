from django.contrib import admin
from django.db import models
from modeltranslation.admin import TranslationAdmin

from .models import Contact, Feedback, Link, Page, SiteLogo, SiteMeta


@admin.register(SiteLogo)
class SiteLogoAdmin(admin.ModelAdmin):
    list_display = ["__str__", "image"]


@admin.register(Page)
class PageAdmin(TranslationAdmin):
    list_display = ["kind", "updated_at"]


@admin.register(Link)
class LinkAdmin(admin.ModelAdmin):
    list_display = ["name", "link", "clicks", "order", "is_active"]
    list_editable = ["order", "is_active"]
    readonly_fields = ["clicks"]
    formfield_overrides = {models.URLField: {"assume_scheme": "https"}}


@admin.register(Contact)
class ContactAdmin(TranslationAdmin):
    list_display = ["name", "description", "order"]
    list_editable = ["order"]


@admin.register(SiteMeta)
class SiteMetaAdmin(TranslationAdmin):
    def has_add_permission(self, request):
        return not SiteMeta.objects.exists()


@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ["__str__", "phone", "user", "created_at", "is_resolved"]
    list_filter = ["is_resolved"]
    list_editable = ["is_resolved"]
    readonly_fields = ["user", "phone", "text", "created_at"]
    search_fields = ["text", "phone"]

    def has_add_permission(self, request):
        return False
