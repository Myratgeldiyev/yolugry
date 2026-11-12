from datetime import date

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile

from tests.factories import UserFactory

pytestmark = pytest.mark.django_db

# 1x1 transparent GIF
GIF = (
    b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00"
    b",\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;"
)


def test_me_requires_auth(api):
    res = api.get("/api/v1/user")
    assert res.status_code == 401
    assert "message" in res.json()


def test_me_returns_frontend_shape(auth_api):
    body = auth_api.get("/api/v1/user").json()
    expected = {
        "id",
        "email",
        "level",
        "phone",
        "first_name",
        "last_name",
        "birth_date",
        "avatar",
        "avatar_verified",
        "about",
        "about_verified",
        "passport_verified",
        "driver_license_status",
        "driver_license_reject_reason",
        "passport_status",
        "passport_reject_reason",
        "is_premium",
        "driver_license_front",
        "driver_license_back",
        "driver_license_selfie",
        "verified",
        "completed_trips_as_driver",
        "completed_trips_as_passenger",
        "received_comments",
        "rating",
        "rating_count",
        "created_at",
    }
    assert set(body) == expected
    assert body["level"] == "newcomer"
    assert body["received_comments"] == []


def test_put_is_partial_multipart_with_avatar(auth_api, settings, tmp_path):
    settings.MEDIA_ROOT = tmp_path
    avatar = SimpleUploadedFile("me.gif", GIF, content_type="image/gif")
    res = auth_api.put(
        "/api/v1/user", {"about": "Driving to Mary weekly", "avatar": avatar}, format="multipart"
    )
    assert res.status_code == 200, res.json()
    body = res.json()
    assert body["about"] == "Driving to Mary weekly"
    assert body["first_name"] == "Aman"  # untouched
    assert body["avatar"].startswith("http://testserver/media/avatars/")


def test_patch_updates_fields(auth_api):
    res = auth_api.patch("/api/v1/user", {"phone": "+99361000000"}, format="json")
    assert res.status_code == 200
    assert res.json()["phone"] == "+99361000000"


def test_email_and_level_are_read_only(auth_api):
    auth_api.patch("/api/v1/user", {"email": "x@example.com", "level": "expert"}, format="json")
    auth_api.user.refresh_from_db()
    assert auth_api.user.level == "newcomer"
    assert auth_api.user.email != "x@example.com"


def test_rejects_under_16(auth_api):
    too_young = date.today().replace(year=date.today().year - 15)
    res = auth_api.patch("/api/v1/user", {"birth_date": too_young.isoformat()}, format="json")
    assert res.status_code == 400
    assert res.json()["message"] == "You must be at least 16 years old."
    assert "birth_date" in res.json()["errors"]


def test_public_profile(api):
    other = UserFactory(birth_date=date(2000, 1, 1), about="Hi")
    res = api.get(f"/api/v1/profiles/{other.id}")
    assert res.status_code == 200
    body = res.json()
    assert body["first_name"] == "Aman"
    assert isinstance(body["age"], int) and body["age"] >= 25
    assert "email" not in body and "phone" not in body  # no private data


def test_public_profile_hides_inactive(api):
    other = UserFactory(is_active=False)
    res = api.get(f"/api/v1/profiles/{other.id}")
    assert res.status_code == 404
    assert res.json() == {"message": "No User matches the given query."}
