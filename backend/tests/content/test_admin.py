import pytest

from apps.accounts.models import User

pytestmark = pytest.mark.django_db

PAGES = [
    "accounts/user", "geo/city", "geo/region", "cars/carbrand", "cars/usercar",
    "content/page", "content/link", "content/contact", "content/sitemeta",
    "content/feedback", "content/sitelogo",
]  # fmt: skip


@pytest.fixture
def admin_client(client):
    client.force_login(User.objects.create_superuser("admin@example.com", "pw-123456"))
    return client


@pytest.mark.parametrize("page", PAGES)
def test_admin_changelists_render(admin_client, page):
    assert admin_client.get(f"/admin/{page}/").status_code == 200


@pytest.mark.parametrize("page", ["content/sitemeta", "content/feedback"])
def test_admin_add_disabled(admin_client, page):
    # SiteMeta is a seeded singleton; feedback only comes from users.
    assert admin_client.get(f"/admin/{page}/add/").status_code == 403


def test_admin_user_add_form(admin_client):
    assert admin_client.get("/admin/accounts/user/add/").status_code == 200
