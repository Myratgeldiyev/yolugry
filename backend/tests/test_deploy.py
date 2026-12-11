import os
import subprocess
import sys
from pathlib import Path

import pytest
from django.core.management import call_command

from apps.accounts.models import User

BACKEND = Path(__file__).resolve().parent.parent


@pytest.mark.django_db
class TestEnsureSuperuser:
    def test_skips_without_env(self, monkeypatch, capsys):
        monkeypatch.delenv("DJANGO_SUPERUSER_EMAIL", raising=False)
        call_command("ensure_superuser")
        assert not User.objects.exists()
        assert "skipping" in capsys.readouterr().out

    def test_creates_once_and_never_changes(self, monkeypatch, capsys):
        monkeypatch.setenv("DJANGO_SUPERUSER_EMAIL", "Admin@Example.com")
        monkeypatch.setenv("DJANGO_SUPERUSER_PASSWORD", "first-pass-123")
        call_command("ensure_superuser")
        monkeypatch.setenv("DJANGO_SUPERUSER_PASSWORD", "second-pass-456")
        call_command("ensure_superuser")
        admin = User.objects.get()
        assert admin.email == "admin@example.com" and admin.is_superuser
        assert admin.check_password("first-pass-123")
        assert "already exists" in capsys.readouterr().out


def test_prod_settings_pass_deploy_checks():
    env = {
        **os.environ,
        "DJANGO_SETTINGS_MODULE": "config.settings.prod",
        "DJANGO_SECRET_KEY": "x" * 60 + "-prod-check-only-0123456789",
        "DATABASE_URL": "sqlite:///:memory:",
        "RENDER_EXTERNAL_HOSTNAME": "yolugry-api.onrender.com",
    }
    result = subprocess.run(
        [sys.executable, "manage.py", "check", "--deploy", "--fail-level", "WARNING"],
        cwd=BACKEND,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    # Only the two deliberate HSTS opt-outs may remain (shared *.onrender.com domain).
    lines = [line for line in result.stderr.splitlines() if line.startswith("?: (security.")]
    assert {line.split(")")[0] for line in lines} <= {"?: (security.W005", "?: (security.W021"}


def test_blank_optional_env_vars_still_start():
    """Render keeps optional dashboard fields as empty strings."""
    blank = ["EMAIL_URL", "DEFAULT_FROM_EMAIL", "REDIS_URL", "CLOUDINARY_URL", "SENTRY_DSN"]
    env = {
        **os.environ,
        **dict.fromkeys(blank, ""),
        "DJANGO_SETTINGS_MODULE": "config.settings.prod",
        "DJANGO_SECRET_KEY": "x" * 60 + "-prod-check-only-0123456789",
        "DATABASE_URL": "sqlite:///:memory:",
    }
    result = subprocess.run(
        [sys.executable, "manage.py", "check"],
        cwd=BACKEND,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stderr
