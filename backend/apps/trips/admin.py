from django.contrib import admin
from modeltranslation.admin import TranslationAdmin

from .models import Booking, CancelReason, SearchHistory, Trip


@admin.register(CancelReason)
class CancelReasonAdmin(TranslationAdmin):
    list_display = ["description", "role", "order", "is_active"]
    list_editable = ["order", "is_active"]


class BookingInline(admin.TabularInline):
    model = Booking
    extra = 0
    fields = ["passenger", "person_count", "status", "expire_date", "created_at"]
    readonly_fields = ["created_at"]
    raw_id_fields = ["passenger"]


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ["__str__", "driver", "price", "max_passengers", "status", "instant_booking"]
    list_filter = ["status", "instant_booking", "date"]
    search_fields = ["driver__email", "from_city__name", "to_city__name"]
    date_hierarchy = "date"
    raw_id_fields = ["driver", "car"]
    inlines = [BookingInline]


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ["__str__", "status", "created_at"]
    list_filter = ["status"]
    raw_id_fields = ["trip", "passenger"]


@admin.register(SearchHistory)
class SearchHistoryAdmin(admin.ModelAdmin):
    list_display = ["user", "from_city", "to_city", "date", "created_at"]
    raw_id_fields = ["user"]
