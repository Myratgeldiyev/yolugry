from django.core.management.base import BaseCommand

from apps.demo.seed import reset_demo


class Command(BaseCommand):
    help = "Rebuild the demo accounts, cars, trips and bookings (safe to run any time)."

    def handle(self, *args, **options):
        counts = reset_demo()
        self.stdout.write(self.style.SUCCESS(f"demo data: {counts}"))
