# Architecture

## Overview

```
                    ┌──────────────────────────┐
  Browser ─────────▶│  frontend/  (Next.js)    │  Vercel
     │              │  App Router, next-intl   │
     │              └────────────┬─────────────┘
     │  REST (JSON, JWT)         │ server-side fetch (SEO pages)
     ├───────────────────────────▼─────────────┐
     │              ┌──────────────────────────┐
     │  WebSocket   │  backend/  (Django)      │  Render
     └─────────────▶│  DRF + Channels (ASGI)   │
                    └──┬──────────┬─────────┬──┘
                       │          │         │
                 PostgreSQL     Redis    Cloudinary   Stripe   FCM
                   (Neon)     (Upstash)   (media)    (test)  (push)
```

## Repository layout

```
yolugry/
├── frontend/            Next.js app (moved from repo root in Sprint 0)
├── backend/             Django project
│   ├── config/          settings (base/dev/prod), urls, asgi
│   └── apps/
│       ├── accounts/    users, auth, Google login, documents
│       ├── geo/         regions, cities
│       ├── cars/        brands, models, user cars, photos
│       ├── trips/       trips, book requests, passengers, search history
│       ├── reviews/     comments & ratings
│       ├── notifications/  notifications, devices, WS consumer, FCM
│       ├── chat/        conversations, messages, WS consumer
│       ├── billing/     plans, subscriptions, Stripe, gift cards
│       ├── content/     terms, about pages, links, contacts, meta, feedback
│       └── demo/        seed_demo / reset commands
├── docs/                PRD, architecture, API contract, sprints, bugs
├── docker-compose.yml   postgres + redis + backend + frontend for local dev
└── .github/workflows/   CI
```

## Key decisions

| # | Decision | Why |
|---|---|---|
| 1 | **Django REST Framework** backend | The original API was Django-shaped (`page_size`, `ordering`, `token/refresh`), so the new API can match the frontend exactly. Django admin covers moderation for free. |
| 2 | **API matches the existing frontend contract** ([API.md](API.md)) | The frontend works with minimal changes. Known inconsistencies are fixed one at a time, on both sides, in separate PRs. |
| 3 | **Email/password + Google** instead of SMS OTP | SMS costs money and cannot be tried by portfolio visitors. Uses `djangorestframework-simplejwt` + Google ID-token verification. |
| 4 | **PostgreSQL** | Full-text-ish search, constraints, best Django support. Neon free tier in production, Docker locally. |
| 5 | **Django Channels + Redis** for real time | The frontend already speaks WebSocket (`/ws/notifications?access_token=`). Upstash Redis free tier. |
| 6 | **Cloudinary** for media | Render's free disk is wiped on deploy. Documents use private (signed) delivery. |
| 7 | **Stripe Checkout (test mode)** | Real payment integration that visitors can try with a test card; subscription activated only by webhook. |
| 8 | **Monorepo** | One link for reviewers, one `docker compose up`. |
| 9 | **Vercel + Render + Neon** | Free tiers, auto-deploy from `main`. Trade-off: Render free instances sleep (~30 s cold start). |

## Backend conventions

- Python 3.12+, Django 5.x, DRF, `drf-spectacular` for an OpenAPI schema at `/api/schema/` and Swagger UI at `/api/docs/`
- Settings from env vars (`django-environ`); `.env.example` is the source of truth
- `Accept-Language` header picks the language for translated fields (`django-modeltranslation`)
- Page-number pagination: `?page=&page_size=` → `{count, next, previous, results}`
- Errors: `{"message": "..."}` (the frontend reads `message`) plus field errors when relevant
- Tests: `pytest-django`, `factory_boy`; coverage ≥ 80 %
- Lint/format: `ruff`

## Frontend conventions

- Next.js (latest), React, TypeScript strict, Tailwind
- `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WS_URL` — no hard-coded hosts
- Data: SWR for reads, Zustand for client state, `fetchRequest` wrapper for auth + refresh
- Tests: Vitest + Testing Library for components, Playwright for main flows
- Lint/format: ESLint + Prettier

## Auth flow

1. `POST /api/v1/auth/login` (or `/auth/register`, `/auth/google`) → `{access, refresh, is_new_user}`
2. Access token (15 min) in a cookie read by `fetchRequest`, refresh token (7 days, rotated)
3. On `401` the client calls `/auth/token/refresh` once and retries
4. WebSocket connects with `?access_token=` and is authenticated by a Channels middleware

## Environments

| | Frontend | Backend | DB | Redis |
|---|---|---|---|---|
| Local | `localhost:3000` | `localhost:8000` | Docker Postgres | Docker Redis |
| Production | Vercel | Render | Neon | Upstash |
