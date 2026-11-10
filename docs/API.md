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
| GET 🔒 | `user/received-comments` | paginated `IReceivedComments` |
| GET 🔒 | `user/sent-comments` | array `ISentComments` (**changed**: frontend used `sent_comments` in one place — unify on `sent-comments`) |
| POST 🔒 | `user/sent-comments` | `{to_user_id, trip_id, rating, text}` |

## Notifications — Sprint 4

| Method | Path | Notes |
|---|---|---|
| GET 🔒 | `notifications` | array `INotifications` |
| POST 🔒 | `notifications/{id}/read`, `notifications/read-all` | **new** |
| POST 🔒 | `notifications/devices` | register FCM token → `iNotifyDev` |
| WS | `ws/notifications?access_token=` | server pushes `{action, notifications[...]}` |

## Chat — Sprint 5 (all **new**)

| Method | Path | Notes |
|---|---|---|
| GET 🔒 | `chats` | conversations with last message + unread count |
| POST 🔒 | `chats` | `{trip_id, user_id}` → get or create |
| GET 🔒 | `chats/{id}/messages?before=` | cursor pagination |
| POST 🔒 | `chats/{id}/read` | |
| WS | `ws/chat/{id}?access_token=` | `{type: message\|typing\|read, ...}` |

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
