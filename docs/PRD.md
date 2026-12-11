# Yolugry — Product Requirements

> Intercity ride-sharing for Turkmenistan. Drivers publish trips between cities, passengers search and request seats, the driver approves, and the fare is paid in cash on the road.

## Background

Yolugry started as a team project at a previous company. The frontend (Next.js) was mostly built, but the project stopped about two years ago and the original backend (`api.yolugry.com`) is no longer reachable. This rewrite turns it into a complete, self-hosted **full-stack portfolio project**:

- A new Django REST backend that serves the API the existing frontend already expects
- A cleaned-up, responsive frontend (mobile + desktop bugs fixed)
- A public live demo with seed data and one-click demo accounts

Name and branding are used with permission.

## Goals

1. A visitor can open the live demo, log in with one click, and run the full flow (search → request seat → driver accepts → chat → rate) in under 2 minutes.
2. The codebase looks like real team work: issues, milestones, PRs, CI, tests, docs.
3. The UI works without layout bugs at 375 px, 768 px and 1440 px.

## Non-goals

- Real money for rides (fares stay cash, between people)
- Real SMS / OTP
- Native mobile apps
- Map-based free-form addresses (fixed city list only)

## Users

| Role | Description |
|---|---|
| Passenger | Searches trips, sends seat requests, cancels, rates drivers, chats. Always free. |
| Driver | Any user who adds a car. Publishes trips, accepts/declines requests, rates passengers. Free plan: **3 trip posts per month**. |
| Premium driver | Paid subscription (Stripe, test mode): unlimited trip posts, boosted in search results, Premium badge. |
| Admin | Uses Django admin: approves documents, manages cities, plans, content pages, cancel reasons. |

## Features

### 1. Accounts
- Register / log in with **email + password**, or **Sign in with Google**
- JWT access + refresh tokens
- Password reset by email (printed to console in development)
- Profile: first/last name, phone (contact only), birth date, avatar, about
- Public profile page with rating, comments, completed trips

### 2. Cars
- Add / edit / delete a car: brand, model, year, plate number, seats, photos
- Brand/model lists are seeded; users cannot create trips without a car

### 3. Trips (driver)
- Create a trip: from city → to city, date, start time, price, seats, car
- Edit, cancel, change status (planned → in progress → finished)
- See incoming seat requests, accept / decline
- Monthly post limit on the free plan

### 4. Search & booking (passenger)
- Search by from/to city, date, person count, time window
- Sort (earliest, cheapest, …), pagination, nearby-date availability, average price for the route
- Search history and popular routes
- Request seats → driver approves → passenger becomes a trip member
- Cancel a request or a confirmed booking with a reason

### 5. Ratings & comments
- After a finished trip, driver and passengers can rate each other (1–5) with a comment

### 6. Notifications
- In-app, real time over WebSocket (`/ws/notifications`)
- Browser push via Firebase Cloud Messaging
- Events: new request, request accepted/declined, booking cancelled, trip cancelled, trip finished (rate now), subscription activated, document verified/rejected

### 7. Chat
- One conversation per trip between driver and each passenger, real time over WebSocket
- Unread counters, online / last-seen

### 8. Document verification
- Upload passport photo + selfie, driver license front/back + selfie
- Statuses: `not_uploaded` → `pending` → `approved` / `rejected`
- Admin reviews in Django admin; user gets a notification
- Verified badge on the profile

### 9. Premium
- Plans (monthly / yearly) managed in admin
- Stripe Checkout (test mode, card `4242 4242 4242 4242`), activated by webhook
- Gift card codes that grant a plan for free

### 10. Content & settings
- Terms of use, about drivers, about passengers, contacts, social links, SEO meta — editable in admin, in tk/ru/en
- Feedback form

### 11. Demo mode
- `manage.py seed_demo` creates drivers, cars, trips for the next 14 days, comments
- "Log in as demo driver" / "Log in as demo passenger" buttons on the login page
- Demo data is rebuilt every day

## Languages

Turkmen (`tk`), Russian (`ru`), English (`en`, default). Both UI strings and backend content are translated.

## Success criteria

- All flows in the Playwright suite pass against the deployed demo
- Backend test coverage ≥ 80 %
- Lighthouse mobile performance ≥ 85 on the home and search pages
- No open `bug` issues labelled `responsive` at release
