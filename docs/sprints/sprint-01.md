# Sprint 1 — Accounts, profile, first deploy

**Goal:** a visitor can register with email/password or Google, log in, edit their profile and car, and browse cities and content pages — on a live deployment (Vercel + Render + Neon).

## Issues

### 1. Accounts API: email users, JWT auth, password reset, profile
- `User` logs in by email (no username); profile fields: phone, birth_date, about, avatar, level
- `auth/register`, `auth/login`, `auth/token/refresh` → `{access, refresh, is_new_user}`
- `auth/password/reset` + `auth/password/reset/confirm` (email with a frontend link)
- `GET/PUT/PATCH user` (`IUserProfile`), `GET profiles/{id}` (`IShowUser`)
- Errors as `{"message", "errors"}` everywhere (custom DRF exception handler)

**Done when:** endpoints match `docs/API.md`, tests cover success and failure paths.

### 2. Google sign-in (API)
`auth/google` verifies a Google ID token (`GOOGLE_CLIENT_ID`), creates or links the user.
**Done when:** tested with a mocked Google verifier; works with a real client ID.

### 3. Frontend auth rewrite
- Replace the phone OTP page with email/password login + register, "Sign in with Google"
- Forgot / reset password pages
- Fix the token refresh loop in `fetchRequest` (refresh calling itself on 401)

**Done when:** register → profile → logout → login works against the local API in all three languages.

### 4. Regions & cities
`Region`/`City` with tk/ru/en names, seeded for Turkmenistan's 5 provinces + Ashgabat; `GET cities?search=` (plain array).

### 5. Cars & media storage
- Brand/model seed, `cars/brands`, `cars/models`, `user/car` CRUD, `user/car/photos`
- Cloudinary storage when `CLOUDINARY_URL` is set, local files otherwise

### 6. Content & feedback
Admin-editable logo, terms, about-drivers/passengers, links (+click counter), contacts, meta; `POST feedback`. Fix the frontend's literal `link_id`.

### 7. First deploy
`render.yaml` (Django on Render), Neon Postgres, Vercel for `frontend/`, documented env vars in `docs/DEPLOY.md`.
**Done when:** the live site loads and `/health` is green (needs the account owner to connect Render/Neon/Vercel).
