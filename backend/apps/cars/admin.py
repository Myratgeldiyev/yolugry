from django.contrib import admin

from .models import CarBrand, CarModel, CarPhoto, UserCar


class CarModelInline(admin.TabularInline):
    model = CarModel
    extra = 0


@admin.register(CarBrand)
class CarBrandAdmin(admin.ModelAdmin):
    list_display = ["name", "order"]
    list_editable = ["order"]
    search_fields = ["name"]
    inlines = [CarModelInline]


class CarPhotoInline(admin.TabularInline):
    model = CarPhoto
    extra = 0
    fields = ["image", "verified", "created_at"]
    readonly_fields = ["created_at"]


@admin.register(UserCar)
class UserCarAdmin(admin.ModelAdmin):
    list_display = ["number", "model", "user", "year", "seats", "is_active"]
    list_filter = ["is_active", "model__brand"]
    search_fields = ["number", "user__email"]
    raw_id_fields = ["user"]
    inlines = [CarPhotoInline]
