# Contributing

## Workflow

1. Every change starts from a GitHub Issue in the current sprint milestone.
2. Branch from `main`: `<type>/<issue#>-<short-slug>`, e.g. `feat/14-trip-search`, `fix/31-header-overflow-mobile`.
3. Commit with [Conventional Commits](https://www.conventionalcommits.org/):
   `feat(trips): add search ordering by price`
   Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `perf`, `style`.
   Scopes: `web`, `api`, or a feature area (`auth`, `trips`, `chat`, …).
4. Open a PR into `main` with `Closes #<issue>` in the body.
5. CI must be green. Squash-merge, delete the branch.

## Labels

| Label | Meaning |
|---|---|
| `frontend` / `backend` / `infra` / `docs` | Area |
| `feature` / `bug` / `chore` | Type |
| `responsive` | Layout bug at a specific screen width |
| `i18n` | Translation work |
| `priority:high` | Blocks a demo flow |

## Local setup

```bash
cp .env.example .env
docker compose up
# frontend: http://localhost:3000
# backend:  http://localhost:8000/api/docs/
```

**Tip (macOS):** `next dev` inside Docker is slow (first page compile can take a minute) and occasionally serves a stale parse after an edit. For frontend work, run only the backend services in Docker (`docker compose up db redis backend`) and the frontend natively (`cd frontend && npm run dev`).

Postgres and Redis are also published on the host at ports **5442** and **6389** (uncommon on purpose, so they don't clash with a local Postgres/Redis). Change them in `.env` with `POSTGRES_HOST_PORT` / `REDIS_HOST_PORT`.

Without Docker:

```bash
# backend
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements/dev.txt
python manage.py migrate && python manage.py runserver

# frontend
cd frontend && npm install && npm run dev
```

## Definition of done

- Tests added or updated (backend endpoints always have tests)
- Lint and type check pass
- UI changes checked at 375 px, 768 px and 1440 px
- New strings translated in `tk`, `ru`, `en`
- Docs updated if the API contract changed (`docs/API.md`)
