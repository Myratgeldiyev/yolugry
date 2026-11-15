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
Details: [sprints/sprint-02.md](sprints/sprint-02.md)
- [x] Trip model + driver-trips CRUD + status changes
- [x] Search endpoint: filters, ordering, pagination (Premium boost added in Sprint 6)
- [x] Availability, average price, search history, popular routes
- [x] Booking requests: request / accept / decline / withdraw / cancel
- [x] Free-plan monthly trip limit
- [x] Cancel reasons
- [x] `seed_demo` command + demo login buttons + nightly reset
- [x] Fix known bug: cannot add driver trip (old task 235)
- [x] Block trip creation without a car (old task 219)

## Sprint 3 — UI audit & responsive fixes
Details: [sprints/sprint-03.md](sprints/sprint-03.md) · findings: [BUGS.md](BUGS.md)
- [x] Audit every page at 375 / 768 / 1440 px → `docs/BUGS.md` (fixed in the sprint; leftovers are issues in later milestones)
- [x] Design tokens (colors, type scale, radii, shadow) in Tailwind config → [DESIGN.md](DESIGN.md)
- [x] Shared components: Button, TextField, Modal, Card, EmptyState
- [x] Fix responsive bugs (header, search, trip cards, forms, modals)
- [x] Date input locale bug (old task 223), search icon sizes (227), search sticky background (232)
- [x] Missing / wrong translations in tk and ru, with an `i18n:check` step in CI
- [x] Accessibility pass (labels, focus, accessible names; contrast is tracked in #46)
- [x] React `set-state-in-effect` lint rule back on (#12)

## Sprint 4 — Reviews & notifications
- [x] Comments & ratings after finished trips
- [x] Notification model + events from trips/booking
- [x] Django Channels + Redis, `ws/notifications`
- [x] One shared WebSocket provider on the frontend (remove duplicate sockets)
- [x] FCM push (code ready; the Firebase project is created at deploy, see DEPLOY.md)

## Sprint 5 — Chat
- [x] Conversation + message models, REST endpoints
- [x] `ws/chat/{id}` consumer
- [x] Chat UI (list + thread), unread badges, online status

## Sprint 6 — Premium & verification
- [x] Plans, subscriptions, Stripe Checkout + webhook
- [x] Premium page rewired to Stripe (remove bank picker)
- [x] Gift cards
- [x] Passport and driver-license uploads, admin approval, notifications
- [x] Verified and Premium badges

## Sprint 7 — Polish & launch
- [x] Playwright E2E for main flows (in CI against a local production build; no preview deploys yet)
- [x] Performance (images, bundle size), Lighthouse ≥ 85 on desktop (mobile 74–89, see sprint-07.md)
- [x] SEO: metadata, sitemap, OG images
- [x] Error monitoring with own Sentry project (optional, off without a DSN)
- [x] README with screenshots, architecture diagram, demo guide (GIF and live link after deploy #24)
- [x] Drivers review passengers; push for chat messages
- [x] Tailwind 4 (Swiper removed)
