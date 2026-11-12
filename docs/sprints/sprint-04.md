# Sprint 4 — Reviews & notifications

**Goal:** after a finished trip the driver and passengers can rate each other, and everything that happens to a trip or booking reaches the other side right away: in the open app over one WebSocket, and as a browser push when the tab is closed.

## Issues

1. **Reviews** (#48) — `Review` model (one per trip, author and target), rules in `apps/reviews/services.py`: only a **finished** trip, only between its driver and an accepted passenger, once per pair. `user/received-comments` (paginated), `user/sent-comments` (GET list, POST create). Profiles return the real `rating`, `rating_count` and the latest reviews. The review form waits for the API, shows its error and needs a star rating.
2. **Notifications** (#49) — `Notification` model with ten event types, created by the trip/booking/review services and delivered after the transaction commits. The text is rendered in the reader's language (en/ru/tk), not stored. `notifications`, `notifications/read`, `notifications/devices`.
3. **`ws/notifications`** (#49) — Channels consumer, JWT in the query string; origins checked against `CORS_ALLOWED_ORIGINS`; a bad token gets close code `4401` (accepted first, so browsers see the code instead of 1006). Works with the in-memory layer on one process, Redis when `REDIS_URL` is set.
4. **One socket on the frontend** (#50, #45) — `NotificationsProvider` replaces the three separate sockets (header, banner, provider) and the extra socket per notification marked read. Guests never connect. It loads the list over REST, receives pushes over the socket, reconnects with backoff and refreshes an expired token. The notifications page answers requests for the right trip, hides buttons once a request is answered, links to the trip or the review form, and clears the bell badge when viewed.
5. **FCM push** (#51) — `apps/notifications/push.py` sends through FCM HTTP v1 in each device's language and deactivates dead tokens. The browser registers via a generated `/firebase-messaging-sw.js`; permission is asked only from a button; logout deactivates the device. Off until the Firebase keys are set ([`DEPLOY.md`](../DEPLOY.md#4b-firebase-push-notifications-optional)).
6. **Demo data** — seeded reviews, a pending request notification for the demo driver, and a finished trip the demo passenger can still review.

**Done when:** booking, answering, leaving, starting, finishing and canceling a trip and leaving a review each notify the other side; the bell badge updates live; guests open no socket; pytest, lint, typecheck, i18n check and build pass.

Checked by hand on a local uvicorn + `next dev`: a passenger booking shows up live on the driver's open notifications page (toast + badge), Accept works from the list, guests open no socket, Russian notification texts and city names come through.

## Left for later sprints
- A driver can review passengers through the API, but there is no screen for it yet (Sprint 7 polish).
- Push needs the user's Firebase project (keys in `DEPLOY.md`), so it has not been tried against real FCM; the sender is unit-tested with a fake session.
- The JWT travels in the socket URL, so server access logs contain it (30-minute tokens). Moving it into the first message is a small follow-up.
- `user/subscription` 404 — Sprint 6.
