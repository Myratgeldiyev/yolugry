from django.urls import path

from . import views

urlpatterns = [
    path("chats", views.ChatListView.as_view(), name="chats"),
    path("chats/unread-count", views.UnreadCountView.as_view(), name="chats-unread"),
    path("chats/<int:pk>", views.ChatDetailView.as_view(), name="chat-detail"),
    path("chats/<int:pk>/messages", views.MessagesView.as_view(), name="chat-messages"),
    path("chats/<int:pk>/read", views.ReadView.as_view(), name="chat-read"),
]
