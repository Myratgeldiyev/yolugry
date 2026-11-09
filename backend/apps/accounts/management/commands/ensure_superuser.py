"""Create the admin account from env vars if it does not exist yet.

Render's free plan has no shell, so the start command runs this on every
deploy. Set DJANGO_SUPERUSER_EMAIL and DJANGO_SUPERUSER_PASSWORD; without
them the command does nothing. An existing account is never changed.
"""

import os

from django.core.management.base import BaseCommand

from apps.accounts.models import User


class Command(BaseCommand):
    help = "Create a superuser from DJANGO_SUPERUSER_EMAIL / DJANGO_SUPERUSER_PASSWORD."

    def handle(self, *args, **options):
        email = os.environ.get("DJANGO_SUPERUSER_EMAIL", "").strip().lower()
        password = os.environ.get("DJANGO_SUPERUSER_PASSWORD", "")
        if not email or not password:
            self.stdout.write("ensure_superuser: env vars not set, skipping")
            return
        if User.objects.filter(email=email).exists():
            self.stdout.write(f"ensure_superuser: {email} already exists")
            return
        User.objects.create_superuser(email=email, password=password)
        self.stdout.write(self.style.SUCCESS(f"ensure_superuser: created {email}"))
