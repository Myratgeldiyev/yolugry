from datetime import date

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q

from config.validators import validate_upload_size

MAX_PHOTOS = 5


def max_car_year():
    return date.today().year + 1


class CarBrand(models.Model):
    name = models.CharField(max_length=60, unique=True)
    icon = models.ImageField(upload_to="car-brands/", blank=True)
    order = models.PositiveSmallIntegerField(default=100)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


class CarModel(models.Model):
    brand = models.ForeignKey(CarBrand, on_delete=models.CASCADE, related_name="models")
    name = models.CharField(max_length=60)

    class Meta:
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(fields=["brand", "name"], name="unique_model_per_brand")
        ]

    def __str__(self):
        return f"{self.brand} {self.name}"


class UserCar(models.Model):
    """A driver's car. Deleting only deactivates it so past trips keep their car."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="cars"
    )
    model = models.ForeignKey(CarModel, on_delete=models.PROTECT, related_name="+")
    year = models.PositiveSmallIntegerField(validators=[MinValueValidator(1970)])
    number = models.CharField(max_length=20, help_text="Licence plate")
    seats = models.PositiveSmallIntegerField(
        default=4, validators=[MinValueValidator(1), MaxValueValidator(8)]
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user"], condition=Q(is_active=True), name="one_active_car_per_user"
            )
        ]

    def __str__(self):
        return f"{self.model} {self.number}"


class CarPhoto(models.Model):
    car = models.ForeignKey(UserCar, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to="car-photos/", validators=[validate_upload_size])
    verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"Photo of {self.car}"
