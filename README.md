# Yolugry

Intercity ride-sharing for Turkmenistan: drivers publish trips, passengers request seats, drivers approve, they chat, and after the trip both sides rate each other. Three languages (Turkmen, Russian, English).

**Live demo: [yolugry-kukb.vercel.app](https://yolugry-kukb.vercel.app)**. The API runs on a free server that sleeps when idle, so the first page can take about 30 seconds.

Yolugry started as a team project at my former company. That backend is gone, so this repository rebuilds the product end to end: the original Next.js frontend, cleaned up and made responsive, on a new Django API with real-time chat, push notifications, payments and document verification.

![Home page](docs/screenshots/home-desktop.png)

| Search | Trip | Chat | Profile |
|---|---|---|---|
| ![Search results on a phone](docs/screenshots/search-phone.png) | ![Trip page on desktop](docs/screenshots/trip-desktop.png) | ![Chat list on a phone](docs/screenshots/messages-phone.png) | ![Profile on a phone](docs/screenshots/profile-phone.png) |

## Features

- **Trips and booking:** search by route, date and seats; drivers publish trips with their car, price and rules; passengers request a seat and the driver accepts or declines (or books instantly). Cash payment, cancellation reasons, trip statuses.
- **Real-time chat** between the driver and each passenger, with read receipts and online status, over WebSockets.
- **Notifications** live in the app over one socket, and as push notifications (Firebase) when the app is closed, for both booking events and chat messages.
- **Reviews:** after a finished trip the passenger rates the driver and the driver rates each passenger.
- **Premium for drivers** (Stripe test mode or gift cards): unlimited trip posts, a higher place in search and a badge. Free drivers get a monthly limit.
- **Verification:** passport and driver license photos are reviewed in the Django admin, then a Verified badge appears.
- **Three languages** across the UI, the API messages, push texts and city names; SEO metadata, hreflang, sitemap and share images per language.
- **Demo mode:** one-click demo driver and passenger accounts on seeded data that rebuilds itself every day.

## Architecture

```mermaid
flowchart LR
  B[Browser] -->|pages| W[Next.js 16 · Vercel]
  B -->|REST + JWT| A[Django 5.2 + DRF · Render]
  B <-->|WebSocket: chat, notifications| A
  W -->|server-side fetch| A
  A --> P[(PostgreSQL · Neon)]
  A --> R[(Redis · Upstash<br/>channel layer)]
  A --> C[Cloudinary<br/>photos]
  A --> S[Stripe<br/>Checkout + webhook]
  A --> F[Firebase Cloud Messaging<br/>push]
```

- **Frontend** (`frontend/`): Next.js App Router, React 19, TypeScript, Tailwind 4, next-intl, SWR, Zustand.
- **Backend** (`backend/`): Django + Django REST Framework, Channels on ASGI (uvicorn), JWT auth with Google sign-in, OpenAPI docs at `/api/docs/`.
- External services are optional: without keys, photos are stored locally, push and card payments are off, and the in-memory channel layer is used.

More detail in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and the [API contract](docs/API.md).

## Try the demo

1. Open the [live demo](https://yolugry-kukb.vercel.app) and go to **Login**.
2. Click **Demo driver** or **Demo passenger** (use two browsers to play both sides).
3. As the passenger, search **Ashgabat → Mary** for tomorrow and book a seat; as the driver, accept it under the trip and write in the chat.
4. Premium: redeem the gift code `YOLUGRY-DEMO`, or pay with the Stripe test card `4242 4242 4242 4242` if Stripe keys are set.

## Run it locally

With Docker:

```bash
cp .env.example .env
docker compose up
# web http://localhost:3000 · API docs http://localhost:8000/api/docs/
```

Without Docker:

```bash
# API (Python 3.12)
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements/dev.txt
python manage.py migrate && python manage.py seed_demo
uvicorn config.asgi:application --port 8000   # runserver has no WebSockets

# web
cd frontend && npm install && npm run dev
```

## Tests and quality

| | |
|---|---|
| API | pytest, 278 tests, 98% coverage (CI fails under 80%) · ruff |
| Web | ESLint, TypeScript, translation key check |
| End to end | Playwright: guest search, the full trip story with two browsers (request, live accept, chat, reviews both ways), Premium |
| Lighthouse | desktop: performance 97–100, accessibility 95+, SEO 100 |

Every pull request runs all of them in GitHub Actions. Screenshots of the main pages at 375 / 768 / 1440 px: `cd frontend && SCREENSHOTS_DIR=../docs/screenshots npm run e2e -- screenshots`.

## Docs

- [Product requirements](docs/PRD.md) · [Roadmap and sprints](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md) · [API contract](docs/API.md) · [Design tokens](docs/DESIGN.md)
- [Deploying](docs/DEPLOY.md) (Render, Neon, Vercel, Cloudinary, Stripe, Firebase, Sentry)
- [Contributing](docs/CONTRIBUTING.md)
