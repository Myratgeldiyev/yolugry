# Deploying Yolugry

| Part | Service | Free tier notes |
|---|---|---|
| Frontend (`frontend/`) | **Vercel** | Auto-deploys `main`, preview per PR |
| API (`backend/`) | **Render** web service | Sleeps after 15 min idle (~30 s cold start) |
| Database | **Neon** Postgres | 0.5 GB |
| Redis (Channels) | **Upstash** | Needed from Sprint 4 (real-time); optional before |
| Media | **Cloudinary** | Avatars, car photos, logos |
| Google sign-in | **Google Cloud** OAuth client | Free |

Order matters a little: create the database first, then the API, then the frontend, then point them at each other.

## 1. Neon (database)
1. [neon.tech](https://neon.tech) → New project → region **Frankfurt** (close to Render's).
2. Copy the **connection string** (it ends with `?sslmode=require`). This is `DATABASE_URL`.

## 2. Cloudinary (media)
1. [cloudinary.com](https://cloudinary.com) → sign up → Dashboard.
2. Copy the **API environment variable** `cloudinary://<key>:<secret>@<cloud>`. This is `CLOUDINARY_URL`.

## 3. Google sign-in (optional; the button hides without it)
1. [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → **OAuth consent screen** → External → app name *Yolugry*.
2. **Credentials** → Create credentials → **OAuth client ID** → *Web application*.
3. **Authorized JavaScript origins:** `http://localhost:3000` and your Vercel URL (add it after step 6).
4. Copy the **Client ID**. It is both `GOOGLE_CLIENT_ID` (Render) and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (Vercel).

## 4. Upstash (Redis), optional
The API runs as one process, so notifications work without Redis. Add it before running more than one instance.
[upstash.com](https://upstash.com) → Create Redis database → copy the `rediss://…` URL as `REDIS_URL`.

## 4b. Firebase (push notifications, optional)
Without it, notifications still arrive in the open app over the socket; push adds them when the tab is closed.
1. [console.firebase.google.com](https://console.firebase.google.com) → **Add project** (Analytics not needed).
2. **Project settings → General → Your apps → Web (`</>`)** → register an app. From the config copy `apiKey`, `projectId`, `messagingSenderId`, `appId` into the `NEXT_PUBLIC_FIREBASE_*` variables (step 6).
3. **Project settings → Cloud Messaging → Web Push certificates → Generate key pair** → `NEXT_PUBLIC_FIREBASE_VAPID_KEY`.
4. **Project settings → Service accounts → Generate new private key** → a JSON file. Paste its contents on one line as `FCM_CREDENTIALS` (step 5). Keep the file secret.

## 4c. Stripe (Premium payments, optional)
Without it the Premium page still works with gift cards (the demo seeds the code `YOLUGRY-DEMO`); "Pay with a card" explains that cards are off.
1. [dashboard.stripe.com](https://dashboard.stripe.com) → create an account and stay in **Test mode** (no business details needed).
2. **Developers → API keys** → copy the **Secret key** (`sk_test_…`) as `STRIPE_SECRET_KEY`.
3. After step 5, **Developers → Webhooks → Add endpoint**: URL `https://<service>.onrender.com/api/v1/payment/stripe/webhook`, events `checkout.session.completed` and `checkout.session.expired`. Copy the endpoint's **Signing secret** (`whsec_…`) as `STRIPE_WEBHOOK_SECRET` and redeploy.
4. Try it with card `4242 4242 4242 4242`, any future date and CVC.

Locally: `stripe listen --forward-to localhost:8000/api/v1/payment/stripe/webhook` prints a `whsec_…` secret to use while it runs.

## 5. Render (API)
1. [render.com](https://render.com) → **New → Blueprint** → pick this repository. Render reads `render.yaml`.
2. Fill in the values it asks for:

| Variable | Value |
|---|---|
| `DATABASE_URL` | from Neon, the address with **Connection pooling off** (Django keeps its own connections) |
| `CLOUDINARY_URL` | from Cloudinary |
| `GOOGLE_CLIENT_ID` | from Google (or leave empty) |
| `REDIS_URL` | from Upstash (or leave empty) |
| `FCM_CREDENTIALS` | Firebase service-account JSON on one line (or leave empty) |
| `SENTRY_DSN` | [sentry.io](https://sentry.io) → a Django project → Client Keys (or leave empty) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | from Stripe test mode (or leave empty) |
| `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS` | your Vercel URL, e.g. `https://yolugry.vercel.app` (use a placeholder now, fix after step 6) |
| `DJANGO_SUPERUSER_EMAIL`, `DJANGO_SUPERUSER_PASSWORD` | your admin login, created on first start |
| `EMAIL_URL`, `DEFAULT_FROM_EMAIL` | optional SMTP for password-reset emails; empty logs emails instead |

3. Deploy. When it is live: `https://<service>.onrender.com/health` → `{"status": "ok"}`, admin at `/admin/`, API docs at `/api/docs/`.

## 6. Vercel (frontend)
1. [vercel.com](https://vercel.com) → **Add New → Project** → import this repository.
2. **Root Directory:** `frontend` (the framework is detected as Next.js).
3. Environment variables (type **Config**: Vercel does not allow `NEXT_PUBLIC_` variables as Secrets, because the browser can read them):

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://<service>.onrender.com` |
| `NEXT_PUBLIC_WS_URL` | `wss://<service>.onrender.com` |
| `NEXT_PUBLIC_SITE_URL` | the Vercel URL |
| `NEXT_PUBLIC_SENTRY_DSN` | DSN of a second Sentry project (Browser JavaScript), or leave empty |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | from Google (optional) |
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `_PROJECT_ID`, `_SENDER_ID`, `_APP_ID`, `_VAPID_KEY` | from Firebase (optional, all five or none) |

4. Deploy, then copy the final URL back into Render's `FRONTEND_URL` / `CORS_ALLOWED_ORIGINS` / `CSRF_TRUSTED_ORIGINS` and Google's authorized origins.

## 7. Demo data (optional)
Demo accounts are created the first time someone presses a demo login button. After that the API rebuilds them by itself: the first request after the data is a day old resets it, so upcoming trips never run out. Nothing to set up.

To reset by hand (for example after visitors changed a lot):
1. In Render, copy the generated `DEMO_RESET_TOKEN`.
2. In GitHub → Settings → Secrets and variables → Actions, add `DEMO_RESET_TOKEN` (that value) and `DEMO_API_URL` (`https://<service>.onrender.com`).
3. Run the **Reset demo data** workflow from the Actions tab.

## After deploying
- Live: frontend [yolugry-kukb.vercel.app](https://yolugry-kukb.vercel.app), API [yolugry-api.onrender.com](https://yolugry-api.onrender.com/api/docs/).
- Both services redeploy automatically on every push to `main`.
- Images uploaded to the API come from `res.cloudinary.com`, which `frontend/next.config.mjs` already allows.
- Render's free instance sleeps; the first request after a pause takes ~30 s.
