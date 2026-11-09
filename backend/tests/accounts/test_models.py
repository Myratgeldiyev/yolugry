import pytest

from apps.accounts.models import User

pytestmark = pytest.mark.django_db


def test_create_user_normalises_email():
    user = User.objects.create_user("Mixed@Example.COM", "pw-123456")
    assert user.email == "mixed@example.com"
    assert str(user) == "mixed@example.com"
    assert not user.is_staff


def test_create_user_without_password_is_unusable():
    assert not User.objects.create_user("g@example.com").has_usable_password()


def test_create_user_requires_email():
    with pytest.raises(ValueError):
        User.objects.create_user("")


def test_create_superuser():
    admin = User.objects.create_superuser("admin@example.com", "pw-123456")
    assert admin.is_staff and admin.is_superuser


def test_is_new_user_until_profile_filled():
    user = User.objects.create_user("n@example.com", "pw-123456")
    assert user.is_new_user
    user.first_name, user.birth_date = "Aman", "1990-01-01"
    assert not user.is_new_user
