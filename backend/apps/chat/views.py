from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.trips.models import Trip

from . import services
from .models import Message
from .serializers import (
    ConversationSerializer,
    MessageSerializer,
    SendMessageSerializer,
    StartChatSerializer,
)

PARSERS = [MultiPartParser, FormParser, JSONParser]
PAGE_SIZE = 30
MAX_PAGE_SIZE = 100


def serialize_chats(chats, request) -> list:
    """Serialize with the last messages fetched in one query."""
    ids = [c.last_message_id for c in chats if c.last_message_id]
    messages = Message.objects.in_bulk(ids)
    context = {"request": request, "messages": messages}
    return ConversationSerializer(chats, many=True, context=context).data


def own_chat(request, pk):
    return get_object_or_404(services.for_user(request.user), pk=pk)


class ChatListView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS

    @extend_schema(responses=ConversationSerializer(many=True))
    def get(self, request):
        return Response(serialize_chats(list(services.for_user(request.user)), request))

    @extend_schema(request=StartChatSerializer, responses={201: ConversationSerializer})
    def post(self, request):
        serializer = StartChatSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        trip = get_object_or_404(Trip, pk=serializer.validated_data["trip_id"])
        chat, created = services.start(request.user, trip, serializer.validated_data.get("user_id"))
        data = serialize_chats([own_chat(request, chat.pk)], request)[0]
        return Response(data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class ChatDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses=ConversationSerializer)
    def get(self, request, pk):
        return Response(serialize_chats([own_chat(request, pk)], request)[0])


class UnreadCountView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        return Response({"count": services.unread_total(request.user)})


class MessagesView(APIView):
    """GET: newest page, older pages with ?before=<id>. POST: send."""

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS

    @extend_schema(
        parameters=[
            OpenApiParameter("before", int, description="messages older than this id"),
            OpenApiParameter("limit", int),
        ],
        responses={200: dict},
    )
    def get(self, request, pk):
        chat = own_chat(request, pk)
        qs = chat.messages.order_by("-id")
        before = request.query_params.get("before")
        if before and before.isdigit():
            qs = qs.filter(id__lt=int(before))
        limit = request.query_params.get("limit", "")
        limit = min(int(limit), MAX_PAGE_SIZE) if limit.isdigit() and int(limit) > 0 else PAGE_SIZE
        page = list(qs[: limit + 1])
        return Response(
            {
                # oldest first, ready to render top to bottom
                "results": MessageSerializer(reversed(page[:limit]), many=True).data,
                "has_more": len(page) > limit,
            }
        )

    @extend_schema(request=SendMessageSerializer, responses={201: MessageSerializer})
    def post(self, request, pk):
        chat = own_chat(request, pk)
        serializer = SendMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        message = services.send(chat, request.user, serializer.validated_data["text"])
        return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)


class ReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(request=None, responses={200: dict})
    def post(self, request, pk):
        return Response({"read_id": services.mark_read(own_chat(request, pk), request.user)})
