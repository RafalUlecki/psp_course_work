# PropHover extension

Chrome Manifest V3 content script for `https://www.betsson.lt/*`. Full prerequisites, env example, migrate/seed, `npm start`, sample data, and the numbered demo are in the [root README](../../README.md).

## Behaviour

Looks for player-name + line rows (bundled `players.json`) under a points market header containing `taškai` and not `+` (e.g. **Žaidėjo pelnyti taškai**). Hit-rate requests go through the background service worker to `GET /api/hit-rate` with `Authorization: Bearer <token>` when you are signed in. The hover card is a fixed overlay on `document.body` (last-N, venue, line slider, watchlist star).

When you are signed out, the hover card shows a **Sign in** prompt and does not load data. After sign-in, the web app sends the token back to the extension via `externally_connectable` (`chrome.runtime.sendMessage` with `{ type: "prophover:auth-token", token, state }`).

## Sign-in contract (shared with PH-33)

- Extension opens `<WEB_URL>/auth/sign-in?ext=1&state=<random>&extId=<chrome.runtime.id>` in a new tab.
- Web success page calls `chrome.runtime.sendMessage(extId, { type: "prophover:auth-token", token, state })`.
- Background validates origin, message type, and single-use `state` (about 10 minutes), then stores the token in `chrome.storage.local` only.

Configure `VITE_WEB_APP_BASE` and `VITE_HIT_RATE_API_BASE` in `.env` (defaults to `http://localhost:3000` for both).

## Setup

1. From the **repo root**, copy env files, install, migrate, and seed (see the [root README](../../README.md#setup-and-run)). From `apps/web`:

   ```bash
   npm run db:migrate
   npm run seed:demo
   ```

2. Copy `apps/extension/.env.example` to `apps/extension/.env`:

   ```bash
   VITE_HIT_RATE_API_BASE="http://localhost:3000"
   VITE_WEB_APP_BASE="http://localhost:3000"
   ```

3. Run the API and the extension watch build together (repo root):

   ```bash
   npm start
   ```

   Or build the extension once:

   ```bash
   cd apps/extension
   npm run build
   ```

4. Chrome → `chrome://extensions` → Load unpacked → `apps/extension/dist`.

5. Open PropHover **Extension options** to sign in, or use **Sign in** on the hover card when signed out.

6. Open a Betsson NBA event, market **Žaidėjo pelnyti taškai**, hover a seeded player.

Reload the extension after each build and after `seed:demo` (it rewrites `players.json`).

**Note:** End-to-end sign-in needs the PH-33 web auth page on `main`. Options account details use `GET /api/me` when that route is available.

## Dev-only test client picker

Non-production builds show a dashed **Development fallback** fieldset on the options page (Client A / B). It only updates the `clientId` storage key for local tooling and does not replace sign-in.

Unit tests for this package live in `apps/extension/tests/` and run with:

```bash
cd apps/web
npm test
```