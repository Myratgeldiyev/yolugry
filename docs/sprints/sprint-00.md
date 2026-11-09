# Sprint 0 — Foundation

**Goal:** a clean monorepo where `docker compose up` starts an upgraded frontend and an empty-but-healthy Django API, with CI on every PR and nothing left from the previous company's infrastructure.

## Issues

### 1. Planning docs
PRD, ARCHITECTURE, API contract, ROADMAP, CONTRIBUTING, this file.
**Done when:** merged to `main`, linked from README.

### 2. Remove previous company's config
- Delete `.github/workflows/deploy.yml` (SSH deploy to old server) and `pm2.config.js`
- Remove the hard-coded Firebase web config and old service worker config (re-added with a new project in Sprint 4)
- Remove Sentry DSN / org / project (re-added with an own project in Sprint 7)
- Remove `sentry-example-page` and `api/sentry-example-api`
- Remove unused or stray files in `public/` (`backend.pdf`, `turkmenistan.htm`, duplicates such as `next copy.svg`)

**Done when:** `grep -r "yolugry.com\|aefa6\|sentry.io"` returns nothing in source.

### 3. Move Next.js app into `frontend/`
Use `git mv` so file history is kept. Update paths in configs.
**Done when:** `cd frontend && npm run build` passes.

### 4. Upgrade frontend dependencies
Next.js, React, next-intl, eslint config, and other outdated packages to the latest stable versions. Follow the official codemods. Remove unused dependencies (`i18n`, `@types/firebase`, …).
**Done when:** `npm run build` and `npm run lint` pass with no new warnings; app renders home, search and login pages.

### 5. Environment-based API/WS URLs
Replace every `process.env.NEXT_PUBLIC_BASE_IP` + hard-coded `api(-dev).yolugry.com` / `wss://…` with `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WS_URL` through one helper.
**Done when:** a single `frontend/.env.example` documents them, no host is hard-coded.

### 6. Django skeleton
`backend/` with `config/settings/{base,dev,prod}.py`, `apps/` layout from ARCHITECTURE.md, DRF, simplejwt, drf-spectacular, corsheaders, channels, django-environ, ruff, pytest. Endpoints: `/health`, `/api/schema/`, `/api/docs/`, `/admin/`.
**Done when:** `pytest` passes, `/health` returns `{"status": "ok"}`.

### 7. Docker Compose
Services: `db` (postgres:16), `redis` (redis:7), `backend` (runs migrations, then the ASGI server), `frontend` (`next dev`). Root `.env.example`.
**Done when:** `docker compose up` brings everything up; frontend can call `/health`.

### 8. CI
GitHub Actions workflow on pull requests and `main`:
- backend: ruff, pytest with coverage
- frontend: lint, type check, build

**Done when:** a PR shows green checks.
