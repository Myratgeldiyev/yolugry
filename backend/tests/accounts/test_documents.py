import io

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from rest_framework.test import APIClient

from apps.accounts import verification
from apps.accounts.models import Document
from apps.notifications.models import Notification
from tests.factories import UserFactory

pytestmark = pytest.mark.django_db


def image(name="photo.jpg"):
    buf = io.BytesIO()
    Image.new("RGB", (8, 8), "white").save(buf, "JPEG")
    return SimpleUploadedFile(name, buf.getvalue(), content_type="image/jpeg")


@pytest.fixture(autouse=True)
def private_media(monkeypatch, tmp_path):
    # FileField resolves a callable storage once, when the model is defined,
    # so overriding settings.STORAGES would not reach it.
    from django.core.files.storage import FileSystemStorage

    storage = FileSystemStorage(location=tmp_path / "private", base_url=None)
    for name in ("front", "back", "selfie"):
        monkeypatch.setattr(Document._meta.get_field(name), "storage", storage)
    return storage


def test_passport_upload_then_review(auth_api):
    me = auth_api.get("/api/v1/user").json()
    assert me["passport_status"] == "none" and me["verified"] is False

    res = auth_api.put(
        "/api/v1/user/verify-passport", {"photo": image(), "selfie": image()}, format="multipart"
    )
    assert res.status_code == 201, res.json()
    assert res.json()["status"] == "pending" and res.json()["kind"] == "passport"
    assert auth_api.get("/api/v1/user").json()["passport_status"] == "pending"

    # no second upload while waiting
    again = auth_api.put(
        "/api/v1/user/verify-passport", {"photo": image(), "selfie": image()}, format="multipart"
    )
    assert again.status_code == 400

    doc = Document.objects.get()
    verification.review(doc, approve=False, reason="The photo is blurry.")
    me = auth_api.get("/api/v1/user").json()
    assert (
        me["passport_status"] == "rejected"
        and me["passport_reject_reason"] == "The photo is blurry."
    )
    assert Notification.objects.get(user=auth_api.user).type == "passport_rejected"

    # after a rejection the user may try again, and gets verified
    auth_api.put(
        "/api/v1/user/verify-passport", {"photo": image(), "selfie": image()}, format="multipart"
    )
    verification.review(Document.objects.filter(status="pending").get(), approve=True)
    me = auth_api.get("/api/v1/user").json()
    assert me["passport_verified"] and me["verified"] and me["passport_reject_reason"] == ""
    public = APIClient().get(f"/api/v1/profiles/{auth_api.user.pk}").json()
    assert public["verified"] is True and public["passport_verified"] is True


def test_driver_license_needs_three_photos_and_never_leaks_urls(auth_api):
    res = auth_api.put(
        "/api/v1/user/verify-driver-license",
        {"front": image(), "selfie": image()},
        format="multipart",
    )
    assert res.status_code == 400
    res = auth_api.put(
        "/api/v1/user/verify-driver-license",
        {"front": image(), "back": image(), "selfie": image()},
        format="multipart",
    )
    assert res.status_code == 201
    me = auth_api.get("/api/v1/user").json()
    assert me["driver_license_status"] == "pending"
    assert me["driver_license_front"] is None and me["driver_license_selfie"] is None
    assert "front" not in res.json()


def test_rejects_non_images(auth_api):
    bad = SimpleUploadedFile("doc.jpg", b"not an image", content_type="image/jpeg")
    res = auth_api.put(
        "/api/v1/user/verify-passport", {"photo": bad, "selfie": image()}, format="multipart"
    )
    assert res.status_code == 400 and not Document.objects.exists()


def test_files_stay_out_of_public_media(auth_api, private_media, settings):
    auth_api.put(
        "/api/v1/user/verify-passport", {"photo": image(), "selfie": image()}, format="multipart"
    )
    doc = Document.objects.get()
    assert private_media.exists(doc.front.name)
    assert not (settings.MEDIA_ROOT / doc.front.name).exists()
    assert auth_api.get(f"/media/{doc.front.name}").status_code == 404


def test_needs_login(api):
    assert api.put("/api/v1/user/verify-passport", {}).status_code == 401


class TestAdmin:
    @pytest.fixture
    def doc(self, user):
        return verification.submit(user, Document.Kind.PASSPORT, front=image(), selfie=image())

    @pytest.fixture
    def staff(self, client):
        admin = UserFactory(is_staff=True, is_superuser=True)
        client.force_login(admin)
        return client

    def test_photos_only_for_staff(self, client, staff, doc):
        url = f"/admin/accounts/document/{doc.pk}/file/front/"
        assert staff.get(url).status_code == 200
        assert staff.get(f"/admin/accounts/document/{doc.pk}/file/password/").status_code == 404
        client.logout()
        client.force_login(UserFactory())
        assert client.get(url).status_code == 302  # to the admin login
        assert doc.front.name.startswith("documents/")

    def test_review_in_admin_notifies(self, staff, doc):
        page = staff.get(f"/admin/accounts/document/{doc.pk}/change/")
        assert page.status_code == 200 and b"file/front/" in page.content
        res = staff.post(
            f"/admin/accounts/document/{doc.pk}/change/",
            {"status": "rejected", "reject_reason": ""},
        )
        assert res.status_code == 200  # form error: a reason is required
        staff.post(
            f"/admin/accounts/document/{doc.pk}/change/",
            {"status": "rejected", "reject_reason": "Selfie missing"},
        )
        doc.refresh_from_db()
        assert doc.status == "rejected" and doc.reviewed_at is not None
        assert Notification.objects.filter(type="passport_rejected").count() == 1

    def test_bulk_approve(self, staff, doc):
        staff.post(
            "/admin/accounts/document/",
            {"action": "approve", "_selected_action": [doc.pk]},
        )
        doc.refresh_from_db()
        assert doc.status == "verified"
        assert Notification.objects.filter(type="passport_verified").count() == 1
