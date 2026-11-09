from django.db.models import Prefetch
from django.utils.translation import gettext as _
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics, permissions, status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from .models import MAX_PHOTOS, CarBrand, CarModel, CarPhoto, UserCar
from .serializers import (
    CarBrandSerializer,
    CarModelSerializer,
    CarPhotoSerializer,
    UserCarSerializer,
    UserCarWriteSerializer,
)

PARSERS = [MultiPartParser, FormParser, JSONParser]


@extend_schema(parameters=[OpenApiParameter("search", str)])
class CarBrandListView(generics.ListAPIView):
    serializer_class = CarBrandSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        qs = CarBrand.objects.all()
        if search := self.request.query_params.get("search", "").strip():
            qs = qs.filter(name__icontains=search)
        return qs


@extend_schema(parameters=[OpenApiParameter("brand", int), OpenApiParameter("search", str)])
class CarModelListView(generics.ListAPIView):
    serializer_class = CarModelSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        qs = CarModel.objects.all()
        brand = self.request.query_params.get("brand", "").strip()
        if brand:
            if not brand.isdigit():
                raise ValidationError({"brand": [_("Must be a brand id.")]})
            qs = qs.filter(brand_id=brand)
        if search := self.request.query_params.get("search", "").strip():
            qs = qs.filter(name__icontains=search)
        return qs


def active_car(user, *, required=True):
    car = (
        UserCar.objects.filter(user=user, is_active=True)
        .select_related("model__brand")
        .prefetch_related(Prefetch("photos", queryset=CarPhoto.objects.order_by("created_at")))
        .first()
    )
    if car is None and required:
        raise NotFound(_("You have not added a car yet."))
    return car


class UserCarView(generics.GenericAPIView):
    """GET / PUT / PATCH / DELETE the user's active car."""

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS
    serializer_class = UserCarSerializer

    @extend_schema(responses=UserCarSerializer)
    def get(self, request):
        return Response(
            UserCarSerializer(active_car(request.user), context={"request": request}).data
        )

    @extend_schema(request=UserCarWriteSerializer, responses=UserCarWriteSerializer)
    def put(self, request):
        return self._update(request)

    @extend_schema(request=UserCarWriteSerializer, responses=UserCarWriteSerializer)
    def patch(self, request):
        return self._update(request)

    def _update(self, request):
        # Both verbs are partial: the edit form sends only what it changes.
        serializer = UserCarWriteSerializer(
            active_car(request.user), data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request):
        car = active_car(request.user)
        car.is_active = False
        car.save(update_fields=["is_active"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class UserCarCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = PARSERS
    serializer_class = UserCarWriteSerializer

    def perform_create(self, serializer):
        if active_car(self.request.user, required=False):
            raise ValidationError(_("You already have a car. Edit or delete it first."))
        serializer.save(user=self.request.user)


class CarPhotoView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    serializer_class = CarPhotoSerializer
    pagination_class = None

    def get_queryset(self):
        return CarPhoto.objects.filter(car=active_car(self.request.user))

    def perform_create(self, serializer):
        car = active_car(self.request.user)
        if car.photos.count() >= MAX_PHOTOS:
            raise ValidationError(_("A car can have at most %(n)d photos.") % {"n": MAX_PHOTOS})
        serializer.save(car=car)
