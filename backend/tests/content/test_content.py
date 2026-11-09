import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import translation

from apps.content.models import Contact, Feedback, Link, Page, SiteLogo, SiteMeta
from tests.accounts.test_profile import GIF

pytestmark = pytest.mark.django_db


class TestLogo:
    url = "/api/v1/settings/logo"

    @pytest.mark.parametrize(
        ("theme", "expected"),
        [("light", "/yollogo-mono.svg"), ("dark", "/yollogo.svg"), ("weird", "/yollogo-mono.svg")],
    )
    def test_defaults_to_frontend_assets(self, api, theme, expected):
        assert api.get(self.url, {"type": "web", "theme": theme}).json() == {"logo": expected}

    def test_uploaded_logo_wins(self, api, settings, tmp_path):
        settings.MEDIA_ROOT = tmp_path
        SiteLogo.objects.create(
            theme="dark", image=SimpleUploadedFile("l.gif", GIF, content_type="image/gif")
        )
        logo = api.get(self.url, {"type": "web", "theme": "dark"}).json()["logo"]
        assert logo.startswith("http://testserver/media/logos/")
        assert str(SiteLogo.objects.get()) == "web / dark"


class TestPages:
    @pytest.mark.parametrize("kind", ["terms", "about-drivers", "about-passengers"])
    def test_seeded_and_translated(self, api, kind):
        en = api.get(f"/api/v1/settings/{kind}").json()
        ru = api.get(f"/api/v1/settings/{kind}", HTTP_ACCEPT_LANGUAGE="ru").json()
        assert set(en) == {"id", "description"}
        assert en["description"].startswith("<h2>") and en["description"] != ru["description"]

    def test_missing_page_is_404(self, api):
        Page.objects.filter(kind="terms").delete()
        assert api.get("/api/v1/settings/terms").status_code == 404

    def test_html_is_sanitised_on_save(self):
        page = Page.objects.get(kind="terms")
        page.description_en = (
            '<p onclick="steal()">Hi</p><script>alert(1)</script>'
            '<a href="javascript:alert(1)">x</a><a href="https://ok.example">ok</a>'
        )
        page.save()
        page.refresh_from_db()
        html = page.description_en
        assert "script" not in html and "onclick" not in html and "javascript:" not in html
        assert '<a href="https://ok.example" rel="noopener noreferrer nofollow">ok</a>' in html
        assert str(page) == "Terms of use"


class TestLinks:
    def test_list_and_click(self, api):
        link = Link.objects.create(name="App Store", link="https://apps.apple.com/x")
        Link.objects.create(name="Hidden", link="https://x.example", is_active=False)
        assert [x["name"] for x in api.get("/api/v1/settings/links").json()] == ["App Store"]
        res = api.get(f"/api/v1/settings/link/{link.id}/click")
        assert res.status_code == 200 and res.json()["clicks"] == 1
        api.get(f"/api/v1/settings/link/{link.id}/click")
        link.refresh_from_db()
        assert link.clicks == 2 and str(link) == "App Store"

    def test_click_unknown_or_inactive(self, api):
        hidden = Link.objects.create(name="Hidden", link="https://x.example", is_active=False)
        assert api.get("/api/v1/settings/link/999/click").status_code == 404
        assert api.get(f"/api/v1/settings/link/{hidden.id}/click").status_code == 404


def test_contacts_translated(api):
    en = api.get("/api/v1/settings/contacts").json()
    tk = api.get("/api/v1/settings/contacts", HTTP_ACCEPT_LANGUAGE="tk").json()
    assert set(en[0]) == {"id", "name", "description", "icon"}
    assert (en[0]["name"], tk[0]["name"]) == ("Email", "E-poçta")
    with translation.override("en"):
        assert str(Contact.objects.first()) == "Email"


def test_meta_singleton(api):
    body = api.get("/api/v1/settings/meta", HTTP_ACCEPT_LANGUAGE="ru").json()
    assert set(body) == {"title", "description", "keywords"}
    assert body["title"].startswith("Yolugry — попутчики")
    SiteMeta(title="Other", description="d").save()  # always overwrites pk=1
    assert SiteMeta.objects.count() == 1 and str(SiteMeta.objects.get()) == "Other"


def test_meta_missing(api):
    SiteMeta.objects.all().delete()
    assert api.get("/api/v1/settings/meta").status_code == 404


class TestFeedback:
    url = "/api/v1/feedback"

    def test_anonymous_form_post(self, api):
        res = api.post(self.url, {"phone": "+99361234567", "text": "Please add Awaza trips"})
        assert res.status_code == 201
        fb = Feedback.objects.get()
        assert fb.user is None and fb.phone == "+99361234567"
        assert str(fb) == "Please add Awaza trips"

    def test_logged_in_user_attached(self, auth_api):
        auth_api.post(self.url, {"text": "Great app, thanks!"})
        assert Feedback.objects.get().user == auth_api.user

    def test_too_short(self, api):
        res = api.post(self.url, {"text": "  hi "})
        assert res.status_code == 400
        assert "text" in res.json()["errors"]
