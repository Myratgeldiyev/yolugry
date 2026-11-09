from django.contrib import admin
from modeltranslation.admin import TranslationAdmin

from .models import City, Region


@admin.register(Region)
class RegionAdmin(TranslationAdmin):
    list_display = ["name", "slug", "order"]
    prepopulated_fields = {"slug": ("name_en",)}


@admin.register(City)
class CityAdmin(TranslationAdmin):
    list_display = ["name", "region", "order", "is_active"]
    list_filter = ["region", "is_active"]
    list_editable = ["order", "is_active"]
    search_fields = ["name_en", "name_tk", "name_ru"]
    prepopulated_fields = {"slug": ("name_en",)}
