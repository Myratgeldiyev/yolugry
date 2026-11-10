from datetime import date

import factory

from apps.accounts.models import User

PASSWORD = "Str0ng-pass!"


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User
        skip_postgeneration_save = True

    email = factory.Sequence(lambda n: f"user{n}@example.com")
    first_name = "Aman"
    last_name = "Amanov"
    birth_date = date(1995, 5, 17)
    password = factory.PostGenerationMethodCall("set_password", PASSWORD)

    @factory.post_generation
    def _save(obj, create, extracted, **kwargs):
        if create:
            obj.save()


def city(slug):
    from apps.geo.models import City

    return City.objects.get(slug=slug)


class UserCarFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = "cars.UserCar"

    user = factory.SubFactory(UserFactory)
    model = factory.LazyFunction(
        lambda: __import__("apps.cars.models", fromlist=["CarModel"]).CarModel.objects.get(
            brand__name="Toyota", name="Camry"
        )
    )
    year = 2018
    number = factory.Sequence(lambda n: f"AG {1000 + n}")
    seats = 4


class TripFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = "trips.Trip"

    driver = factory.SubFactory(UserFactory)
    # Reuse the driver's active car: only one active car per user is allowed.
    car = factory.LazyAttribute(
        lambda o: o.driver.cars.filter(is_active=True).first() or UserCarFactory(user=o.driver)
    )
    from_city = factory.LazyFunction(lambda: city("ashgabat"))
    to_city = factory.LazyFunction(lambda: city("mary"))
    date = factory.LazyFunction(lambda: date.today() + __import__("datetime").timedelta(days=2))
    start_time = factory.LazyFunction(lambda: __import__("datetime").time(9, 0))
    price = 80
    max_passengers = 3
    instant_booking = False


class BookingFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = "trips.Booking"

    trip = factory.SubFactory(TripFactory)
    passenger = factory.SubFactory(UserFactory)
    person_count = 1
    status = "pending"
    expire_date = factory.LazyFunction(
        lambda: (
            __import__("django.utils.timezone", fromlist=["now"]).now()
            + __import__("datetime").timedelta(hours=24)
        )
    )
