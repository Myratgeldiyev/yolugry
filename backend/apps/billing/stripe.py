"""The two Stripe calls we need, over plain HTTPS (no SDK).

Checkout runs in payment mode: each purchase buys one plan period, and the
`checkout.session.completed` webhook activates it. Test mode only needs the
test secret key and the webhook signing secret.
"""

import hashlib
import hmac
import json
import time

import requests
from django.conf import settings

API = "https://api.stripe.com/v1"
SIGNATURE_TOLERANCE = 300  # seconds


class StripeError(Exception):
    pass


def enabled() -> bool:
    return bool(settings.STRIPE_SECRET_KEY)


def create_checkout_session(*, payment, plan, email, success_url, cancel_url, locale) -> dict:
    data = {
        "mode": "payment",
        "success_url": success_url,
        "cancel_url": cancel_url,
        "client_reference_id": str(payment.pk),
        "metadata[payment_id]": str(payment.pk),
        "customer_email": email,
        # Stripe has no Turkmen; it falls back to English.
        "locale": locale if locale in ("en", "ru") else "auto",
        "line_items[0][quantity]": 1,
        "line_items[0][price_data][currency]": "usd",
        "line_items[0][price_data][unit_amount]": payment.amount,
        "line_items[0][price_data][product_data][name]": f"Yolugry Premium — {plan.name}",
    }
    try:
        res = requests.post(
            f"{API}/checkout/sessions",
            data=data,
            auth=(settings.STRIPE_SECRET_KEY, ""),
            timeout=10,
        )
    except requests.RequestException as exc:
        raise StripeError(str(exc)) from exc
    if res.status_code != 200:
        message = res.json().get("error", {}).get("message", res.text[:200])
        raise StripeError(message)
    return res.json()


def parse_webhook(payload: bytes, signature_header: str, now=None) -> dict:
    """Verify the Stripe-Signature header and return the event."""
    secret = settings.STRIPE_WEBHOOK_SECRET
    if not secret:
        raise StripeError("webhook secret is not configured")
    pairs = [item.split("=", 1) for item in (signature_header or "").split(",") if "=" in item]
    timestamp = next((v for k, v in pairs if k == "t"), "")
    signatures = [v for k, v in pairs if k == "v1"]
    if not timestamp.isdigit() or not signatures:
        raise StripeError("malformed signature header")
    if abs((now or time.time()) - int(timestamp)) > SIGNATURE_TOLERANCE:
        raise StripeError("signature timestamp outside tolerance")
    expected = hmac.new(
        secret.encode(), f"{timestamp}.".encode() + payload, hashlib.sha256
    ).hexdigest()
    if not any(hmac.compare_digest(expected, s) for s in signatures):
        raise StripeError("bad signature")
    return json.loads(payload)
