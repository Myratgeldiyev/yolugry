from django.db.models import Q
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics, permissions

from .models import City
from .serializers import CitySerializer


@extend_schema(parameters=[OpenApiParameter("search", str, description="Any language")])
class CityListView(generics.ListAPIView):
    """Plain array (no pagination): the whole country is ~60 cities."""

    serializer_class = CitySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        qs = City.objects.filter(is_active=True).select_related("region")
        search = self.request.query_params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(name_en__icontains=search)
                | Q(name_tk__icontains=search)
                | Q(name_ru__icontains=search)
                | Q(region__name_en__icontains=search)
                | Q(region__name_tk__icontains=search)
                | Q(region__name_ru__icontains=search)
            )
        return qs
