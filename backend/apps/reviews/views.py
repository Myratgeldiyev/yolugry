from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import generics, permissions, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.trips.models import Trip

from . import services
from .models import Review
from .serializers import ReviewCreatedSerializer, ReviewCreateSerializer, ReviewSerializer


class ReviewPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "limit"
    max_page_size = 50


def reviews():
    return Review.objects.select_related("author", "target")


class ReceivedReviewsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ReviewSerializer
    pagination_class = ReviewPagination

    def get_queryset(self):
        return reviews().filter(target=self.request.user)


class SentReviewsView(APIView):
    """GET: reviews I wrote. POST: write one for a finished trip."""

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @extend_schema(responses=ReviewSerializer(many=True))
    def get(self, request):
        qs = reviews().filter(author=request.user)
        return Response(ReviewSerializer(qs, many=True, context={"request": request}).data)

    @extend_schema(request=ReviewCreateSerializer, responses={201: ReviewCreatedSerializer})
    def post(self, request):
        serializer = ReviewCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        trip = get_object_or_404(Trip, pk=data["trip_id"])
        review = services.create_review(
            request.user, trip, data["rating"], data["text"], data.get("to_user_id")
        )
        return Response(ReviewCreatedSerializer(review).data, status=status.HTTP_201_CREATED)
