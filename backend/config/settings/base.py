"""Settings shared by every environment. Values come from env vars (see .env.example)."""

from datetime import timedelta
from pathlib import Path

import environ

from config.monitoring import init_sentry

BASE_DIR = Path(__file__).resolve().parent.parent.parent

env = environ.Env()
environ.Env.read_env(BASE_DIR / ".env", overwrite=False)

SECRET_KEY = env("DJANGO_SECRET_KEY", default="insecure-dev-only-key-do-not-use-in-production")
DEBUG = env.bool("DJANGO_DEBUG", default=False)
ALLOWED_HOSTS = env.list("DJANGO_ALLOWED_HOSTS", default=["localhost", "127.0.0.1"])

# Our apps live in apps/<name>; each is added here as it gets models.
LOCAL_APPS = [
    "apps.accounts",
    "apps.geo",
    "apps.cars",
    "apps.trips",
    "apps.reviews",
    "apps.notifications",
    "apps.chat",
    "apps.billing",
    "apps.content",
    "apps.demo",
]

INSTALLED_APPS = [
    "modeltranslation",  # must come before admin
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "drf_spectacular",
    "corsheaders",
    "channels",
    *LOCAL_APPS,
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.locale.LocaleMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "apps.demo.middleware.DemoRefreshMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

# Postgres via DATABASE_URL; SQLite fallback so tests run without Docker.
DATABASES = {"default": env.db("DATABASE_URL", default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}")}
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
AUTH_USER_MODEL = "accounts.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# i18n — the frontend's locales; default en.
LANGUAGE_CODE = "en"
LANGUAGES = [("en", "English"), ("tk", "Türkmen"), ("ru", "Русский")]
TIME_ZONE = "Asia/Ashgabat"
USE_I18N = True
LOCALE_PATHS = [BASE_DIR / "locale"]
# django-modeltranslation: name_en / name_tk / name_ru; empty values fall back to English.
MODELTRANSLATION_DEFAULT_LANGUAGE = "en"
MODELTRANSLATION_FALLBACK_LANGUAGES = ("en", "tk", "ru")
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"
# Media on Cloudinary when CLOUDINARY_URL is set, local disk otherwise.
CLOUDINARY_URL = env("CLOUDINARY_URL", default="")
CLOUDINARY_FOLDER = env("CLOUDINARY_FOLDER", default="yolugry")
MEDIA_BACKEND = (
    "config.storage.CloudinaryMediaStorage"
    if CLOUDINARY_URL
    else "django.core.files.storage.FileSystemStorage"
)
# Identity documents: never under MEDIA_URL. Staff open them through the
# admin (apps/accounts/admin.py); Cloudinary serves them signed only.
PRIVATE_MEDIA_ROOT = BASE_DIR / "private_media"
DOCUMENTS_STORAGE = (
    {
        "BACKEND": "config.storage.CloudinaryMediaStorage",
        "OPTIONS": {"delivery_type": "authenticated"},
    }
    if CLOUDINARY_URL
    else {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
        "OPTIONS": {"location": PRIVATE_MEDIA_ROOT, "base_url": None},
    }
)
STORAGES = {
    "default": {"BACKEND": MEDIA_BACKEND},
    "documents": DOCUMENTS_STORAGE,
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}
# Uploads larger than this are rejected (photos, avatars, documents).
MAX_UPLOAD_MB = env.int("MAX_UPLOAD_MB", default=5)
DATA_UPLOAD_MAX_MEMORY_SIZE = (MAX_UPLOAD_MB + 1) * 1024 * 1024

# CORS — the Next.js origin(s).
CORS_ALLOWED_ORIGINS = env.list("CORS_ALLOWED_ORIGINS", default=["http://localhost:3000"])
CSRF_TRUSTED_ORIGINS = env.list("CSRF_TRUSTED_ORIGINS", default=["http://localhost:3000"])

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticatedOrReadOnly"],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "EXCEPTION_HANDLER": "config.exceptions.api_exception_handler",
    "DEFAULT_THROTTLE_CLASSES": ["rest_framework.throttling.ScopedRateThrottle"],
    "DEFAULT_THROTTLE_RATES": {
        "auth": env("AUTH_THROTTLE_RATE", default="20/min"),
        "feedback": env("FEEDBACK_THROTTLE_RATE", default="10/hour"),
        "documents": env("DOCUMENTS_THROTTLE_RATE", default="10/hour"),
        "giftcard": env("GIFTCARD_THROTTLE_RATE", default="10/hour"),
    },
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=env.int("JWT_ACCESS_MINUTES", default=30)),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=env.int("JWT_REFRESH_DAYS", default=30)),
    # The frontend stores the refresh token returned by token/refresh.
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": True,
}

# OAuth client ID from Google Cloud Console; empty disables auth/google.
GOOGLE_CLIENT_ID = env("GOOGLE_CLIENT_ID", default="")

# Free-plan drivers may publish this many trips per calendar month.
FREE_TRIPS_PER_MONTH = env.int("FREE_TRIPS_PER_MONTH", default=5)

# Demo accounts (auth/demo) and the token for POST demo/reset.
DEMO_MODE = env.bool("DEMO_MODE", default=True)
DEMO_RESET_TOKEN = env("DEMO_RESET_TOKEN", default="")
DEMO_EMAIL_DOMAIN = "demo.yolugry.local"

# Where emailed links (password reset) point to.
FRONTEND_URL = env("FRONTEND_URL", default="http://localhost:3000").rstrip("/")

# Console email in dev; set EMAIL_URL (e.g. smtp+tls://user:pass@smtp.host:587) in prod.
# A blank value (Render keeps empty dashboard fields) also means console.
vars().update(env.email_url_config(env("EMAIL_URL", default="") or "consolemail://"))
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL", default="Yolugry <no-reply@yolugry.local>")

SPECTACULAR_SETTINGS = {
    "TITLE": "Yolugry API",
    "DESCRIPTION": "Ride-sharing API for Turkmenistan. Contract: docs/API.md.",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
}

# Stripe test mode for Premium. Without the secret key, card payments are
# off and the Premium page offers gift cards only.
STRIPE_SECRET_KEY = env("STRIPE_SECRET_KEY", default="")
STRIPE_WEBHOOK_SECRET = env("STRIPE_WEBHOOK_SECRET", default="")

# Firebase service-account JSON (one line) for FCM push; empty turns push off.
FCM_CREDENTIALS = env("FCM_CREDENTIALS", default="")

# Sentry error monitoring (config/monitoring.py); empty DSN turns it off.
init_sentry(
    env("SENTRY_DSN", default=""),
    env("SENTRY_ENVIRONMENT", default="production"),
    env.float("SENTRY_TRACES_SAMPLE_RATE", default=0.0),
)

# Redis channel layer when REDIS_URL is set, in-memory otherwise (dev/tests).
REDIS_URL = env("REDIS_URL", default="")
CHANNEL_LAYERS = {
    "default": (
        {"BACKEND": "channels_redis.core.RedisChannelLayer", "CONFIG": {"hosts": [REDIS_URL]}}
        if REDIS_URL
        else {"BACKEND": "channels.layers.InMemoryChannelLayer"}
    )
}

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": env("LOG_LEVEL", default="INFO")},
}
