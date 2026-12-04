# PropHover web app

Next.js App Router + TypeScript app for the PropHover course project. The product surface is the JSON API (`/api/hit-rate`, `/api/watchlist`) used by the Chrome extension. Cold-start, sample data, and the numbered demo (hover, 400s, clients A/B, tests) are in the [root README](../../README.md).

## Prerequisites

Same as CI: **Node.js 20**, **npm 10** (bundled with Node 20), **PostgreSQL 16**. See the [root README](../../README.md#prerequisites).

## Getting Started

Install dependencies and run the development server (from `apps/web`, with `apps/web/.env` already copied from `.env.example`):

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The document title is **PropHover**; the home page is empty on purpose. To run the API **and** rebuild the extension together, use `npm start` from the repo root instead.

```bash
npm test
npm run lint
npm run build
npm run perf
```

`npm test` is the unit-test command (Node test runner). It must be run from `apps/web` and also picks up `apps/extension/tests/**/*.test.ts`. It does not need a database.

### API rate limits

Public API routes use a fixed-window limiter (`src/lib/rateLimit.ts`): keyed by Bearer token when present, otherwise the first `x-forwarded-for` client IP (or a shared fallback). Limits are enforced in-memory in the Node process (expired windows are pruned). **Multiple app instances do not share counters** — use a shared store (e.g. Redis) if you scale horizontally. Over limit: HTTP 429 with `{ "error": "rate_limited" }` and a `Retry-After` header (seconds).

`npm run perf` times sequential `GET /api/hit-rate` calls against the API (Compose on `localhost:3000` after the [root README](../../README.md) setup). It prints p50 / p95 / max versus the 300 ms Stage I target. Snapshot: [docs/performance/hit-rate-response-time.md](../../docs/performance/hit-rate-response-time.md).

## Database (Prisma + Postgres)

The app uses [Prisma](https://www.prisma.io/) against PostgreSQL. Connection string: `DATABASE_URL` in `.env` (see `.env.example`; placeholders only, no real keys).

To run **web + Postgres together** from the repo root (migrate, idempotent demo seed, then the server): `cp .env.example .env` then `docker compose up --build`. Env vars are documented in the [root README](../../README.md). The Chrome extension is still `npm run build` + Load unpacked.

1. Run a local Postgres instance if you are **not** using Compose (Docker example; same image as CI):

```bash
docker run --name prophover-postgres \
  -e POSTGRES_USER=prophover \
  -e POSTGRES_PASSWORD=prophover \
  -e POSTGRES_DB=prophover \
  -p 5432:5432 -d postgres:16
```

2. Copy `apps/web/.env.example` to `apps/web/.env` and set `DATABASE_URL` (host `localhost` when Postgres is published on the host; Compose uses the root `.env` with host `postgres`):

```bash
DATABASE_URL="postgresql://prophover:prophover@localhost:5432/prophover"
```

3. Apply migrations:

```bash
# first-time / local schema changes
npm run db:migrate:dev

# apply existing migrations (empty or production-like DB)
npm run db:migrate
```

Other scripts: `npm run db:generate` (Prisma Client) and `npm run db:studio` (browse tables). `prisma generate` also runs on `npm install` via `postinstall`.

### Demo seed (Kaggle 2025–26 slice)

`players.id` is the dataset’s NBA `personId` (not serial). The demo command reads **only** the committed CSV — no network, no Kaggle login. There is no `npm run seed` script; use `seed:demo` (this also runs `seedTestClients`):

```bash
npm run db:migrate
npm run seed:demo
```

That seeds **every** player in the CSV into Postgres and writes the full name→id map to `apps/extension/data/players.json`. Optional filter: `npm run seed:demo -- --players "Luka Doncic,Austin Reaves"`. Idempotent. After re-seeding, rebuild and **reload the Chrome extension**. Source, licence, and columns: [`data/README.md`](data/README.md).

### Live ESPN import (PH-39)

`npm run import` pulls **final** NBA box scores from ESPN (default window: last two UTC days) and upserts `game_logs` with `source=espn`. Cron/hosting notes: [`docs/ops/game-log-import-cron.md`](../../docs/ops/game-log-import-cron.md).

The same command upserts test **Client A** (`A`) and **Client B** (`B`), client settings (`defaultLastN=10` for both), four dev users (admin + member for each client), and per-user watchlists (Jokic on **admin-a** and **admin-b** when that player is seeded). Passwords are stored hashed (`crypto.scrypt`, per-user salt). Credentials and a curl walkthrough are in the [root README](../../README.md#demo).

Watchlist is **personal per user**. **GET / POST / DELETE** are allowed for both `admin` and `member`, scoped by the session `userId` and `clientId`. Another user's item id (same client or another client) returns 403 and leaves that user's data unchanged. A solo person is a client with one admin user. `GET /api/client/watchlists` lists every user's watchlist in the caller's client (`userId`, `email`, `role`, `items: [{ id, playerId }]`) for **admin**; `GET /api/client/watchlists/trending` returns `[{ playerId, count }]` (count desc, then playerId asc; optional `?limit`, default 10, max 50). **member** gets 403 on both. Watchlist requires a user session (401 if auth is skipped). Identity comes only from the verified token; `X-Client-Id` is ignored (token A + `X-Client-Id: B` still returns A's watchlist).

**GET /api/client-settings** returns `{ clientId, defaultLastN }` (`5` or `10`) for the signed-in user's client; both `admin` and `member` can read. **PATCH /api/client-settings** with `{ defaultLastN: 5 | 10 }` is **admin** only (`member` → 403, setting unchanged). Client identity comes only from the token; `clientId` in the body, query, or `X-Client-Id` is ignored. Seed gives A and B the same default (`10`). When `/api/hit-rate` is called without `lastN`, `handleHitRateRequest` resolves that client's `defaultLastN` once and passes it into the hit-rate module.
