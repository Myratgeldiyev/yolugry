import re

import pytest
from django.core import mail
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import User
from tests.factories import PASSWORD, UserFactory

pytestmark = pytest.mark.django_db


class TestRegister:
    url = "/api/v1/auth/register"

    def test_creates_user_and_returns_tokens(self, api):
        res = api.post(
            self.url,
            {"email": "New@Example.com", "password": PASSWORD, "first_name": "Merdan"},
            format="json",
        )
        assert res.status_code == 201
        body = res.json()
        assert set(body) == {"access", "refresh", "is_new_user"}
        assert body["is_new_user"] is True  # birth date not filled yet
        user = User.objects.get()
        assert user.email == "new@example.com"
        assert user.check_password(PASSWORD)

    def test_duplicate_email_case_insensitive(self, api, user):
        res = api.post(self.url, {"email": user.email.upper(), "password": PASSWORD})
        assert res.status_code == 400
        body = res.json()
        assert body["message"] == "An account with this email already exists."
        assert "email" in body["errors"]

    def test_weak_password_rejected(self, api):
        res = api.post(self.url, {"email": "a@example.com", "password": "123"})
        assert res.status_code == 400
        assert "password" in res.json()["errors"]
        assert not User.objects.exists()

    def test_missing_fields(self, api):
        res = api.post(self.url, {}, format="json")
        assert res.status_code == 400
        assert {"email", "password"} <= set(res.json()["errors"])


class TestLogin:
    url = "/api/v1/auth/login"

    def test_success(self, api, user):
        res = api.post(self.url, {"email": user.email, "password": PASSWORD}, format="json")
        assert res.status_code == 200
        assert res.json()["is_new_user"] is False

    def test_email_is_case_insensitive(self, api, user):
        res = api.post(self.url, {"email": user.email.upper(), "password": PASSWORD})
        assert res.status_code == 200

    def test_wrong_password(self, api, user):
        res = api.post(self.url, {"email": user.email, "password": "nope"})
        assert res.status_code == 400
        assert res.json()["message"] == "Invalid email or password."

    def test_inactive_user_cannot_log_in(self, api):
        user = UserFactory(is_active=False)
        res = api.post(self.url, {"email": user.email, "password": PASSWORD})
        assert res.status_code == 400

    def test_stale_bearer_token_does_not_block_login(self, api, user):
        api.credentials(HTTP_AUTHORIZATION="Bearer not-a-real-token")
        res = api.post(self.url, {"email": user.email, "password": PASSWORD})
        assert res.status_code == 200

    def test_throttled_after_too_many_attempts(self, api, user, settings):
        rates = settings.REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"]
        settings.REST_FRAMEWORK = {
            **settings.REST_FRAMEWORK,
            "DEFAULT_THROTTLE_RATES": {**rates, "auth": "2/min"},
        }
        from rest_framework.settings import api_settings
        from rest_framework.throttling import ScopedRateThrottle

        api_settings.reload()
        ScopedRateThrottle.THROTTLE_RATES = api_settings.DEFAULT_THROTTLE_RATES
        try:
            codes = [
                api.post(self.url, {"email": user.email, "password": "x"}).status_code
                for _ in range(3)
            ]
        finally:
            settings.REST_FRAMEWORK = {**settings.REST_FRAMEWORK, "DEFAULT_THROTTLE_RATES": rates}
            api_settings.reload()
            ScopedRateThrottle.THROTTLE_RATES = api_settings.DEFAULT_THROTTLE_RATES
        assert codes == [400, 400, 429]


class TestRefresh:
    url = "/api/v1/auth/token/refresh"

    def test_form_refresh_rotates_tokens(self, api, user):
        old = str(RefreshToken.for_user(user))
        res = api.post(self.url, {"refresh": old})  # frontend sends form data
        assert res.status_code == 200
        body = res.json()
        assert body["access"] and body["refresh"] and body["refresh"] != old
        # the old refresh token is blacklisted after rotation
        assert api.post(self.url, {"refresh": old}).status_code == 401

    def test_invalid_token(self, api):
        res = api.post(self.url, {"refresh": "garbage"})
        assert res.status_code == 401
        assert "message" in res.json()


class TestPasswordReset:
    def _request(self, api, email):
        return api.post("/api/v1/auth/password/reset", {"email": email}, HTTP_ACCEPT_LANGUAGE="ru")

    def test_sends_link_with_locale(self, api, user, settings):
        settings.FRONTEND_URL = "https://yolugry.example"
        res = self._request(api, user.email)
        assert res.status_code == 200
        assert len(mail.outbox) == 1
        assert "https://yolugry.example/ru/reset-password?uid=" in mail.outbox[0].body

    def test_unknown_email_looks_the_same(self, api):
        res = self._request(api, "ghost@example.com")
        assert res.status_code == 200
        assert mail.outbox == []

    def test_confirm_sets_new_password(self, api, user):
        self._request(api, user.email)
        uid, token = re.search(r"uid=([^&]+)&token=(\S+)", mail.outbox[0].body).groups()
        res = api.post(
            "/api/v1/auth/password/reset/confirm",
            {"uid": uid, "token": token, "password": "Brand-new-pass9"},
        )
        assert res.status_code == 200
        user.refresh_from_db()
        assert user.check_password("Brand-new-pass9")
        # the link is single-use
        again = api.post(
            "/api/v1/auth/password/reset/confirm",
            {"uid": uid, "token": token, "password": "Another-pass9"},
        )
        assert again.status_code == 400

    @pytest.mark.parametrize("uid", ["bad", "MTIzNDU2"])
    def test_confirm_rejects_bad_link(self, api, uid):
        res = api.post(
            "/api/v1/auth/password/reset/confirm",
            {"uid": uid, "token": "x", "password": "Brand-new-pass9"},
        )
        assert res.status_code == 400
        assert "invalid or has expired" in res.json()["message"]

    def test_confirm_rejects_weak_password(self, api, user):
        self._request(api, user.email)
        uid, token = re.search(r"uid=([^&]+)&token=(\S+)", mail.outbox[0].body).groups()
        res = api.post(
            "/api/v1/auth/password/reset/confirm", {"uid": uid, "token": token, "password": "123"}
        )
        assert res.status_code == 400
        assert "password" in res.json()["errors"]
