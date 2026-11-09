import pytest
from django.core.management import call_command

from apps.geo.models import City, Region

pytestmark = pytest.mark.django_db
URL = "/api/v1/cities"


def test_seeded_by_migration():
    assert Region.objects.count() == 7
    assert City.objects.filter(slug="ashgabat").exists()


def test_plain_array_in_frontend_shape(api):
    res = api.get(URL)
    assert res.status_code == 200
    body = res.json()
    assert isinstance(body, list) and len(body) == City.objects.count()
    first = body[0]
    assert set(first) == {"id", "name", "region"}
    assert set(first["region"]) == {"id", "name"}
    assert first["name"] == "Ashgabat"  # order puts the capital first


@pytest.mark.parametrize(
    ("lang", "city", "region"),
    [
        ("en", "Mary", "Mary Province"),
        ("tk", "Mary", "Mary welaýaty"),
        ("ru", "Мары", "Марыйский велаят"),
    ],
)
def test_names_follow_accept_language(api, lang, city, region):
    res = api.get(URL, {"search": "mary"}, HTTP_ACCEPT_LANGUAGE=lang)
    match = next(c for c in res.json() if c["region"]["name"] == region)
    assert match["name"] == city


@pytest.mark.parametrize("term", ["türkmenbaşy", "Туркменбаши", "turkmenbashy", "TURKMENBASHY"])
def test_search_any_language(api, term):
    names = [c["name"] for c in api.get(URL, {"search": term}).json()]
    assert names == ["Turkmenbashy"]


def test_search_by_region_name(api):
    body = api.get(URL, {"search": "Lebap"}).json()
    assert body and all(c["region"]["name"] == "Lebap Province" for c in body)


def test_inactive_cities_hidden(api):
    City.objects.filter(slug="awaza").update(is_active=False)
    assert "Awaza" not in [c["name"] for c in api.get(URL).json()]


def test_unknown_language_falls_back_to_english(api):
    body = api.get(URL, {"search": "dashoguz"}, HTTP_ACCEPT_LANGUAGE="de").json()
    assert body[0]["name"] == "Dashoguz"


def test_seed_command_is_idempotent(capsys):
    City.objects.filter(slug="mary").update(name_ru="old")
    call_command("seed_geo")
    call_command("seed_geo")
    assert City.objects.count() == 46
    assert City.objects.get(slug="mary").name_ru == "Мары"
    assert "7 regions, 46 cities" in capsys.readouterr().out


def test_str():
    city = City.objects.select_related("region").get(slug="mary")
    assert str(city) == "Mary" and str(city.region) == "Mary Province"
