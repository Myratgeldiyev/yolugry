from django.db.models import F
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics, permissions
from rest_framework.exceptions import NotFound
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Contact, Link, Page, SiteLogo, SiteMeta
from .serializers import (
    ContactSerializer,
    FeedbackSerializer,
    LinkSerializer,
    LogoSerializer,
    PageSerializer,
    SiteMetaSerializer,
)

# Shipped with the frontend (frontend/public), used until a logo is uploaded.
# `theme` is the logo's own tone: "light" sits on the orange header (all-black
# mark), "dark" on the white footer (orange mark + dark text).
DEFAULT_LOGOS = {"light": "/yollogo-mono.svg", "dark": "/yollogo.svg"}


class LogoView(APIView):
    permission_classes = [permissions.AllowAny]

    @extend_schema(
        parameters=[
            OpenApiParameter("type", str, enum=["web", "mobile"]),
            OpenApiParameter("theme", str, enum=["light", "dark"]),
        ],
        responses=LogoSerializer,
    )
    def get(self, request):
        theme = request.query_params.get("theme", "light")
        theme = theme if theme in DEFAULT_LOGOS else "light"
        kind = request.query_params.get("type", "web")
        logo = SiteLogo.objects.filter(type=kind, theme=theme).first()
        url = request.build_absolute_uri(logo.image.url) if logo else DEFAULT_LOGOS[theme]
        return Response({"logo": url})


class PageView(generics.RetrieveAPIView):
    serializer_class = PageSerializer
    permission_classes = [permissions.AllowAny]
    kind = None

    def get_object(self):
        return get_object_or_404(Page, kind=self.kind)


class LinkListView(generics.ListAPIView):
    serializer_class = LinkSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
    queryset = Link.objects.filter(is_active=True)


class LinkClickView(APIView):
    permission_classes = [permissions.AllowAny]

    @extend_schema(responses=LinkSerializer)
    def get(self, request, pk):
        if not Link.objects.filter(pk=pk, is_active=True).update(clicks=F("clicks") + 1):
            raise NotFound()
        return Response(LinkSerializer(Link.objects.get(pk=pk)).data)


class ContactListView(generics.ListAPIView):
    serializer_class = ContactSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
    queryset = Contact.objects.all()


class SiteMetaView(generics.RetrieveAPIView):
    serializer_class = SiteMetaSerializer
    permission_classes = [permissions.AllowAny]

    def get_object(self):
        return get_object_or_404(SiteMeta, pk=1)


class FeedbackCreateView(generics.CreateAPIView):
    serializer_class = FeedbackSerializer
    permission_classes = [permissions.AllowAny]
    throttle_scope = "feedback"

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)
