# UnitFinder

A small full-stack monorepo: a **Python (FastAPI)** API and a **React + TypeScript** web app for searching real-estate units and registering buyer interest. Built as a showcase of how I set up a polyglot repo end to end: typed contract between back end and front end, tests on both sides, and CI that catches drift.

![UnitFinder](docs/screenshot.png)

## What's inside

```
apps/
  api/   FastAPI · SQLAlchemy 2 · Pydantic v2 · pytest · ruff · uv
  web/   React 19 · Vite · TanStack Query · openapi-fetch · Vitest · Testing Library
```

**API** (`apps/api`)
- `GET /api/units`: filter by project, type, bedrooms, price range and status; sort; paginate.
- `GET /api/units/{id}`, `GET /api/projects` (available units and starting price per project, one aggregate query).
- `POST /api/units/{id}/leads`: register interest. Validated (name, phone format, optional email), rejects sold units with `409`, and is **idempotent**: a double-submit returns the original lead (`200`) instead of creating a duplicate, backed by a unique constraint so it also holds under concurrent requests.
- Deterministic seed data (fictional projects) so demos and tests are reproducible.

**Web** (`apps/web`)
- Filters, sorting and pagination with cached, non-flickering page transitions.
- Register-interest dialog with client-side validation that mirrors the API rules.
- English / Arabic switch with full right-to-left layout and locale-aware EGP formatting.

**The contract**
FastAPI's OpenAPI schema is exported to `apps/api/openapi.json`, and the web app's types are generated from it (`apps/web/src/api/schema.d.ts`). The fetch client is fully typed, so if the API changes a field the front end stops compiling. CI regenerates both files and fails if either is out of date.

## Run it

Needs Node 22+, pnpm and [uv](https://docs.astral.sh/uv/).

```bash
pnpm bootstrap   # install JS and Python deps
pnpm dev         # API on :8000 (seeded), web on :5173
```

API docs: http://localhost:8000/docs

Other scripts:

| Command | What it does |
| --- | --- |
| `pnpm test` | pytest + Vitest |
| `pnpm lint` | ruff + tsc |
| `pnpm contract` | re-export OpenAPI and regenerate web types |
| `pnpm build` | production build of the web app |

API only, in Docker: `docker compose up --build`.

## Design notes

- **Why a generated client instead of hand-written types?** The API is the source of truth; hand-copied types drift silently. Generating them turns a breaking change into a compile error in the same PR.
- **Why idempotent lead creation?** Lead forms get double-clicked and retried on flaky mobile networks. Sales teams calling the same buyer twice is a real cost.
- **Why SQLite?** Zero setup for a demo. The engine URL is configurable (`UNITFINDER_DATABASE_URL`) and nothing is SQLite-specific, so Postgres is a config change.
