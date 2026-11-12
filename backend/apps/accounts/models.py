from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from django.utils.translation import gettext_lazy as _

from config.validators import validate_upload_size


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra):
        if not email:
            raise ValueError("Email is required")
        user = self.model(email=self.normalize_email(email).lower(), **extra)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()  # e.g. Google-only accounts
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra):
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra)

    def create_superuser(self, email, password=None, **extra):
        extra.update(is_staff=True, is_superuser=True)
        return self._create_user(email, password, **extra)


class User(AbstractUser):
    """Account that logs in by email. Verification documents are added in Sprint 6."""

    class Level(models.TextChoices):
        NEWCOMER = "newcomer", _("Newcomer")
        INTERMEDIATE = "intermediate", _("Intermediate")
        EXPERIENCED = "experienced", _("Experienced")
        EXPERT = "expert", _("Expert")
        AMBASSADOR = "ambassador", _("Ambassador")

    username = None
    email = models.EmailField(_("email address"), unique=True)
    phone = models.CharField(max_length=20, blank=True)
    birth_date = models.DateField(null=True, blank=True)
    about = models.TextField(blank=True)
    avatar = models.ImageField(upload_to="avatars/", blank=True, validators=[validate_upload_size])
    level = models.CharField(max_length=20, choices=Level.choices, default=Level.NEWCOMER)
    google_sub = models.CharField(max_length=255, unique=True, null=True, blank=True)
    # Refreshed by open sockets; see apps/accounts/presence.py.
    last_seen = models.DateTimeField(null=True, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        ordering = ["-date_joined"]

    def __str__(self):
        return self.email

    @property
    def is_new_user(self) -> bool:
        """True until the profile step (name + birth date) is filled in."""
        return not (self.first_name and self.birth_date)
