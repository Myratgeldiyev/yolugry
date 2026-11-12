from .base import *  # noqa: F403
from .base import env

DEBUG = env.bool("DJANGO_DEBUG", default=True)
ALLOWED_HOSTS = env.list("DJANGO_ALLOWED_HOSTS", default=["*"])

# Plain static storage so tests and runserver don't need collectstatic.
STORAGES = {
    "default": {"BACKEND": MEDIA_BACKEND},  # noqa: F405
    "documents": DOCUMENTS_STORAGE,  # noqa: F405
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
}

# Serve static files straight from app folders (no collectstatic needed in dev).
WHITENOISE_USE_FINDERS = True
WHITENOISE_AUTOREFRESH = True
