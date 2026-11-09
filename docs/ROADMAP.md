# Roadmap

Each sprint is a GitHub **Milestone**; each line below is an **Issue**. Work happens on one branch per issue (`<type>/<issue#>-<slug>`), merged to `main` by squash PR. At the end of every sprint we stop for review.

## Sprint 0 — Foundation
Details: [sprints/sprint-00.md](sprints/sprint-00.md)
- [x] Planning docs (PRD, architecture, API contract, roadmap, contributing)
- [x] Remove previous company's config (Firebase keys, Sentry DSN, SSH deploy workflow, hard-coded API hosts)
- [x] Move the Next.js app into `frontend/`
- [x] Upgrade Next.js, React, next-intl and other dependencies; build passes
- [x] Replace hard-coded `api(-dev).yolugry.com` and `wss://` URLs with env vars
- [x] Django project skeleton (`backend/`): settings, apps layout, health check, OpenAPI
- [x] `docker-compose.yml`: postgres, redis, backend, frontend
- [x] CI: lint + test + build for both apps on every PR

## Sprint 1 — Accounts, profile, first deploy
Details: [sprints/sprint-01.md](sprints/sprint-01.md)
- [x] Custom user model (email login) + JWT endpoints
- [x] Google sign-in (backend + button)
- [x] Rewrite login/register pages for email/password (replace OTP flow)
- [x] Password reset
- [x] Profile get/update, public profile
- [x] Regions & cities seed (tk/ru/en) + `cities` endpoint
- [x] Car brands/models seed + user car CRUD + photos
- [x] Cloudinary media storage
- [x] Content endpoints (terms, about, links, contacts, meta, logo) + feedback
- [ ] Deploy: Neon + Render + Vercel (config + [DEPLOY.md](DEPLOY.md) done; accounts pending)

## Sprint 2 — Trips & booking
- [ ] Trip model + driver-trips CRUD + status changes
- [ ] Search endpoint: filters, ordering, pagination, Premium boost
- [ ] Availability, average price, search history, popular routes
- [ ] Booking requests: request / accept / decline / withdraw / cancel
- [ ] Free-plan monthly trip limit
- [ ] Cancel reasons
- [ ] `seed_demo` command + demo login buttons + nightly reset
- [ ] Fix known bug: cannot add driver trip (old task 235)
- [ ] Block trip creation without a car (old task 219)

## Sprint 3 — UI audit & responsive fixes
- [ ] Audit every page at 375 / 768 / 1440 px → `docs/BUGS.md`, one issue per bug
- [ ] Design tokens (colors, spacing, type scale) in Tailwind config
- [ ] Shared components: Button, Input, Modal, Card, EmptyState
- [ ] Fix responsive bugs (header, search, trip cards, forms, modals)
- [ ] Date input locale bug (old task 223), search icon sizes (227), search sticky background (232)
- [ ] Missing / wrong translations in tk and ru
- [ ] Accessibility pass (labels, focus, contrast)

## Sprint 4 — Reviews & notifications
- [ ] Comments & ratings after finished trips
- [ ] Notification model + events from trips/booking
- [ ] Django Channels + Redis, `ws/notifications`
- [ ] One shared WebSocket provider on the frontend (remove duplicate sockets)
- [ ] New Firebase project + FCM push

## Sprint 5 — Chat
- [ ] Conversation + message models, REST endpoints
- [ ] `ws/chat/{id}` consumer
- [ ] Chat UI (list + thread), unread badges, online status

## Sprint 6 — Premium & verification
- [ ] Plans, subscriptions, Stripe Checkout + webhook
- [ ] Premium page rewired to Stripe (remove bank picker)
- [ ] Gift cards
- [ ] Passport and driver-license uploads, admin approval, notifications
- [ ] Verified and Premium badges

## Sprint 7 — Polish & launch
- [ ] Playwright E2E for main flows (in CI against preview)
- [ ] Performance (images, bundle size), Lighthouse ≥ 85
- [ ] SEO: metadata, sitemap, OG images
- [ ] Error monitoring with own Sentry project
- [ ] README with screenshots, GIF, architecture diagram, live demo link
