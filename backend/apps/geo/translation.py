from modeltranslation.translator import TranslationOptions, register

from .models import City, Region


@register(Region)
class RegionTranslation(TranslationOptions):
    fields = ("name",)


@register(City)
class CityTranslation(TranslationOptions):
    fields = ("name",)
