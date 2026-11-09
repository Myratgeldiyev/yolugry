# Sprint 2 — Trips & booking

**Goal:** a driver publishes a trip, a passenger finds it and books a seat, the driver accepts, and both see it in "My trips". Visitors can try everything with one-click demo accounts.

## Issues

1. **Trips + driver-trips CRUD + status** — `Trip` (route, date, time, price, seats, instant booking, status). `driver-trips` create/list/detail/update/cancel, `driver-trips/{id}/status` (planned → in_progress → finished, or canceled), history.
2. **Search** — `GET trips` with city/date/seats/time filters, `ordering` (price, start time), page-number pagination. Premium ranking is wired in Sprint 6.
3. **Search helpers** — `trips/availability` (days with trips), `trips/saving/{from}/{to}/` (average price), `trips/search-history`, `popular-routes`.
4. **Booking** — `client-trips/book/{id}` (instant or request), driver accepts/declines (`trips/{id}/book-requests/...`), passenger withdraws (`cancel_book`) or leaves (`cancel`); seats are counted from accepted bookings and can never be oversold.
5. **Free-plan limit** — free drivers publish at most `FREE_TRIPS_PER_MONTH` trips per month; the API answers `402` with a message.
6. **Cancel reasons** — admin-managed, translated, `GET cancel-reasons`.
7. **Demo mode** — `seed_demo` (drivers, passengers, cars, trips, bookings), `auth/demo` + demo login buttons, nightly reset via a protected endpoint and a scheduled GitHub Action.
8. **Bug: cannot add a driver trip** (old task 235).
9. **Block trip creation without a car** (old task 219) — API and UI.

**Done when:** the full flow works in the browser against the Docker stack; backend coverage ≥ 80 %.
