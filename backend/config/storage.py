"""Media storage on Cloudinary (Render's disk is wiped on every deploy).

Enabled when CLOUDINARY_URL is set; the SDK reads that variable itself.
Stored names look like ``yolugry/avatars/me-3f9c1a.jpg`` (public_id + format).

Identity documents use ``delivery_type="authenticated"``: Cloudinary refuses
unsigned URLs for them, and only staff are handed signed ones.
"""

import posixpath
import uuid

import cloudinary.uploader
import cloudinary.utils
from django.conf import settings
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible


@deconstructible
class CloudinaryMediaStorage(Storage):
    def __init__(self, folder=None, delivery_type="upload"):
        self.folder = folder or getattr(settings, "CLOUDINARY_FOLDER", "yolugry")
        self.delivery_type = delivery_type

    @staticmethod
    def _split(name):
        public_id, ext = posixpath.splitext(name)
        return public_id, ext.lstrip(".")

    def get_available_name(self, name, max_length=None):
        # Random suffix so two users' "photo.jpg" never overwrite each other.
        base, ext = posixpath.splitext(name)
        return f"{self.folder}/{base}-{uuid.uuid4().hex[:8]}{ext}"

    def _save(self, name, content):
        public_id, _ = self._split(name)
        content.seek(0)
        result = cloudinary.uploader.upload(
            content,
            public_id=public_id,
            resource_type="image",
            type=self.delivery_type,
            overwrite=False,
        )
        return f"{result['public_id']}.{result['format']}"

    def url(self, name):
        public_id, ext = self._split(name)
        private = self.delivery_type != "upload"
        return cloudinary.utils.cloudinary_url(
            public_id,
            format=ext or None,
            secure=True,
            type=self.delivery_type,
            sign_url=private,
        )[0]

    def delete(self, name):
        public_id, _ = self._split(name)
        cloudinary.uploader.destroy(
            public_id, resource_type="image", type=self.delivery_type, invalidate=True
        )

    def exists(self, name):
        return False  # names are made unique in get_available_name

    def _open(self, name, mode="rb"):
        raise NotImplementedError("Cloudinary files are served by URL, not opened locally.")
