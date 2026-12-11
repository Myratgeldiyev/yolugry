"""Demo data so visitors can try Yolugry without signing up.

All demo accounts use the @demo.yolugry.local domain and have no usable
password; they are reached only through POST auth/demo. `reset_demo()` wipes
everything owned by demo accounts (their trips, bookings, cars) and rebuilds it.
"""

import random
from datetime import date, time, timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import Document, User
from apps.billing.models import GiftCard, Plan, Subscription
from apps.cars.models import CarModel, UserCar
from apps.chat.models import Conversation, Message
from apps.geo.models import City
from apps.notifications.models import Notification
from apps.reviews.models import Review
from apps.trips.models import Booking, Trip

DEMO_DOMAIN = settings.DEMO_EMAIL_DOMAIN
# Shared code so visitors can try Premium without a card (see the Premium page).
DEMO_GIFT_CODE = "YOLUGRY-DEMO"
DRIVER_EMAIL = f"driver@{DEMO_DOMAIN}"
PASSENGER_EMAIL = f"passenger@{DEMO_DOMAIN}"

# (email local part, first, last, phone, about, car brand, model)
DRIVERS = [
    ("driver", "Merdan", "Amanov", "+99365100001", "Ashgabat ⇄ Mary every week.", "Toyota", "Camry"),
    ("aylar", "Aylar", "Berdiyeva", "+99365100002", "Calm driver, no smoking.", "Hyundai", "Sonata"),
    ("dovlet", "Döwlet", "Orazow", "+99365100003", "Trips to the Caspian coast.", "Toyota", "Land Cruiser Prado"),
    ("serdar", "Serdar", "Annayev", "+99365100004", "Lebap ⇄ Ashgabat, early starts.", "Kia", "K5"),
    ("maya", "Maýa", "Gurbanowa", "+99365100005", "Music, AC and a big trunk.", "Chevrolet", "Malibu"),
    ("batyr", "Batyr", "Hojayev", "+99365100006", "Daşoguz route, 10 years driving.", "Lexus", "ES"),
]  # fmt: skip
PASSENGERS = [
    ("passenger", "Jeren", "Saparova", "+99365200001"),
    ("arslan", "Arslan", "Muhammedov", "+99365200002"),
    ("lale", "Läle", "Ataýewa", "+99365200003"),
    ("kerim", "Kerim", "Nazarov", "+99365200004"),
]
REVIEW_TEXTS = [
    "On time and careful on the road.",
    "Comfortable car, friendly driver.",
    "Good music and a smooth ride.",
    "Waited for me at the station. Thank you!",
    "",
]
# (from, to, typical price in TMT)
ROUTES = [
    ("ashgabat", "mary", 90),
    ("mary", "ashgabat", 90),
    ("ashgabat", "turkmenabat", 140),
    ("turkmenabat", "ashgabat", 140),
    ("ashgabat", "dashoguz", 150),
    ("ashgabat", "balkanabat", 110),
    ("ashgabat", "turkmenbashy", 160),
    ("ashgabat", "awaza", 170),
    ("mary", "turkmenabat", 70),
    ("ashgabat", "tejen", 45),
]
START_TIMES = [time(6, 30), time(8, 0), time(9, 30), time(12, 0), time(15, 0), time(18, 30)]
# Upcoming trips cover two weeks, so the API rebuilds the demo once a day itself
# instead of relying only on the nightly GitHub Actions reset.
STALE_AFTER = timedelta(days=1)


def is_demo_user(user) -> bool:
    return user.email.endswith(f"@{DEMO_DOMAIN}")


def _user(local, first, last, phone, about="", birth=date(1992, 4, 12)):
    user = User.objects.create_user(
        email=f"{local}@{DEMO_DOMAIN}",
        first_name=first,
        last_name=last,
        phone=phone,
        about=about,
        birth_date=birth,
    )
    return user


def _car(user, brand, model, rng):
    return UserCar.objects.create(
        user=user,
        model=CarModel.objects.get(brand__name=brand, name=model),
        year=rng.randint(2014, 2023),
        number=f"AG {rng.randint(1000, 9999)} {rng.choice('ABCDEHKMOPTX')}{rng.choice('ABCDEHKMOPTX')}",
        seats=7 if "Land Cruiser" in model else 4,
    )


def _premium_and_documents(drivers, passengers) -> None:
    """Badges for the demo world; the demo driver stays free to try the gift code."""
    monthly = Plan.objects.get(slug="monthly")
    now = timezone.now()
    for driver in drivers[1::2]:  # every other driver, not the demo driver
        Subscription.objects.create(
            user=driver,
            plan=monthly,
            source=Subscription.Source.ADMIN,
            start_date=now - timedelta(days=3),
            end_date=now + timedelta(days=27),
        )
    # Seeded documents have no photos; they only carry the verified status.
    for user in [*drivers, *passengers[1:]]:
        Document.objects.create(
            user=user, kind=Document.Kind.PASSPORT, status=Document.Status.VERIFIED, reviewed_at=now
        )
    for driver in drivers[:4]:
        Document.objects.create(
            user=driver,
            kind=Document.Kind.DRIVER_LICENSE,
            status=Document.Status.VERIFIED,
            reviewed_at=now,
        )
    GiftCard.objects.update_or_create(
        code=DEMO_GIFT_CODE, defaults={"plan": monthly, "max_uses": 1_000_000, "expires_at": None}
    )


@transaction.atomic
def reset_demo(seed: int = 42) -> dict:
    """Delete all demo-owned data and rebuild it. Returns counts."""
    demo_users = User.objects.filter(email__endswith=f"@{DEMO_DOMAIN}")
    # Trips first: a car is protected while trips reference it.
    Trip.objects.filter(driver__in=demo_users).delete()
    demo_users.delete()  # cascades to cars and the remaining bookings
    rng = random.Random(seed)
    cities = {c.slug: c for c in City.objects.all()}
    today = timezone.localdate()

    drivers = []
    for local, first, last, phone, about, brand, model in DRIVERS:
        user = _user(local, first, last, phone, about, date(1985 + rng.randint(0, 12), 3, 9))
        drivers.append((user, _car(user, brand, model, rng)))
    passengers = [_user(*p) for p in PASSENGERS]
    _premium_and_documents([d for d, _ in drivers], passengers)

    trips = []
    # Upcoming trips for the next two weeks.
    for day in range(0, 14):
        for route_from, route_to, price in rng.sample(ROUTES, k=4):
            driver, car = rng.choice(drivers)
            start = rng.choice(START_TIMES)
            if day == 0 and start <= timezone.localtime().time():
                continue
            trips.append(
                Trip.objects.create(
                    driver=driver,
                    car=car,
                    from_city=cities[route_from],
                    to_city=cities[route_to],
                    date=today + timedelta(days=day),
                    start_time=start,
                    price=price + rng.choice([-10, 0, 0, 10, 20]),
                    max_passengers=min(car.seats, rng.choice([3, 3, 4])),
                    instant_booking=rng.random() < 0.4,
                )
            )

    # Some seats are already taken; some requests wait for the driver.
    for trip in rng.sample(trips, k=min(18, len(trips))):
        rider = rng.choice(passengers)
        accepted = rng.random() < 0.7
        Booking.objects.create(
            trip=trip,
            passenger=rider,
            person_count=1,
            status=Booking.Status.ACCEPTED if accepted else Booking.Status.PENDING,
            expire_date=Booking.default_expiry(48),
        )

    # Finished trips, so profiles and "popular routes" are not empty.
    for days_ago in range(3, 40, 3):
        # The two most recent belong to the demo driver, so its profile has reviews.
        driver, car = drivers[0] if days_ago <= 6 else rng.choice(drivers)
        route_from, route_to, price = rng.choice(ROUTES)
        trip = Trip.objects.create(
            driver=driver,
            car=car,
            from_city=cities[route_from],
            to_city=cities[route_to],
            date=today - timedelta(days=days_ago),
            start_time=rng.choice(START_TIMES),
            price=price,
            max_passengers=min(car.seats, 3),
            status=Trip.Status.FINISHED,
        )
        riders = [passengers[0], rng.choice(passengers[1:])] if days_ago == 3 else None
        for rider in riders or rng.sample(passengers, k=2):
            Booking.objects.create(
                trip=trip,
                passenger=rider,
                status=Booking.Status.ACCEPTED,
                expire_date=timezone.now(),
            )
            # The demo passenger's latest trip is left unreviewed to try the form.
            if rng.random() < 0.8 and not (days_ago == 3 and rider == passengers[0]):
                Review.objects.create(
                    trip=trip,
                    author=rider,
                    target=driver,
                    rating=rng.choice([4, 5, 5, 5]),
                    text=rng.choice(REVIEW_TEXTS),
                )
            if rng.random() < 0.5:
                Review.objects.create(
                    trip=trip, author=driver, target=rider, rating=5, text="Polite passenger."
                )
        if days_ago == 3:
            Notification.objects.create(
                user=passengers[0], type=Notification.Type.TRIP_FINISHED, actor=driver, trip=trip
            )

    # The demo driver always has a trip with a pending request to answer.
    main_driver, main_car = drivers[0]
    showcase = Trip.objects.create(
        driver=main_driver,
        car=main_car,
        from_city=cities["ashgabat"],
        to_city=cities["mary"],
        date=today + timedelta(days=1),
        start_time=time(9, 0),
        price=90,
        max_passengers=3,
    )
    request = Booking.objects.create(
        trip=showcase,
        passenger=passengers[1],
        person_count=1,
        message="Salam! I have one small bag.",
        expire_date=Booking.default_expiry(48),
    )
    Notification.objects.create(
        user=main_driver,
        type=Notification.Type.BOOK_REQUEST,
        actor=passengers[1],
        trip=showcase,
        booking=request,
    )

    # The demo passenger rides with the demo driver tomorrow and they have
    # already chatted; the driver's last message is unread.
    Booking.objects.create(
        trip=showcase,
        passenger=passengers[0],
        status=Booking.Status.ACCEPTED,
        expire_date=timezone.now(),
    )
    chat = Conversation.objects.create(trip=showcase, driver=main_driver, passenger=passengers[0])
    lines = [
        (passengers[0], "Salam! Can you pick me up near the Altyn Asyr market?"),
        (main_driver, "Salam, Jeren! Yes, I will be there at 8:50."),
        (passengers[0], "Great, thank you!"),
        (main_driver, "I have a white Camry. See you tomorrow."),
    ]
    messages = [Message.objects.create(conversation=chat, sender=u, text=t) for u, t in lines]
    chat.driver_read_id = messages[-1].id
    chat.passenger_read_id = messages[-2].id
    chat.save()

    return {
        "users": User.objects.filter(email__endswith=f"@{DEMO_DOMAIN}").count(),
        "trips": Trip.objects.filter(driver__email__endswith=f"@{DEMO_DOMAIN}").count(),
        "bookings": Booking.objects.filter(trip__driver__email__endswith=f"@{DEMO_DOMAIN}").count(),
    }


def _seeded_at():
    """When the demo data was built (the demo driver is recreated on every reset)."""
    return User.objects.filter(email=DRIVER_EMAIL).values_list("date_joined", flat=True).first()


def _is_stale(seeded_at) -> bool:
    return timezone.now() - seeded_at > STALE_AFTER


def ensure_demo() -> None:
    """Seed demo data on first use, and rebuild it once it is a day old."""
    seeded_at = _seeded_at()
    if seeded_at is None or _is_stale(seeded_at):
        reset_demo()


def refresh_demo_if_stale() -> None:
    """Rebuild demo data once it is a day old; never seeds from scratch."""
    seeded_at = _seeded_at()
    if seeded_at is not None and _is_stale(seeded_at):
        reset_demo()
