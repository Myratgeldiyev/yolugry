from django.contrib import admin
from modeltranslation.admin import TranslationAdmin

from .models import GiftCard, GiftCardUse, Payment, Plan, Subscription


@admin.register(Plan)
class PlanAdmin(TranslationAdmin):
    list_display = ["name", "slug", "duration_days", "price", "stripe_amount", "is_active"]
    list_editable = ["is_active"]


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ["user", "plan", "source", "start_date", "end_date"]
    list_filter = ["source", "plan"]
    search_fields = ["user__email"]
    raw_id_fields = ["user"]


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "plan", "amount", "status", "created_at", "paid_at"]
    list_filter = ["status"]
    search_fields = ["user__email", "stripe_session_id"]
    raw_id_fields = ["user", "subscription"]
    readonly_fields = ["stripe_session_id", "created_at", "paid_at"]


class GiftCardUseInline(admin.TabularInline):
    model = GiftCardUse
    extra = 0
    raw_id_fields = ["user", "subscription"]
    readonly_fields = ["used_at"]


@admin.register(GiftCard)
class GiftCardAdmin(admin.ModelAdmin):
    list_display = ["code", "plan", "max_uses", "expires_at", "created_at"]
    search_fields = ["code"]
    inlines = [GiftCardUseInline]
