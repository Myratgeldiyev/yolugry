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
