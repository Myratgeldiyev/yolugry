from unittest import mock

import pytest

from apps.accounts import google
from apps.accounts.models import User
from tests.factories import UserFactory

pytestmark = pytest.mark.django_db
URL = "/api/v1/auth/google"
CLAIMS = {
    "sub": "google-123",
    "email": "Aylar@Gmail.com",
    "email_verified": True,
    "given_name": "Aylar",
    "family_name": "Berdiyeva",
}


@pytest.fixture(autouse=True)
def client_id(settings):
    settings.GOOGLE_CLIENT_ID = "test-client.apps.googleusercontent.com"


def _post(api, claims=CLAIMS, side_effect=None):
    with mock.patch.object(
        google.id_token, "verify_oauth2_token", return_value=claims, side_effect=side_effect
    ) as verify:
        res = api.post(URL, {"id_token": "tok"}, format="json")
    return res, verify


def test_creates_new_user(api):
    res, verify = _post(api)
    assert res.status_code == 200
    assert res.json()["is_new_user"] is True  # birth date still missing
    user = User.objects.get()
    assert (user.email, user.first_name, user.google_sub) == (
        "aylar@gmail.com",
        "Aylar",
        "google-123",
    )
    assert not user.has_usable_password()
    # audience is checked against our client ID
    assert verify.call_args.args[2] == "test-client.apps.googleusercontent.com"


def test_links_existing_email_account(api):
    existing = UserFactory(email="aylar@gmail.com")
    res, _ = _post(api)
    assert res.status_code == 200
    existing.refresh_from_db()
    assert existing.google_sub == "google-123"
    assert User.objects.count() == 1
    assert res.json()["is_new_user"] is False


def test_returning_google_user(api):
    UserFactory(email="other@example.com", google_sub="google-123")
    res, _ = _post(api)
    assert res.status_code == 200
    assert User.objects.count() == 1


def test_invalid_token(api):
    res, _ = _post(api, side_effect=ValueError("bad signature"))
    assert res.status_code == 400
    assert res.json()["message"] == "Invalid Google token."


def test_unverified_email(api):
    res, _ = _post(api, claims={**CLAIMS, "email_verified": False})
    assert res.status_code == 400
    assert not User.objects.exists()


def test_disabled_account(api):
    UserFactory(email="aylar@gmail.com", is_active=False)
    res, _ = _post(api)
    assert res.status_code == 403


def test_missing_token(api):
    res = api.post(URL, {}, format="json")
    assert res.status_code == 400
    assert "id_token" in res.json()["errors"]


def test_not_configured(api, settings):
    settings.GOOGLE_CLIENT_ID = ""
    res = api.post(URL, {"id_token": "tok"}, format="json")
    assert res.status_code == 503
