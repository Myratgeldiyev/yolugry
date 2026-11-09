from datetime import date

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile

from apps.cars.models import MAX_PHOTOS, CarBrand, CarModel, CarPhoto, UserCar
from tests.accounts.test_profile import GIF
from tests.factories import UserFactory

pytestmark = pytest.mark.django_db


@pytest.fixture(autouse=True)
def _media(settings, tmp_path):
    settings.MEDIA_ROOT = tmp_path


@pytest.fixture
def camry():
    return CarModel.objects.get(brand__name="Toyota", name="Camry")


@pytest.fixture
def car(auth_api, camry):
    return UserCar.objects.create(user=auth_api.user, model=camry, year=2018, number="AG 1234")


def photo(name="car.gif"):
    return SimpleUploadedFile(name, GIF, content_type="image/gif")


class TestCatalogue:
    def test_brands_seeded_and_searchable(self, api):
        all_brands = api.get("/api/v1/cars/brands").json()
        assert len(all_brands) == CarBrand.objects.count() >= 18
        assert set(all_brands[0]) == {"id", "name", "icon"}
        assert [b["name"] for b in api.get("/api/v1/cars/brands", {"search": "toy"}).json()] == [
            "Toyota"
        ]

    def test_models_filtered_by_brand_and_search(self, api, camry):
        res = api.get("/api/v1/cars/models", {"brand": camry.brand_id, "search": "cam"})
        assert res.json() == [{"id": camry.id, "brand": camry.brand_id, "name": "Camry"}]

    def test_models_rejects_bad_brand(self, api):
        assert api.get("/api/v1/cars/models", {"brand": "abc"}).status_code == 400


class TestUserCar:
    def test_requires_auth(self, api):
        assert api.get("/api/v1/user/car").status_code == 401

    def test_get_without_car(self, auth_api):
        res = auth_api.get("/api/v1/user/car")
        assert res.status_code == 404
        assert res.json()["message"] == "You have not added a car yet."

    def test_create_with_frontend_form(self, auth_api, camry):
        res = auth_api.post(
            "/api/v1/user/car/create",
            {
                "model_id": camry.id,
                "brand_id": camry.brand_id,
                "year": "2019",
                "number": "ag  5678 ",
                "seats": "4",
            },
            format="multipart",
        )
        assert res.status_code == 201, res.json()
        assert res.json() == {
            "id": res.json()["id"],
            "model_id": camry.id,
            "brand_id": camry.brand_id,
            "year": 2019,
            "number": "AG 5678",
            "seats": 4,
        }

    def test_only_one_active_car(self, auth_api, car, camry):
        res = auth_api.post(
            "/api/v1/user/car/create", {"model_id": camry.id, "year": 2020, "number": "X"}
        )
        assert res.status_code == 400
        assert "already have a car" in res.json()["message"]

    @pytest.mark.parametrize(
        ("field", "value"),
        [
            ("year", date.today().year + 2),
            ("year", 1950),
            ("seats", 0),
            ("seats", 9),
            ("model_id", 999999),
        ],
    )
    def test_create_validation(self, auth_api, camry, field, value):
        data = {"model_id": camry.id, "year": 2019, "number": "AG 1", "seats": 4, field: value}
        res = auth_api.post("/api/v1/user/car/create", data, format="json")
        assert res.status_code == 400
        assert field in res.json()["errors"]

    def test_get_returns_nested_shape(self, auth_api, car):
        CarPhoto.objects.create(car=car, image=photo())
        body = auth_api.get("/api/v1/user/car").json()
        assert body["model"]["name"] == "Camry"
        assert body["model"]["brand"]["name"] == "Toyota"
        assert body["number"] == "AG 1234" and body["is_active"] is True
        assert body["photos"][0]["url"].startswith("http://testserver/media/car-photos/")
        assert body["photos"][0]["verified"] is False

    def test_put_ignores_user_field_and_is_partial(self, auth_api, car):
        other = UserFactory()
        res = auth_api.put(
            "/api/v1/user/car", {"seats": "6", "user": str(other.id)}, format="multipart"
        )
        assert res.status_code == 200
        car.refresh_from_db()
        assert car.seats == 6 and car.user == auth_api.user and car.year == 2018

    def test_patch(self, auth_api, car):
        assert (
            auth_api.patch("/api/v1/user/car", {"year": 2021}, format="json").json()["year"] == 2021
        )

    def test_delete_deactivates(self, auth_api, car, camry):
        assert auth_api.delete("/api/v1/user/car").status_code == 204
        car.refresh_from_db()
        assert car.is_active is False
        # a new car can be added afterwards
        res = auth_api.post(
            "/api/v1/user/car/create", {"model_id": camry.id, "year": 2022, "number": "AG 9"}
        )
        assert res.status_code == 201

    def test_cannot_see_other_users_car(self, api, car):
        api.force_authenticate(UserFactory())
        assert api.get("/api/v1/user/car").status_code == 404


class TestPhotos:
    url = "/api/v1/user/car/photos"

    def test_upload_and_list(self, auth_api, car):
        res = auth_api.post(self.url, {"photo": photo()}, format="multipart")
        assert res.status_code == 201, res.json()
        assert res.json()["photo"] == res.json()["url"]
        listed = auth_api.get(self.url).json()
        assert [p["id"] for p in listed] == [res.json()["id"]]

    def test_upload_without_car(self, auth_api):
        assert auth_api.post(self.url, {"photo": photo()}, format="multipart").status_code == 404

    def test_rejects_non_image(self, auth_api, car):
        bad = SimpleUploadedFile("x.gif", b"not an image", content_type="image/gif")
        res = auth_api.post(self.url, {"photo": bad}, format="multipart")
        assert res.status_code == 400
        assert "photo" in res.json()["errors"]

    def test_rejects_large_file(self, auth_api, car, settings):
        settings.MAX_UPLOAD_MB = 0
        res = auth_api.post(self.url, {"photo": photo()}, format="multipart")
        assert res.status_code == 400
        assert "too large" in res.json()["message"]

    def test_photo_limit(self, auth_api, car):
        for _ in range(MAX_PHOTOS):
            CarPhoto.objects.create(car=car, image=photo())
        res = auth_api.post(self.url, {"photo": photo()}, format="multipart")
        assert res.status_code == 400
        assert "at most 5 photos" in res.json()["message"]


def test_str(car):
    assert str(car) == "Toyota Camry AG 1234"
    assert str(CarPhoto(car=car)) == "Photo of Toyota Camry AG 1234"
