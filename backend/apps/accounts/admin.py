from django import forms
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.db.models import Case, When
from django.http import FileResponse, Http404, HttpResponseRedirect
from django.shortcuts import get_object_or_404
from django.urls import path, reverse
from django.utils.html import format_html, format_html_join
from django.utils.translation import gettext_lazy as _

from . import verification
from .models import Document, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering = ["-date_joined"]
    list_display = ["email", "first_name", "last_name", "level", "is_staff", "date_joined"]
    list_filter = ["level", "is_staff", "is_active"]
    search_fields = ["email", "first_name", "last_name", "phone"]
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        (
            _("Profile"),
            {"fields": ("first_name", "last_name", "phone", "birth_date", "about", "avatar")},
        ),
        (_("Status"), {"fields": ("level", "google_sub")}),
        (
            _("Permissions"),
            {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")},
        ),
        (_("Dates"), {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = ((None, {"classes": ("wide",), "fields": ("email", "password1", "password2")}),)


class DocumentReviewForm(forms.ModelForm):
    class Meta:
        model = Document
        fields = ["status", "reject_reason"]

    def clean(self):
        data = super().clean()
        if data.get("status") == Document.Status.REJECTED and not data.get("reject_reason"):
            self.add_error("reject_reason", _("Tell the user why, so they can fix it."))
        return data


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    """Review queue. Photos are private and open only through this admin."""

    form = DocumentReviewForm
    list_display = ["user", "kind", "status", "created_at", "reviewed_at"]
    list_filter = ["status", "kind"]
    search_fields = ["user__email", "user__first_name", "user__last_name"]
    readonly_fields = ["user", "kind", "photos", "created_at", "reviewed_at"]
    fields = ["user", "kind", "photos", "status", "reject_reason", "created_at", "reviewed_at"]
    actions = ["approve"]

    def get_queryset(self, request):
        # Waiting documents first.
        pending_first = Case(When(status=Document.Status.PENDING, then=0), default=1)
        return (
            super()
            .get_queryset(request)
            .select_related("user")
            .order_by(pending_first, "-created_at")
        )

    def has_add_permission(self, request):
        return False  # users upload from the app

    @admin.display(description=_("Photos"))
    def photos(self, obj):
        images = [
            format_html(
                '<a href="{0}" target="_blank" rel="noopener"><img src="{0}" alt="{1}" '
                'style="max-height:220px;margin:0 8px 8px 0;border:1px solid #ddd"></a>',
                reverse("admin:accounts_document_file", args=[obj.pk, field]),
                field,
            )
            for field in ("front", "back", "selfie")
            if getattr(obj, field)
        ]
        return format_html_join("", "{}", ((img,) for img in images))

    def get_urls(self):
        return [
            path(
                "<int:pk>/file/<str:field>/",
                self.admin_site.admin_view(self.file_view),
                name="accounts_document_file",
            ),
            *super().get_urls(),
        ]

    def file_view(self, request, pk, field):
        if not self.has_view_permission(request) or field not in ("front", "back", "selfie"):
            raise Http404
        file = getattr(get_object_or_404(Document, pk=pk), field)
        if not file:
            raise Http404
        try:
            return FileResponse(file.open("rb"))
        except NotImplementedError:  # Cloudinary: a signed, private URL
            return HttpResponseRedirect(file.url)

    def save_model(self, request, obj, form, change):
        decided = obj.status != Document.Status.PENDING and "status" in form.changed_data
        if decided:
            verification.review(obj, obj.status == Document.Status.VERIFIED, obj.reject_reason)
        else:
            super().save_model(request, obj, form, change)

    @admin.action(description=_("Approve selected pending documents"))
    def approve(self, request, queryset):
        docs = list(queryset.filter(status=Document.Status.PENDING))
        for doc in docs:
            verification.review(doc, approve=True)
        self.message_user(request, _("%(n)d documents approved.") % {"n": len(docs)})
