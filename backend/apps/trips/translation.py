from modeltranslation.translator import TranslationOptions, register

from .models import CancelReason


@register(CancelReason)
class CancelReasonTranslation(TranslationOptions):
    fields = ("description",)
