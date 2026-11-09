from django.core.management.base import BaseCommand

from apps.geo.models import City, Region
from apps.geo.seed import seed_geo


class Command(BaseCommand):
    help = "Create or update Turkmenistan regions and cities (tk/ru/en)."

    def handle(self, *args, **options):
        seed_geo(Region, City)
        self.stdout.write(
            self.style.SUCCESS(f"{Region.objects.count()} regions, {City.objects.count()} cities")
        )
