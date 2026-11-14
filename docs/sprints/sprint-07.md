# Sprint 7 — Polish & launch

**Goal:** the project is ready to show: the main flows are tested end to end in CI, pages are fast and findable, errors can be monitored, the leftover features are in, and the README explains it all.

## Issues

1. **E2E** (#61) — Playwright in CI against a production build and a fresh SQLite demo API: guest search and 404, guest redirect from private pages, the main story with two browsers (request a seat, live accept, chat with read receipt, finish, reviews both ways) and Premium through the demo gift code. The tests found three bugs (double booking toasts, empty private pages for guests, three `h1`s on the home page) and two tests that failed every evening in UTC (the seed and the API count dates in Ashgabat time).
2. **SEO** (#62) — per-language title, description and Open Graph, a generated share image, robots.txt, a sitemap of the public pages, translated 404 pages. Canonical and hreflang links are set per page: the layout used to point every page's canonical at the home page.
3. **Performance** — Swiper removed (unused), the footer QR is a static `/qr.svg` built once instead of a library running in the browser, debug logs are stripped from production builds.
4. **Accessibility** (#46) — decorative images get empty `alt`, the passenger counter uses buttons, the booking dialog has a dialog role, review stars are labelled, grey texts darkened to 4.5:1.
5. **Leftovers** (#65) — drivers review each passenger of a finished trip from the trip page; chat messages are pushed to recipients without an open app.
6. **Sentry** (#63) — API (`sentry-sdk`, no user data) and web (`@sentry/browser`, loaded only when `NEXT_PUBLIC_SENTRY_DSN` is set, so it is not in the bundle otherwise). Both off by default.
7. **Tailwind 4** (#44) — tokens moved to `@theme` in `globals.css`. Classes that did nothing in v3 but work in v4 were removed to keep the look, and the booking dialog backdrop that v4 would have made solid black is `bg-black/50`. Checked with full-page screenshots of 10 pages at 375/768/1440 before and after (`e2e/screenshots.spec.ts`): the only change left is the slightly brighter v4 red in badges.
8. **README** (#64) — screenshots, architecture diagram, features, demo guide, local setup, test overview.

**Done when:** E2E, pytest (≥ 80%), lint, typecheck, i18n check and build pass in CI; Lighthouse ≥ 85; README is complete.

## Lighthouse (local production build, `next start`)

| Page | Device | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|
| Home | desktop | 97 | 96 | 100 | 100 |
| Home | mobile | 78–83 | 95 | 100 | 100 |
| Search | desktop | 100 | 95 | 100 | 100 |
| Search | mobile | 74–89 | 100 | 100 | 100 |

Mobile performance moves around between runs on this machine. Most of the remaining blocking time is React and the Next.js router hydrating the page (the home page is all client components); getting it lower means turning the home page into server components, which is a bigger change than this sprint.

## Left for later
- **White text on brand orange is about 2:1** (WCAG AA needs 4.5:1, or 3:1 for large text). Changing it changes the brand look, so it waits for a decision: a darker orange for text areas, or dark text on orange. This is why #46 stays open.
- Live demo link and GIF in the README after the first deploy (#24).
- Mobile Lighthouse performance below 85 (see above).
- The JWT still travels in the socket URL (from Sprint 4).
