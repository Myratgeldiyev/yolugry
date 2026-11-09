from django.urls import path

from . import views
from .models import Page

urlpatterns = [
    path("settings/logo", views.LogoView.as_view(), name="settings-logo"),
    path("settings/terms", views.PageView.as_view(kind=Page.Kind.TERMS), name="settings-terms"),
    path(
        "settings/about-drivers",
        views.PageView.as_view(kind=Page.Kind.ABOUT_DRIVERS),
        name="settings-about-drivers",
    ),
    path(
        "settings/about-passengers",
        views.PageView.as_view(kind=Page.Kind.ABOUT_PASSENGERS),
        name="settings-about-passengers",
    ),
    path("settings/links", views.LinkListView.as_view(), name="settings-links"),
    path("settings/link/<int:pk>/click", views.LinkClickView.as_view(), name="settings-link-click"),
    path("settings/contacts", views.ContactListView.as_view(), name="settings-contacts"),
    path("settings/meta", views.SiteMetaView.as_view(), name="settings-meta"),
    path("feedback", views.FeedbackCreateView.as_view(), name="feedback"),
]
