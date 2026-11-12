# API Contract (v1)

Base URL: `${NEXT_PUBLIC_API_URL}/api/v1/`  ·  WebSocket: `${NEXT_PUBLIC_WS_URL}/ws/…`

This contract is reverse-engineered from the frontend (`frontend/src/services/*/api.ts` and `interfaces.ts`). The backend must match these paths and JSON shapes. Rows marked **changed** or **new** are deliberate differences; the frontend is updated in the same sprint.

Conventions
- Auth: `Authorization: Bearer <access>` (🔒 = required)
- Language: `Accept-Language: tk | ru | en`
- Lists: `?page=&page_size=` → `{count, next, previous, results}` (unless noted as plain array)
- Errors: `{"message": "…", "errors": {field: [...]}}`
- Uploads: `multipart/form-data`

## Auth — Sprint 1

| Method | Path | Status | Notes |
|---|---|---|---|
| POST | `auth/register` | **new** | `{email, password, first_name}` → `{access, refresh, is_new_user: true}` |
| POST | `auth/login` | **new** | `{email, password}` → `{access, refresh, is_new_user}`; wrong credentials → `400`. `is_new_user` = name or birth date still empty. Auth endpoints are throttled (20/min) |
| POST | `auth/google` | **new** | `{id_token}` → `{access, refresh, is_new_user}` |
| POST | `auth/demo` | **new** | `{role: driver\|passenger}` → tokens for a demo user (demo mode only) |
| POST | `auth/token/refresh` | kept | form `refresh` → `{access, refresh}` |
| POST | `auth/password/reset` | **new** | `{email}` |
| POST | `auth/password/reset/confirm` | **new** | `{uid, token, password}` |
| — | `auth/verify`, `auth/verify/check` | **removed** | SMS OTP replaced |

## User & profile — Sprint 1

| Method | Path | Notes |
|---|---|---|
| GET 🔒 | `user` | `IUserProfile` + `email` (**new**). Verification/trip/comment fields are placeholders until Sprints 2, 4, 6 |
| PUT 🔒 | `user` | multipart: first_name, last_name, birth_date, phone, about, avatar — treated as partial; `birth_date` must be ≥ 16 years |
| PATCH 🔒 | `user` | partial update |
| GET | `profiles/{id}` | `IShowUser` (public) |
| PUT 🔒 | `user/verify-passport` | multipart `photo, selfie` → `IVerifyPassport` — Sprint 6 |
| PUT 🔒 | `user/verify-driver-license` | multipart `front, back, selfie` → `IVerifyLicence` — Sprint 6 |

## Geo — Sprint 1

| Method | Path | Notes |
|---|---|---|
| GET | `cities?search=` | plain array of `ICity {id, name, region{id,name}}` |
| GET | `popular-routes` | array of `IPopularRoutes` |

## Cars — Sprint 1

| Method | Path | Notes |
|---|---|---|
| GET | `cars/brands?search=` | array `ICarBrand` |
| GET | `cars/models?brand=&search=` | array `ICarModel` |
| GET 🔒 | `user/car` | `IUserCarResponse` (one active car per user) |
| POST 🔒 | `user/car/create` | `{model_id, year, number, seats}` → `ICarResponse` |
| PUT / PATCH 🔒 | `user/car` | update |
| DELETE 🔒 | `user/car` | |
| POST 🔒 | `user/car/photos` | multipart `photo` → `ICarPhoto` |

## Trip status values

Responses use the original frontend vocabulary: `active` (planned, seats left), `full` (planned, no seats), `continue` (in progress), `completed`, `cancelled`. `driver-trips/{id}/status` accepts these or `planned` / `in_progress` / `finished` / `canceled`.

## Demo — Sprint 2

| Method | Path | Notes |
|---|---|---|
| POST | `auth/demo` | `{role: driver\|passenger}` → tokens; seeds demo data on first use (`DEMO_MODE`) |
| POST | `demo/reset` | header `X-Demo-Token: $DEMO_RESET_TOKEN`; rebuilds demo data (nightly GitHub Action) |

## Trips (public search) — Sprint 2

| Method | Path | Notes |
|---|---|---|
| GET | `trips?ordering=&page=&page_size=&from_city=&to_city=&date=&person_count=&start_time_from=&start_time_to=` | `ITrips`; Premium drivers ranked first |
| GET | `trips/{id}` | `ITripResponse` |
| GET | `trips/availability?from_city=&to_city=&start_date=&end_date=&person_count=&start_time_from=&start_time_to=` | array `IClosesTrip {date, exists}` |
| GET 🔒 | `trips/search-history` | array `ISearchHistory` |
| GET | `trips/saving/{from_city}/{to_city}/` | `IAverage {average_value}` |
| GET 🔒 | `trips/{id}/book-requests` | array `IDriverRequest` (driver only) |
| POST 🔒 | `trips/{trip_id}/book-requests/{req_id}/accept` | |
| POST 🔒 | `trips/{trip_id}/book-requests/{req_id}/decline` | |

## Driver trips — Sprint 2

| Method | Path | Notes |
|---|---|---|
| POST 🔒 | `driver-trips` | create; `402` with `message` when the free monthly limit is reached |
| GET 🔒 | `driver-trips/{id}` | `ITripResponse` |
| PUT / PATCH 🔒 | `driver-trips/{id}` | update |
| DELETE 🔒 | `driver-trips/{id}` | cancel (`reason` in body) |
| POST / PATCH 🔒 | `driver-trips/{id}/status` | `{status: planned\|in_progress\|finished\|canceled}` |
| GET 🔒 | `driver-trips/history`, `driver-trips/history/{id}` | finished/cancelled |

## Client (passenger) trips — Sprint 2

| Method | Path | Notes |
|---|---|---|
| GET 🔒 | `client-trips` | active bookings |
| GET 🔒 | `client-trips/{id}` | |
| GET 🔒 | `client-trips/history`, `client-trips/history/{id}` | |
| POST 🔒 | `client-trips/book/{id}` | `{person_count, message?}` → `IBookTrip {message}` |
| POST 🔒 | `client-trips/cancel/{id}` | leave a confirmed trip, `{reason}` |
| POST 🔒 | `client-trips/cancel_book/{id}` | withdraw a pending request |
| GET | `cancel-reasons` | array `ICancelReasons` |

## Reviews — Sprint 4

| Method | Path | Notes |
|---|---|---|
| GET 🔒 | `user/received-comments?page=&limit=` | paginated `IReceivedComments`, newest first |
| GET 🔒 | `user/sent-comments` | array `ISentComments` (**changed**: the frontend used `sent_comments` in one place, now unified) |
| POST 🔒 | `user/sent-comments` | `{trip_id, rating 1–5, text, to_user_id?}` → `ICreateComment`. Only for a **finished** trip, between its driver and an accepted passenger, once per pair. A passenger's review goes to the driver; a driver must pass `to_user_id`. |

`user` and `profiles/{id}` return `rating` (average, one decimal, `null` without reviews), `rating_count` and the 10 latest `received_comments` (**new** fields).

## Notifications — Sprint 4

| Method | Path | Notes |
|---|---|---|
| GET 🔒 | `notifications` | array `INotifications`, latest 50. `message` is rendered in the request language; `book_request.active` says whether the request can still be answered |
| POST 🔒 | `notifications/read` | mark all read → `{updated}` (**new**) |
| POST 🔒 | `notifications/devices` | register or re-register an FCM token `{registration_id, type, name, language, active}` → `iNotifyDev` (+ `language`) |
| WS | `ws/notifications?access_token=&lang=` | see below |

`message_type` is one of `book_request`, `new_passenger`, `request_withdrawn`, `passenger_left`, `booking_accepted`, `booking_declined`, `trip_started`, `trip_finished`, `trip_canceled`, `review_received`.

**Socket.** Closes with code `4401` for a missing/expired token, and refuses origins outside `CORS_ALLOWED_ORIGINS`. The server sends `{"action": "new_notification", ...INotifications}` for every new notification. The client may send `{"action": "list_notifications", page, page_size}`, `{"action": "read_notification", notification_id}` or `{"action": "read_all"}`; each answers with `{action: "list_notifications", page, page_size, total_items, total_pages, unread_count, notifications}`. The web app loads the list over REST and uses the socket only for pushes.

## Chat — Sprint 5 (all **new**)

One chat per trip between the driver and a passenger with a **pending or accepted** booking. Sending is closed once the trip is canceled.

| Method | Path | Notes |
|---|---|---|
| GET 🔒 | `chats` | array of `IChat` (newest activity first): `{id, trip{id, from_city, to_city, date, start_time, status}, role, other_user{id, first_name, avatar, is_online, last_seen}, last_message, unread_count, other_read_id, updated_at}` |
| POST 🔒 | `chats` | `{trip_id, user_id?}` → get (200) or create (201). A passenger writes to the driver; a driver passes the passenger's `user_id` |
| GET 🔒 | `chats/{id}` | one `IChat` |
| GET 🔒 | `chats/unread-count` | `{count}` over all chats |
| GET 🔒 | `chats/{id}/messages?before=&limit=` | `{results (oldest first), has_more}`; pass the oldest id as `before` for the previous page (default 30, max 100) |
| POST 🔒 | `chats/{id}/messages` | `{text}` (1–2000 chars) → message `{id, sender_id, text, created_at}` |
| POST 🔒 | `chats/{id}/read` | mark all read → `{read_id}` |
| WS | `ws/chat/{id}?access_token=&lang=` | see below |

**Chat socket.** Members only (`4401` bad token, `4403` not a member). Client sends `{type: "message", text, client_id}`, `{type: "typing"}`, `{type: "read"}`. Server sends `{type: "message", message}` to everyone in the chat, `{type: "sent", client_id, message}` to the sender, `{type: "typing", user_id}`, `{type: "read", user_id, read_id}`, `{type: "presence", user_id, is_online}`, `{type: "error", message, client_id}` (in the socket's language). New messages and reads are also sent to both users' notification sockets as `{action: "chat_message", conversation_id, message}` / `{action: "chat_read", conversation_id, user_id, read_id}`.

**Online status.** `is_online` is true while the user's last socket activity is under 90 s old; the web app pings the notification socket every 45 s with `{action: "ping"}`. Trip passengers (`trips/{id}`) return the same `is_online` / `last_seen`.

## Billing — Sprint 6

| Method | Path | Notes |
|---|---|---|
| GET | `subscriptions/plans` | array `IPlans` |
| GET 🔒 | `user/subscription` | `IUserSub` |
| POST 🔒 | `payment/create` | `{plan_id}` → `ICreatePay {orderId, formUrl}`; `formUrl` is a **Stripe Checkout** URL (**changed**) |
| POST | `payment/stripe/webhook` | **new**, Stripe-signed |
| PUT 🔒 | `giftcard/activate` | `{code}` |
| — | `banks`, `subscription/create` | **removed** (bank selection replaced by Stripe) |

## Content — Sprint 1/2

| Method | Path | Notes |
|---|---|---|
| GET | `settings/logo?type=web&theme=` | `Ilogo` |
| GET | `settings/terms`, `settings/about-drivers`, `settings/about-passengers` | `{id, description}` translated |
| GET | `settings/links` | array `ILinks` |
| GET | `settings/link/{id}/click` | increment counter (**changed**: frontend had literal `link_id`) |
| GET | `settings/contacts` | array `IContacts` |
| GET | `settings/meta` | `IMetaSettings` |
| POST | `feedback` | `{phone, text}` |

## Utility

| Method | Path | Notes |
|---|---|---|
| GET | `/health` | for Render health checks and keep-alive |
| GET | `/api/schema/`, `/api/docs/` | OpenAPI + Swagger UI |
