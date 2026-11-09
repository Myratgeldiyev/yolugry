import nh3
from django.conf import settings
from django.db import models
from django.utils.translation import gettext_lazy as _

from config.validators import validate_upload_size

# Tags the admin may use in page bodies; everything else (scripts, styles,
# event handlers) is stripped before saving, because the frontend renders
# descriptions with dangerouslySetInnerHTML.
ALLOWED_TAGS = {
    "p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li",
    "h2", "h3", "h4", "a", "blockquote",
}  # fmt: skip


def clean_html(value: str) -> str:
    return nh3.clean(value or "", tags=ALLOWED_TAGS, link_rel="noopener noreferrer nofollow")


class SiteLogo(models.Model):
    class Type(models.TextChoices):
        WEB = "web", "Web"
        MOBILE = "mobile", "Mobile"

    class Theme(models.TextChoices):
        LIGHT = "light", _("Light background")
        DARK = "dark", _("Dark background")

    type = models.CharField(max_length=10, choices=Type.choices, default=Type.WEB)
    theme = models.CharField(max_length=10, choices=Theme.choices)
    image = models.ImageField(upload_to="logos/", validators=[validate_upload_size])

    class Meta:
        constraints = [models.UniqueConstraint(fields=["type", "theme"], name="one_logo_per_slot")]

    def __str__(self):
        return f"{self.type} / {self.theme}"


class Page(models.Model):
    """Static pages edited in the admin; one row per kind."""

    class Kind(models.TextChoices):
        TERMS = "terms", _("Terms of use")
        ABOUT_DRIVERS = "about-drivers", _("About: drivers")
        ABOUT_PASSENGERS = "about-passengers", _("About: passengers")

    kind = models.CharField(max_length=30, choices=Kind.choices, unique=True)
    description = models.TextField(help_text=_("Basic HTML: p, h2–h4, lists, links, bold."))
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.get_kind_display()

    def save(self, *args, **kwargs):
        for lang, _name in settings.LANGUAGES:
            field = f"description_{lang}"
            setattr(self, field, clean_html(getattr(self, field, "")))
        self.description = clean_html(self.description)
        super().save(*args, **kwargs)


class Link(models.Model):
    """App-store / social links shown in the footer, with a click counter."""

    name = models.CharField(max_length=60)
    link = models.URLField()
    clicks = models.PositiveIntegerField(default=0, editable=False)
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.name


class Contact(models.Model):
    name = models.CharField(max_length=60)
    description = models.CharField(max_length=200, help_text=_("Phone, email or address"))
    icon = models.ImageField(upload_to="contacts/", blank=True, validators=[validate_upload_size])
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.name


class SiteMeta(models.Model):
    """Singleton (pk=1) with SEO defaults."""

    title = models.CharField(max_length=70)
    description = models.CharField(max_length=200)
    keywords = models.CharField(max_length=255, blank=True)

    class Meta:
        verbose_name = verbose_name_plural = "site meta"

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)


class Feedback(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL
    )
    phone = models.CharField(max_length=20, blank=True)
    text = models.TextField(max_length=2000)
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "feedback"

    def __str__(self):
        return self.text[:50]
