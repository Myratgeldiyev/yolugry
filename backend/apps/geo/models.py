from django.db import models


class Region(models.Model):
    """A province (welaýat) or a city with province status (Aşgabat, Arkadag)."""

    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=100)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


class City(models.Model):
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=100)
    region = models.ForeignKey(Region, on_delete=models.PROTECT, related_name="cities")
    is_active = models.BooleanField(default=True)
    order = models.PositiveSmallIntegerField(
        default=100, help_text="Lower comes first; big cities use small numbers."
    )

    class Meta:
        ordering = ["order", "name"]
        verbose_name_plural = "cities"

    def __str__(self):
        return self.name
