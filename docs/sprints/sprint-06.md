# Sprint 6 — Premium & verification

**Goal:** a driver can buy Premium with a (test) card or a gift card and gets something real for it; anyone can prove who they are with a passport, and drivers with a license, checked by a person.

## Issues

1. **Premium** (#57) — plans (monthly, yearly; translated, seeded by a migration and editable in the admin), subscriptions whose periods follow each other, Stripe Checkout in payment mode over plain HTTPS (no SDK). The signed `checkout.session.completed` webhook activates Premium and is safe to receive twice. Without `STRIPE_SECRET_KEY` card payments answer 503 and the page points to gift cards.
2. **What Premium does** (#57) — no monthly trip limit, `is_premium` on profiles and trip drivers, and Premium drivers first among same-day trips in search.
3. **Gift cards** (#57) — single-use or shared codes that grant one plan period; once per user.
4. **Document verification** (#58) — passport (photo page + selfie) and driver license (front, back, selfie) uploads; one pending document per kind, a new upload only after a rejection. Review in the Django admin with the photos shown inline; rejecting needs a reason; both outcomes notify the user. "Verified" means a verified passport.
5. **Private photos** (#58) — documents live in their own storage: a folder outside public media locally, Cloudinary authenticated delivery (signed URLs) in production. Only staff can open them, through the admin; the API never returns their URLs.
6. **Web** (#59) — Premium page with plan tabs and the Stripe redirect, a return page that waits for the webhook, a cancel page, a working gift card form, the bank picker removed. License page follows the server status and shows the rejection reason with a retry; new passport page and sidebar link. Verified and Premium badges next to driver names on trip cards, the trip page and profiles.
7. **Demo** — every other demo driver is Premium, most demo users are verified, the demo passenger is not (to try the upload), and the shared code `YOLUGRY-DEMO` turns Premium on.

**Done when:** a paid Checkout session or a gift card turns Premium on and its three effects show; an uploaded document can be approved or rejected in the admin and the user sees the result; document photos are not reachable without a staff login; pytest, lint, typecheck, i18n check and build pass.

Checked by hand on local uvicorn + `next dev`: the card button without Stripe keys shows the gift card message, the demo code turned Premium on (banner, sidebar card, 30 days), a passport upload went to pending, a rejection showed its reason and "Try again", and the photos are not served under `/media/`.

## Left for later
- A real Stripe test payment end to end needs the user's Stripe keys (`DEPLOY.md` § 4c); the Checkout call and the webhook are covered by tests with a fake Stripe.
- Premium does not renew by itself: each payment buys one period (simpler to demo, no card stored).
- No notification before Premium runs out.
- Seeded demo documents have no photos, so their admin page shows none.
