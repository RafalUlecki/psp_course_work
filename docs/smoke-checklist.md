# PropHover — end-to-end demo smoke checklist

Rehearse the full course defense demo from a clean machine. Each step is a checkbox with exact commands and what you should see.

**Legend:** **MUST-PASS** = required for the demo · **NICE** = optional but good to show

**Related docs:** [README](../README.md) · [Architecture (LT)](../docs/architekturos-dokumentas.md) · [Auth handoff](../docs/auth-extension-handoff.md)

**Fixture surface:** There is **no** local HTML fixture in the repo. The extension runs only on live **[https://www.betsson.lt/*](https://www.betsson.lt/)** (`apps/extension/manifest.src.json`). Use an NBA event with market **Žaidėjo pelnyti taškai** (player points; header contains `taškai`, not `+`).

Demo logins (after `seed:demo`):

| Email | Password |
|-------|----------|
| `admin-a@prophover.local` | `password-admin-a` |
| `admin-b@prophover.local` | `password-admin-b` |

Default extension/API key in examples: `dev-extension-api-key-change-me` (from `.env.example`).

---

## 1. Environment and backend

### 1.1 Clone **MUST-PASS**

```bash
git clone https://github.com/RafalUlecki/psp_course_work.git
cd psp_course_work
```

**Expected:** Repository on `main` with `apps/web`, `apps/extension`, `docker-compose.yml`.

### 1.2 Root `.env` (Docker path) **MUST-PASS**

```bash
cp .env.example .env
```

Edit `.env`:

| Variable | What to set |
|----------|-------------|
| `DATABASE_URL` | Keep Compose default (`host.docker.internal`) unless you switch to hostname `postgres` |
| `EXTENSION_API_KEY` | Shared secret (e.g. `dev-extension-api-key-change-me`) |
| `EXTENSION_ALLOWED_ORIGINS` | After loading the extension (step 2), set to `chrome-extension://<your-32-char-id>` from `chrome://extensions` → PropHover → **ID** (Details). No `key` in `manifest.src.json`, so the ID is **per machine**. |

**Expected:** `.env` exists; keys match what you will put in `apps/extension/.env`.

### 1.3 Extension `.env` **MUST-PASS**

```bash
cp apps/extension/.env.example apps/extension/.env
```

Set `VITE_EXTENSION_API_KEY` to the **same** value as `EXTENSION_API_KEY`.  
Set `VITE_HIT_RATE_API_BASE` and `VITE_WEB_APP_BASE` to `http://localhost:3000`.

**Expected:** File matches server key and API URL.

### 1.4 Non-Docker path (alternative) **NICE**

If you skip Compose, also copy `apps/web/.env.example` → `apps/web/.env` with:

`DATABASE_URL="postgresql://prophover:prophover@localhost:5432/prophover"`

Run Postgres (e.g. `docker compose up postgres` or the `docker run` one-liner in [README](../README.md)).

### 1.5 Start stack **MUST-PASS**

**Docker (recommended):**

```bash
docker compose up --build
```

**Expected:** Postgres healthy; web logs show `Applying Prisma migrations…`, `Seeding demo data (idempotent)…`, then Next on port **3000**. Entrypoint runs `prisma migrate deploy` + `seed:demo` automatically (`apps/web/docker-entrypoint.sh`).

**Non-Docker:**

```bash
npm install
npm install --prefix apps/web
npm install --prefix apps/extension
cd apps/web && npm run db:migrate && npm run seed:demo && npm run dev
```

**Expected:** API at [http://localhost:3000](http://localhost:3000); title **PropHover**.

### 1.6 After setting extension ID in `.env` **MUST-PASS**

If you edited `EXTENSION_ALLOWED_ORIGINS` **after** first boot:

```bash
docker compose up --build
# or restart `npm run dev` / web container
```

**Expected:** Web process picks up the new origin allowlist.

---

## 2. Build and load extension

### 2.1 Build **MUST-PASS**

```bash
npm install --prefix apps/extension
npm run build --prefix apps/extension
```

**Expected:** Output in `apps/extension/dist/` (`content.js`, `background.js`, `manifest.json`).

### 2.2 Load unpacked **MUST-PASS**

Chrome → `chrome://extensions` → **Developer mode** → **Load unpacked** → `apps/extension/dist`.

Copy the extension **ID** into root `.env` `EXTENSION_ALLOWED_ORIGINS` if not done yet, restart web (§1.6).

**Expected:** PropHover enabled; host permission `http://localhost:3000/*`.

### 2.3 Reload after env or build changes **MUST-PASS**

Chrome → PropHover → **Reload** (after any `npm run build --prefix apps/extension`, `seed:demo`, or `VITE_*` change).

**Expected:** Service worker restarts without errors.

---

## 3. Sign in from the extension

### 3.1 Open options or card sign-in **MUST-PASS**

- **Option A:** PropHover → **Details** → **Extension options** → sign in flow, or  
- **Option B:** On betsson (step 4), hover a prop while signed out → **Sign in**.

**Expected:** New tab opens  
`http://localhost:3000/auth/sign-in?ext=1&state=…&extId=…`  
(see [docs/auth-extension-handoff.md](./auth-extension-handoff.md)).

### 3.2 Web login **MUST-PASS**

Use `admin-a@prophover.local` / `password-admin-a`.

**Expected:** Redirect to `/auth/success`; short success copy; token handed to extension via `chrome.runtime.sendMessage`.

### 3.3 Signed-in state **MUST-PASS**

Return to betsson; hover again.

**Expected:** Card loads data (not “Sign in to see hit rates”). Options page shows profile when `GET /api/me` succeeds.

---

## 4. Fixture page and hover card

### 4.1 Open betsson NBA prop page **MUST-PASS**

[https://www.betsson.lt/](https://www.betsson.lt/) → live NBA event → market **Žaidėjo pelnyti taškai**.

**Expected:** Content script active (rows match names from seeded `apps/extension/data/players.json`, e.g. Jokić / Dončić).

### 4.2 Hover prop **MUST-PASS**

Hover a seeded player row ~1s.

**Expected:** Overlay card (`data-prophover-card`); summary shows hit rate for **last 10** games by default (e.g. “X% over … (7/10)” style via `resolveHitRateCardSummary`).

---

## 5. Card interactions

### 5.1 Line slider **MUST-PASS**

Drag line slider; wait for debounce (~200ms).

**Expected:** Summary recalculates; new `GET /api/hit-rate` (watch Network if needed).

### 5.2 Last 5 / Last 10 **MUST-PASS**

Toggle **5** and **10** (`data-prophover-last-n`).

**Expected:** Percent and hit fraction update (only 5 and 10 exist in UI).

### 5.3 Opponent filter **MUST-PASS**

Use opponent toggles when options appear (`data-prophover-opponent`).

**Expected:** Rate changes vs **All**.

### 5.4 Home / Away **MUST-PASS**

Toggle venue **Home** / **Away** / **All**.

**Expected:** Filtered sample changes or empty state when no games match.

### 5.5 Loading **NICE**

Switch filters quickly.

**Expected:** Brief “Loading…” on summary.

### 5.6 Error state **MUST-PASS**

Pick one:

1. **API down:** `docker compose stop web` (Compose path), hover again → summary **error**.  
2. **API up:** restore with `docker compose start web`.

**Expected:** Error text on card while API unreachable; recovery after web is back.

---

## 6. Watchlist star

### 6.1 Star / unstar **MUST-PASS**

Click watchlist star on card (`WatchlistStar`).

**Expected:** Star toggles; `POST`/`DELETE` `/api/watchlist` succeed when signed in.

---

## 7. Prediction logging

### 7.1 Deduplication hover test **MUST-PASS**

While signed in, hover the **same** prop **3 times**, then change the **line once** (slider).

**Expected:** Exactly **2 rows** in Postgres for your user (same line + Vilnius day deduped).

**Query (Compose):**

```bash
docker compose exec postgres psql -U prophover -d prophover -c \
  "SELECT user_id, player_id, stat, line, shown_date FROM prediction_logs ORDER BY id;"
```

**Query (local Postgres):**

```bash
psql "$DATABASE_URL" -c \
  "SELECT user_id, player_id, stat, line, shown_date FROM prediction_logs ORDER BY id;"
```

(`user_id` is the dev user id, e.g. `dev-admin-a`, not client id.)

---

## 8. Settlement and accuracy

### 8.1 Run settle **MUST-PASS**

```bash
cd apps/web && npm run settle
```

With Compose only (no local `apps/web/.env`), alternatively:

```bash
docker compose exec web npm run settle
```

**Expected:** Console: `Settle complete: settled=… still-pending=…`. Demo seed also inserts sample `prediction_logs` (`seedDemoPredictionLogs.ts`) for offline accuracy demos.

### 8.2 Accuracy page **MUST-PASS**

Open [http://localhost:3000/accuracy](http://localhost:3000/accuracy).

**Expected:** Metrics (accuracy, Brier, calibration buckets) for settled rows; optional date filters on `shown_date`.

### 8.3 API parity **MUST-PASS**

```bash
curl -s 'http://localhost:3000/api/accuracy' | python3 -m json.tool
```

**Expected:** HTTP 200 JSON; headline numbers consistent with the page (same `shown_date` window; page default vs curl both unfiltered unless you pass `?from=&to=`).

---

## 9. Security checks (defense)

Extension routes (`/api/hit-rate`, `/api/watchlist`, `/api/me`, `/api/auth/revoke`) require **Bearer token**, **`X-PropHover-Key`**, and allowed **`Origin`**.

### 9.1 Missing extension key / origin **MUST-PASS**

```bash
TOKEN=$(curl -s http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin-a@prophover.local","password":"password-admin-a"}' \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])')

curl -s -w '\nHTTP %{http_code}\n' \
  'http://localhost:3000/api/hit-rate?playerId=203999&stat=PTS&line=24.5' \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** HTTP **401** and `{"error":"unauthorized"}` (no extension headers).

With key but wrong origin (replace `YOUR_EXT_ID`):

```bash
curl -s -w '\nHTTP %{http_code}\n' \
  'http://localhost:3000/api/hit-rate?playerId=203999&stat=PTS&line=24.5' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'X-PropHover-Key: dev-extension-api-key-change-me' \
  -H 'Origin: chrome-extension://YOUR_EXT_ID'
```

**Expected:** **401** until origin matches `EXTENSION_ALLOWED_ORIGINS`.

### 9.2 Rate limit **MUST-PASS**

`POST /api/auth/login` is capped at **10/minute/IP** (`RATE_LIMIT_AUTH_PER_MIN`).

```bash
for i in $(seq 1 11); do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:3000/api/auth/login \
    -H 'Content-Type: application/json' \
    -d '{"email":"admin-a@prophover.local","password":"wrong"}'
done
```

**Expected:** First 10 return **401** (`invalid_credentials`); **11th** returns **429** with `{"error":"rate_limited"}` and `Retry-After` header.

---

## 10. Quality gates

Run from `apps/web`:

### 10.1 Unit tests **MUST-PASS**

```bash
cd apps/web && npm test
```

**Expected:** All tests pass (includes `apps/extension/tests`).

### 10.2 Lint **MUST-PASS**

```bash
cd apps/web && npm run lint
```

**Expected:** ESLint exits 0.

### 10.3 Production build **MUST-PASS**

```bash
cd apps/web && npm run build
```

**Expected:** `next build` completes without errors.

### 10.4 Perf script **NICE**

Requires API up (`docker compose up`):

```bash
cd apps/web && npm run perf
```

**Expected:** p50/p95 vs 300 ms target; see [docs/performance/hit-rate-response-time.md](./performance/hit-rate-response-time.md).

---

## If something breaks

| Symptom | Likely cause | Fix |
|---------|----------------|-----|
| Extension API always 401 | `EXTENSION_ALLOWED_ORIGINS` wrong or stale web env | Copy exact ID from `chrome://extensions`; restart web/Compose |
| `Could not open sign-in` | Old service worker / build | Reload extension; rebuild; check `VITE_WEB_APP_BASE` |
| Card never appears on betsson | Wrong market or player not in `players.json` | Use **Žaidėjo pelnyti taškai**; rerun `npm run seed:demo` + rebuild extension |
| Empty hit rate everywhere | DB empty / migrations missing | `docker compose up --build` or `npm run db:migrate && npm run seed:demo` |
| `npm run settle` cannot connect | `DATABASE_URL` wrong for host | Use `localhost:5432` in `apps/web/.env` when Postgres is published; or `docker compose exec web npm run settle` |
| Stale hover data after code change | Extension not reloaded | **Reload** unpacked extension after each `npm run build --prefix apps/extension` |
| Rate limit stuck 429 | In-memory limiter in one Node process | Wait ~60s or restart web container |

---

## Out of scope (not on `main`)

- Automated CI run of this checklist  
- Local static HTML fixture URL (demo depends on **betsson.lt**)  
- Committed Chrome extension `key` (IDs stay per-developer)