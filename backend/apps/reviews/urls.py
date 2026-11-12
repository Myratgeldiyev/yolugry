from django.urls import path

from . import views

urlpatterns = [
    path("user/received-comments", views.ReceivedReviewsView.as_view(), name="received-comments"),
    path("user/sent-comments", views.SentReviewsView.as_view(), name="sent-comments"),
]
