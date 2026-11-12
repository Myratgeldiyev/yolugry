from unittest import mock

import pytest
from django.core.files.base import ContentFile

from config.storage import CloudinaryMediaStorage


@pytest.fixture
def storage():
    return CloudinaryMediaStorage(folder="test")


def test_save_uploads_with_unique_public_id(storage):
    with mock.patch("config.storage.cloudinary.uploader.upload") as upload:
        upload.side_effect = lambda f, public_id, **kw: {"public_id": public_id, "format": "jpg"}
        name = storage.save("avatars/me.jpg", ContentFile(b"data"))
    public_id = upload.call_args.kwargs["public_id"]
    assert (
        public_id.startswith("test/avatars/me-") and len(public_id) == len("test/avatars/me-") + 8
    )
    assert name == f"{public_id}.jpg"
    assert upload.call_args.kwargs["overwrite"] is False


def test_two_saves_never_collide(storage):
    names = {storage.get_available_name("car-photos/photo.jpg") for _ in range(20)}
    assert len(names) == 20


def test_url_is_https(storage):
    import cloudinary

    previous = cloudinary.config().cloud_name
    cloudinary.config(cloud_name="demo")
    try:
        url = storage.url("test/avatars/me-1a2b3c4d.jpg")
    finally:
        cloudinary.config(cloud_name=previous)
    assert url.startswith("https://res.cloudinary.com/demo/")
    assert url.endswith("test/avatars/me-1a2b3c4d.jpg")


def test_delete(storage):
    with mock.patch("config.storage.cloudinary.uploader.destroy") as destroy:
        storage.delete("test/avatars/me-1.jpg")
    assert destroy.call_args.args == ("test/avatars/me-1",)


def test_exists_and_open(storage):
    assert storage.exists("anything") is False
    with pytest.raises(NotImplementedError):
        storage.open("x.jpg")


def test_default_folder(settings):
    settings.CLOUDINARY_FOLDER = "yolugry-prod"
    assert CloudinaryMediaStorage().folder == "yolugry-prod"


def test_private_delivery_signs_urls_and_uploads_authenticated():
    import cloudinary

    private = CloudinaryMediaStorage(folder="test", delivery_type="authenticated")
    with mock.patch("config.storage.cloudinary.uploader.upload") as upload:
        upload.return_value = {"public_id": "test/documents/1/p-1a2b3c4d", "format": "jpg"}
        private.save("documents/1/p.jpg", ContentFile(b"x"))
    assert upload.call_args.kwargs["type"] == "authenticated"
    previous = (cloudinary.config().cloud_name, cloudinary.config().api_secret)
    cloudinary.config(cloud_name="demo", api_secret="secret")
    try:
        url = private.url("test/documents/1/p-1a2b3c4d.jpg")
    finally:
        cloudinary.config(cloud_name=previous[0], api_secret=previous[1])
    assert "/image/authenticated/s--" in url  # signed
