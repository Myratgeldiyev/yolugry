from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from config.validators import validate_upload_size

from .models import CarBrand, CarModel, CarPhoto, UserCar, max_car_year


class CarBrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarBrand
        fields = ["id", "name", "icon"]


class CarModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarModel
        fields = ["id", "brand", "name"]


class CarModelDetailSerializer(serializers.ModelSerializer):
    brand = CarBrandSerializer()

    class Meta:
        model = CarModel
        fields = ["id", "brand", "name"]


class CarPhotoSerializer(serializers.ModelSerializer):
    url = serializers.ImageField(source="image", read_only=True)
    photo = serializers.ImageField(
        source="image", write_only=True, validators=[validate_upload_size]
    )

    class Meta:
        model = CarPhoto
        fields = ["id", "url", "photo", "verified"]
        read_only_fields = ["verified"]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["photo"] = data["url"]  # ICarPhoto reads `photo`, ICarPhotos reads `url`
        return data


class UserCarSerializer(serializers.ModelSerializer):
    """IUserCarResponse — read shape for GET user/car."""

    model = CarModelDetailSerializer()
    photos = CarPhotoSerializer(many=True)

    class Meta:
        model = UserCar
        fields = ["id", "model", "photos", "seats", "year", "number", "is_active"]


class UserCarWriteSerializer(serializers.ModelSerializer):
    """Create/update; responds with ICarResponse."""

    model_id = serializers.PrimaryKeyRelatedField(source="model", queryset=CarModel.objects.all())
    brand_id = serializers.IntegerField(source="model.brand_id", read_only=True)

    class Meta:
        model = UserCar
        fields = ["id", "model_id", "brand_id", "year", "number", "seats"]

    def validate_year(self, value):
        if value > max_car_year():
            raise serializers.ValidationError(_("Year cannot be in the future."))
        return value

    def validate_number(self, value):
        return " ".join(value.upper().split())
