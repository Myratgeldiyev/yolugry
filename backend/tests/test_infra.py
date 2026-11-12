import pytest
from django.contrib.auth import get_user_model

pytestmark = pytest.mark.django_db


def test_openapi_schema(client):
    response = client.get("/api/schema/")
    assert response.status_code == 200
    assert b"Yolugry API" in response.content


def test_swagger_ui(client):
    assert client.get("/api/docs/").status_code == 200


def test_admin_login_page(client):
    assert client.get("/admin/login/").status_code == 200


def test_custom_user_model():
    user = get_user_model().objects.create_user(email="demo@example.com", password="s3cret-pass")
    assert user._meta.label == "accounts.User"
    assert user.check_password("s3cret-pass")


def test_cors_allows_frontend_origin(client):
    response = client.get("/health", HTTP_ORIGIN="http://localhost:3000")
    assert response["access-control-allow-origin"] == "http://localhost:3000"


@pytest.mark.parametrize(
    ("lang", "message"),
    [
        ("en", "Invalid email or password."),
        ("ru", "Неверный email или пароль."),
        ("tk", "E-poçta ýa-da açar söz nädogry."),
    ],
)
def test_api_errors_are_translated(client, lang, message):
    res = client.post(
        "/api/v1/auth/login",
        {"email": "nobody@example.com", "password": "x"},
        HTTP_ACCEPT_LANGUAGE=lang,
    )
    assert res.json()["message"] == message


def test_every_translatable_message_has_ru_and_tk():
    """Fails when a new _("...") string is added without a translation."""
    import re
    from pathlib import Path

    import polib

    root = Path(__file__).resolve().parent.parent
    pattern = re.compile(r'_\(\s*"((?:[^"\\]|\\.)*)"', re.S)
    used = {
        m.replace("\\n", "\n")
        for path in list((root / "apps").rglob("*.py")) + list((root / "config").rglob("*.py"))
        if "migrations" not in path.parts
        for m in pattern.findall(path.read_text(encoding="utf-8"))
    }
    # Model labels and choices are admin-only; the API never returns them.
    admin_only = {
        "email address", "Newcomer", "Intermediate", "Experienced", "Expert", "Ambassador",
        "Profile", "Status", "Permissions", "Dates", "Light background", "Dark background",
        "Terms of use", "About: drivers", "About: passengers",
        "Basic HTML: p, h2–h4, lists, links, bold.", "Phone, email or address",
        "Anyone", "Driver", "Passenger", "Planned", "In progress", "Finished", "Canceled",
        "Pending", "Accepted", "Declined", "Withdrawn by passenger",
        "New booking request", "New passenger", "Request withdrawn", "Passenger left",
        "Booking accepted", "Booking declined", "Trip started", "Trip finished",
        "Trip canceled", "New review",
        "Passport verified", "Passport rejected", "Driver license verified",
        "Driver license rejected", "Premium activated", "Passport", "Driver license",
        "Verified", "Rejected", "Stripe", "Gift card", "Admin", "Paid", "Expired", "Photos",
        "Tell the user why, so they can fix it.", "Approve selected pending documents",
        "%(n)d documents approved.",
    }  # fmt: skip
    for lang in ("ru", "tk"):
        po = polib.pofile(str(root / "locale" / lang / "LC_MESSAGES" / "django.po"))
        translated = {e.msgid for e in po.translated_entries()}
        assert used - admin_only - translated == set(), lang
