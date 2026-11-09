from unittest import mock

import pytest
from django.db.utils import OperationalError

pytestmark = pytest.mark.django_db


def test_health_ok(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_health_reports_database_down(client):
    with mock.patch("config.views.connection.cursor", side_effect=OperationalError):
        response = client.get("/health")
    assert response.status_code == 503
    assert response.json()["status"] == "error"


def test_health_rejects_post(client):
    assert client.post("/health").status_code == 405
