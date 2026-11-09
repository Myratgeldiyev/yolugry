from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    """Custom user from day one so auth fields can change later without pain.

    Email login, avatar, phone etc. are added in Sprint 1.
    """
