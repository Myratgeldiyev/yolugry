# Sprint 3 — UI audit & responsive fixes

**Goal:** every existing page is usable at 375 / 768 / 1440 px, speaks one language at a time (tk, ru or en), and has the basics of accessibility; shared UI pieces replace copy-pasted markup.

## Issues

1. **Audit** — a headless-Chrome script opens 21 pages (public, passenger, driver) at three widths and reports horizontal overflow, images without `alt`, controls without an accessible name and inputs without a label. Findings and their status: [`docs/BUGS.md`](../BUGS.md).
2. **UI issues from Sprint 2 testing** (#42) — untranslated weekday key, wrong empty-state text, logo skeleton for guests, kebab-case SVG attributes, `/trip/source?id=` links → `/trip/{id}`.
3. **Design tokens & shared components** — tokens in `tailwind.config.ts`, `EmptyState`, `Modal`, `Card`; documented in [`docs/DESIGN.md`](../DESIGN.md).
4. **Translations** — all UI text comes from `messages/{en,tk,ru}.json`; `npm run i18n:check` guards it in CI. API data (city names) and dates follow the page language.
5. **Old tasks** — date label language (223), search icon sizes (227), sticky search background (232).
6. **`set-state-in-effect`** (#12) — 64 violations removed, lint rule back on.

**Done when:** the audit reports no horizontal overflow and no unnamed controls on the audited pages; lint, typecheck, i18n check and build pass in CI.

## Left for later sprints
- Tailwind 4 / Swiper 12 upgrade — #44 (Sprint 7)
- Notification socket for guests, `notifications` 404 — #45 (Sprint 4)
- Contrast on brand orange, generic `alt` texts — #46 (Sprint 7)
- `user/subscription` 404 — endpoint arrives in Sprint 6
