from modeltranslation.translator import TranslationOptions, register

from .models import Contact, Page, SiteMeta


@register(Page)
class PageTranslation(TranslationOptions):
    fields = ("description",)


@register(Contact)
class ContactTranslation(TranslationOptions):
    fields = ("name", "description")


@register(SiteMeta)
class SiteMetaTranslation(TranslationOptions):
    fields = ("title", "description", "keywords")
