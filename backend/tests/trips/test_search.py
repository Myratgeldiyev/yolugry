from datetime import date, time, timedelta

import pytest

from apps.trips.models import SearchHistory
from tests.factories import BookingFactory, TripFactory, city

pytestmark = pytest.mark.django_db
URL = "/api/v1/trips"
IN_2_DAYS = date.today() + timedelta(days=2)


def ids(res):
    return [t["id"] for t in res.json()["results"]]


class TestSearch:
    def test_frontend_query_with_empty_values(self, api):
        trip = TripFactory()
        res = api.get(
            URL + "?ordering=&page=1&page_size=10&from_city=&to_city=&date=&person_count="
            "&start_time_from=&start_time_to="
        )
        assert res.status_code == 200
        body = res.json()
        assert set(body) == {"count", "next", "previous", "results"}
        assert ids(res) == [trip.id]
        item = body["results"][0]
        assert {"driver", "car", "free_seats", "is_client", "is_driver"} <= set(item)
        assert item["car"]["brand"] == "Toyota" and item["car"]["thumbnail"] is None
        assert "email" not in item["driver"]

    def test_filters(self, api):
        match = TripFactory(start_time=time(10, 0))
        TripFactory(to_city=city("dashoguz"))
        TripFactory(date=IN_2_DAYS + timedelta(days=1))
        TripFactory(start_time=time(18, 0))
        full = TripFactory(max_passengers=1)
        BookingFactory(trip=full, status="accepted")
        TripFactory(status="canceled")
        TripFactory(date=date.today() - timedelta(days=1))
        res = api.get(
            URL,
            {
                "from_city": city("ashgabat").id,
                "to_city": city("mary").id,
                "date": IN_2_DAYS.isoformat(),
                "person_count": 1,
                "start_time_from": "09:00",
                "start_time_to": "12:00' ",  # frontend appends a stray quote
            },
        )
        assert ids(res) == [match.id]

    def test_person_count_uses_free_seats(self, api):
        trip = TripFactory(max_passengers=3)
        BookingFactory(trip=trip, person_count=2, status="accepted")
        assert ids(api.get(URL, {"person_count": 2})) == []
        assert ids(api.get(URL, {"person_count": 1})) == [trip.id]

    def test_ordering_and_pagination(self, api):
        cheap = TripFactory(price=50, start_time=time(15, 0))
        early = TripFactory(price=100, start_time=time(7, 0))
        assert ids(api.get(URL, {"ordering": "price"})) == [cheap.id, early.id]
        assert ids(api.get(URL, {"ordering": "-price"})) == [early.id, cheap.id]
        assert ids(api.get(URL, {"ordering": "start_time"})) == [early.id, cheap.id]
        page = api.get(URL, {"ordering": "price", "page_size": 1, "page": 2}).json()
        assert page["count"] == 2 and [t["id"] for t in page["results"]] == [early.id]

    def test_logged_in_search_is_remembered(self, auth_api):
        params = {"from_city": city("ashgabat").id, "to_city": city("mary").id, "person_count": 2}
        auth_api.get(URL, params)
        auth_api.get(URL, params)  # same route again: no duplicate
        auth_api.get(URL, {**params, "page": 2})  # later pages are not searches
        auth_api.get(URL, {"from_city": 99999, "to_city": city("mary").id})  # bad city
        history = auth_api.get(f"{URL}/search-history").json()
        assert len(history) == 1 and history[0]["person_count"] == 2
        assert history[0]["from_city"]["name"] == "Ashgabat"

    def test_history_keeps_last_ten(self, auth_api):
        slugs = ["mary", "dashoguz", "turkmenabat", "balkanabat", "turkmenbashy", "tejen",
                 "kerki", "bayramaly", "serdar", "awaza", "anew", "kaka"]  # fmt: skip
        for slug in slugs:
            auth_api.get(URL, {"from_city": city("ashgabat").id, "to_city": city(slug).id})
        assert SearchHistory.objects.count() == 10
        assert auth_api.get(f"{URL}/search-history").json()[0]["to_city"]["name"] == "Kaka"

    def test_history_requires_login(self, api):
        assert api.get(f"{URL}/search-history").status_code == 401

    def test_status_uses_frontend_vocabulary(self, api):
        trip = TripFactory(max_passengers=1)
        assert api.get(f"{URL}/{trip.id}").json()["status"] == "active"
        BookingFactory(trip=trip, status="accepted")
        assert api.get(f"{URL}/{trip.id}").json()["status"] == "full"
        for internal, public in [("in_progress", "continue"), ("finished", "completed"),
                                 ("canceled", "cancelled")]:  # fmt: skip
            trip.status = internal
            trip.save()
            assert api.get(f"{URL}/{trip.id}").json()["status"] == public

    def test_detail_is_public(self, api):
        trip = TripFactory()
        body = api.get(f"{URL}/{trip.id}").json()
        assert body["book_requests"] == [] and body["is_driver"] is False
        assert body["car"]["number"] == trip.car.number


class TestHelpers:
    def test_availability(self, api):
        TripFactory(date=IN_2_DAYS)
        res = api.get(
            f"{URL}/availability",
            {
                "from_city": city("ashgabat").id,
                "to_city": city("mary").id,
                "start_date": date.today().isoformat(),
                "end_date": (date.today() + timedelta(days=3)).isoformat(),
                "person_count": 1,
                "start_time_to": "23:59' ",
            },
        )
        days = res.json()
        assert len(days) == 4
        assert [d["exists"] for d in days] == [False, False, True, False]

    def test_availability_caps_range(self, api):
        res = api.get(f"{URL}/availability", {"start_date": "2000-01-01", "end_date": "2100-01-01"})
        assert len(res.json()) == 62 and res.json()[0]["date"] == date.today().isoformat()

    def test_average_price(self, api):
        TripFactory(price=60)
        TripFactory(price=100)
        TripFactory(price=1000, status="canceled")
        a, m = city("ashgabat").id, city("mary").id
        assert api.get(f"{URL}/saving/{a}/{m}/").json() == {"average_value": "80.00"}
        assert api.get(f"{URL}/saving/{m}/{a}/").json() == {"average_value": None}
        assert api.get(f"{URL}/saving/undefined/undefined/").json() == {"average_value": None}

    def test_popular_routes(self, api):
        for _ in range(3):
            TripFactory()
        TripFactory(to_city=city("dashoguz"))
        routes = api.get("/api/v1/popular-routes").json()
        assert routes[0]["trip_count"] == 3
        assert routes[0]["to_city"]["name"] == "Mary" and len(routes) == 2

    def test_cancel_reasons(self, api):
        everyone = api.get("/api/v1/cancel-reasons").json()
        drivers = api.get("/api/v1/cancel-reasons", {"role": "driver"}).json()
        riders = api.get("/api/v1/cancel-reasons", {"role": "passenger"}).json()
        assert (len(everyone), len(drivers), len(riders)) == (6, 5, 4)
        ru = api.get("/api/v1/cancel-reasons", HTTP_ACCEPT_LANGUAGE="ru").json()
        assert ru[0] == {"id": everyone[0]["id"], "description": "Мои планы изменились"}
