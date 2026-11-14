import hashlib
import hmac
import json
import time
from datetime import datetime, timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.billing import services, stripe
from apps.billing.models import GiftCard, Payment, Plan, Subscription
from apps.notifications.models import Notification
from tests.factories import TripFactory, UserFactory

pytestmark = pytest.mark.django_db
WEBHOOK = "/api/v1/payment/stripe/webhook"


def client_for(user):
    api = APIClient()
    api.force_authenticate(user)
    return api


@pytest.fixture
def monthly():
    return Plan.objects.get(slug="monthly")


@pytest.fixture
def stripe_on(settings):
    settings.STRIPE_SECRET_KEY = "sk_test_x"
    settings.STRIPE_WEBHOOK_SECRET = "whsec_test"
    return settings


def signed(payload: dict, secret="whsec_test", at=None):  # noqa: S107 (test key)
    body = json.dumps(payload).encode()
    t = str(int(at or time.time()))
    sig = hmac.new(secret.encode(), f"{t}.".encode() + body, hashlib.sha256).hexdigest()
    return body, f"t={t},v1={sig}"


def completed(payment, paid=True):
    return {
        "type": "checkout.session.completed",
        "data": {
            "object": {
                "id": payment.stripe_session_id,
                "client_reference_id": str(payment.pk),
                "payment_status": "paid" if paid else "unpaid",
            }
        },
    }


class TestPlans:
    def test_public_and_translated(self, api):
        plans = api.get("/api/v1/subscriptions/plans", HTTP_ACCEPT_LANGUAGE="tk").json()
        assert [p["plan_id"] for p in plans] == ["monthly", "yearly"]
        assert plans[0]["name"] == "Aýlyk" and plans[0]["duration_days"] == 30
        assert plans[0]["price"] == "99.00" and plans[0]["charge_usd"] == "4.99"

    def test_no_subscription_is_not_an_error(self, auth_api):
        body = auth_api.get("/api/v1/user/subscription").json()
        assert body == {
            "is_active": False, "plan": None, "source": None, "start_date": None, "end_date": None,
        }  # fmt: skip


class TestCheckout:
    def test_off_without_stripe_keys(self, auth_api, settings):
        settings.STRIPE_SECRET_KEY = ""
        res = auth_api.post("/api/v1/payment/create", {"plan_id": "monthly"})
        assert res.status_code == 503 and "gift card" in res.json()["message"]
        assert not Payment.objects.exists()

    def test_creates_session_and_returns_url(self, auth_api, stripe_on, monkeypatch):
        calls = []

        def fake(**kw):
            calls.append(kw)
            return {"id": "cs_test_1", "url": "https://checkout.stripe.com/c/pay/cs_test_1"}

        monkeypatch.setattr(stripe, "create_checkout_session", fake)
        res = auth_api.post(
            "/api/v1/payment/create", {"plan_id": "monthly"}, HTTP_ACCEPT_LANGUAGE="ru"
        )
        assert res.status_code == 201, res.json()
        payment = Payment.objects.get()
        assert res.json() == {
            "orderId": str(payment.pk), "formUrl": "https://checkout.stripe.com/c/pay/cs_test_1",
        }  # fmt: skip
        assert payment.stripe_session_id == "cs_test_1" and payment.amount == 499
        assert calls[0]["success_url"].endswith(f"/ru/premium/return?order={payment.pk}")
        assert calls[0]["cancel_url"].endswith("/ru/premium/fail")

    def test_stripe_error_leaves_no_payment(self, auth_api, stripe_on, monkeypatch):
        def broken(**kw):
            raise stripe.StripeError("boom")

        monkeypatch.setattr(stripe, "create_checkout_session", broken)
        res = auth_api.post("/api/v1/payment/create", {"plan_id": "yearly"})
        assert res.status_code == 503 and not Payment.objects.exists()

    def test_unknown_plan(self, auth_api, stripe_on):
        assert auth_api.post("/api/v1/payment/create", {"plan_id": "lifetime"}).status_code == 404

    def test_stripe_request_shape(self, stripe_on, monkeypatch, monthly):
        sent = {}

        class Res:
            status_code = 200

            def json(self):
                return {"id": "cs_1", "url": "https://checkout.stripe.com/x"}

        def post(url, data, auth, timeout):
            sent.update(url=url, data=data, auth=auth)
            return Res()

        monkeypatch.setattr(stripe.requests, "post", post)
        payment = Payment(pk=7, amount=499)
        stripe.create_checkout_session(
            payment=payment, plan=monthly, email="a@b.c", success_url="s", cancel_url="c",
            locale="tk",
        )  # fmt: skip
        assert sent["url"].endswith("/checkout/sessions") and sent["auth"] == ("sk_test_x", "")
        assert sent["data"]["mode"] == "payment" and sent["data"]["locale"] == "auto"
        assert sent["data"]["line_items[0][price_data][unit_amount]"] == 499
        assert sent["data"]["client_reference_id"] == "7"


class TestWebhook:
    @pytest.fixture
    def payment(self, user, monthly):
        return Payment.objects.create(
            user=user, plan=monthly, amount=499, stripe_session_id="cs_test_1"
        )

    def test_paid_session_activates_premium_once(self, api, user, payment, stripe_on):
        body, sig = signed(completed(payment))
        for _ in range(2):  # Stripe retries; the second delivery changes nothing
            res = api.post(
                WEBHOOK, body, content_type="application/json", HTTP_STRIPE_SIGNATURE=sig
            )
            assert res.status_code == 200
        payment.refresh_from_db()
        assert payment.status == "paid" and payment.subscription is not None
        assert Subscription.objects.count() == 1
        assert services.has_premium(user)
        assert Notification.objects.filter(user=user, type="subscription_activated").count() == 1

        status = client_for(user).get(f"/api/v1/payment/{payment.pk}").json()
        assert status == {"status": "paid", "is_premium": True}
        sub = client_for(user).get("/api/v1/user/subscription").json()
        assert (
            sub["is_active"] and sub["plan"]["plan_id"] == "monthly" and sub["source"] == "stripe"
        )

    def test_unpaid_and_expired(self, api, payment, stripe_on):
        body, sig = signed(completed(payment, paid=False))
        api.post(WEBHOOK, body, content_type="application/json", HTTP_STRIPE_SIGNATURE=sig)
        payment.refresh_from_db()
        assert payment.status == "pending"

        expired = {"type": "checkout.session.expired", "data": completed(payment)["data"]}
        body, sig = signed(expired)
        api.post(WEBHOOK, body, content_type="application/json", HTTP_STRIPE_SIGNATURE=sig)
        payment.refresh_from_db()
        assert payment.status == "expired" and not Subscription.objects.exists()

    @pytest.mark.parametrize(
        "header",
        ["", "t=123", "v1=abc", "t=notanumber,v1=abc"],
    )
    def test_malformed_signatures(self, api, payment, stripe_on, header):
        body, _ = signed(completed(payment))
        res = api.post(WEBHOOK, body, content_type="application/json", HTTP_STRIPE_SIGNATURE=header)
        assert res.status_code == 400

    def test_wrong_secret_and_old_timestamp(self, api, payment, stripe_on):
        for body, sig in (
            signed(completed(payment), secret="whsec_other"),
            signed(completed(payment), at=time.time() - 3600),
        ):
            res = api.post(
                WEBHOOK, body, content_type="application/json", HTTP_STRIPE_SIGNATURE=sig
            )
            assert res.status_code == 400
        assert not Subscription.objects.exists()

    def test_others_cannot_see_my_payment(self, payment):
        assert client_for(UserFactory()).get(f"/api/v1/payment/{payment.pk}").status_code == 404


class TestGiftCards:
    def test_redeem_once_per_user(self, auth_api, monthly):
        GiftCard.objects.create(code="SUMMER-30", plan=monthly, max_uses=5)
        res = auth_api.put("/api/v1/giftcard/activate", {"code": "summer-30 "})
        assert res.status_code == 200, res.json()
        assert res.json()["is_active"] and res.json()["source"] == "gift"
        assert auth_api.put("/api/v1/giftcard/activate", {"code": "SUMMER-30"}).status_code == 400

    def test_single_use_expired_and_unknown(self, auth_api, monthly):
        GiftCard.objects.create(code="ONCE", plan=monthly)
        assert (
            client_for(UserFactory()).put("/api/v1/giftcard/activate", {"code": "ONCE"}).status_code
            == 200
        )
        assert auth_api.put("/api/v1/giftcard/activate", {"code": "ONCE"}).status_code == 400
        GiftCard.objects.create(
            code="OLD", plan=monthly, expires_at=timezone.now() - timedelta(days=1)
        )
        for code in ("OLD", "NOPE"):
            assert auth_api.put("/api/v1/giftcard/activate", {"code": code}).status_code == 404

    def test_periods_stack(self, user, monthly):
        GiftCard.objects.create(code="A", plan=monthly)
        GiftCard.objects.create(code="B", plan=monthly)
        first = services.redeem(user, "A")
        second = services.redeem(user, "B")
        assert second.start_date == first.end_date
        body = client_for(user).get("/api/v1/user/subscription").json()
        # Compare instants: the API answers in Ashgabat time, not UTC.
        assert datetime.fromisoformat(body["end_date"]) == second.end_date


class TestPremiumEffects:
    def grant(self, user, plan, days=30):
        now = timezone.now()
        return Subscription.objects.create(
            user=user, plan=plan, source="admin", start_date=now - timedelta(days=1),
            end_date=now + timedelta(days=days),
        )  # fmt: skip

    def test_badge_and_expiry(self, api, user, monthly):
        assert api.get(f"/api/v1/profiles/{user.pk}").json()["is_premium"] is False
        sub = self.grant(user, monthly)
        assert api.get(f"/api/v1/profiles/{user.pk}").json()["is_premium"] is True
        sub.end_date = timezone.now() - timedelta(minutes=1)
        sub.save()
        assert api.get(f"/api/v1/profiles/{user.pk}").json()["is_premium"] is False

    def test_unlimited_trips(self, settings, monthly):
        settings.FREE_TRIPS_PER_MONTH = 0
        from apps.trips.services import PaymentRequired, check_trip_limit

        driver = UserFactory()
        with pytest.raises(PaymentRequired):
            check_trip_limit(driver)
        self.grant(driver, monthly)
        driver = type(driver).objects.get(pk=driver.pk)
        check_trip_limit(driver)  # no error

    def test_premium_drivers_rank_first_on_the_same_day(self, api, monthly):
        regular = TripFactory()
        premium = TripFactory(date=regular.date, start_time=(regular.start_time.replace(hour=15)))
        self.grant(premium.driver, monthly)
        res = api.get(
            f"/api/v1/trips?from_city={regular.from_city_id}&to_city={regular.to_city_id}"
        ).json()
        results = res["results"] if isinstance(res, dict) else res
        ids = [t["id"] for t in results]
        assert ids.index(premium.id) < ids.index(regular.id)
        badge = {t["id"]: t["driver"]["is_premium"] for t in results}
        assert badge[premium.id] is True and badge[regular.id] is False
