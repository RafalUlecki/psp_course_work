# Game-log import cron (PH-39)

PropHover refreshes NBA box scores from ESPN’s public `site.api.espn.com` endpoints every **three hours** once production hosting exists ([PH-48](https://linear.app/jauniejifinansininkai/issue/PH-48)).

## Command

From `apps/web` (with `DATABASE_URL` and migrations applied):

```bash
npm run import
```

Optional window start (UTC calendar day, inclusive) through today:

```bash
npm run import -- --since 2025-12-01
```

Default `--since` is the **last two UTC days** including today.

### Windows: `fetch failed` / `UNABLE_TO_VERIFY_LEAF_SIGNATURE`

Some PCs cannot verify ESPN HTTPS in **Node** (antivirus SSL inspection, trust store). `curl` may still work. **Local dev only:**

```powershell
cd apps/web
$env:NODE_TLS_REJECT_UNAUTHORIZED = "0"
npm run import
Remove-Item Env:NODE_TLS_REJECT_UNAUTHORIZED -ErrorAction SilentlyContinue
```

Use **`"0"`** to disable verification — **`"1"`** leaves verification on and does not fix TLS errors.

## Planned server cron (Rafal’s host)

When the Docker stack from PH-48 is live, add a **host** crontab entry (UTC):

```cron
0 */3 * * * cd /path/to/hoverate && docker compose run --rm hoverate-web npm run import >> /var/log/hoverate-import.log 2>&1
```

Use the same image and env file as the web container. Inspect output via the cron log or `docker compose` logs.

## Failure hook (PH-62)

Import failures call `onImportFailure` in `apps/web/src/lib/gameLogImport/onImportFailure.ts` (logs only today). PH-62 will wire alerting there. Every run also writes `data_refresh_runs` (success or failure) for `lastUpdatedAt` in the hit-rate API.