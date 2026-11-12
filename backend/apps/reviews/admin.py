from django.contrib import admin

from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ["id", "author", "target", "rating", "trip", "created_at"]
    list_filter = ["rating"]
    search_fields = ["author__email", "target__email", "text"]
    raw_id_fields = ["trip", "author", "target"]
