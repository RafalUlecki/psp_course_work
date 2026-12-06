# Repository structure (Hoverate)

Monorepo layout for defense and onboarding. Detail: [`apps/web/src/lib/README.md`](../apps/web/src/lib/README.md).

## Apps

| Path | Purpose |
| --- | --- |
| [`apps/web`](../apps/web) | Next.js API + marketing/watchlist/compare UI, Prisma → Postgres |
| [`apps/extension`](../apps/extension) | Chrome MV3 content script (`lineHover` overlay, hit-rate card) |
| [`shared/`](../shared) | Cross-app types and rules (`hitRate/isHit`, design tokens, API paths) |

Root package name: **`hoverate`**. Shared imports: `hoverate/shared/<path>`.

## Web `src/lib` layers

```mermaid
flowchart TB
  subgraph webLib [apps/web/src/lib]
    Platform[platform]
    Domains[domains]
    WebLayer[web]
    Tooling[tooling]
  end
  Shared[shared]
  Domains --> Platform
  Domains --> Shared
  WebLayer --> Domains
  WebLayer --> Platform
  Tooling --> Domains
  Platform --> Shared
```

| Bounded context | Folder | Main ports / entrypoints |
| --- | --- | --- |
| Hit rate | `domains/hitRate/` | `getHitRate`, `handleHitRateRequest`, `GameLogLoader` |
| Game logs | `domains/gameLogs/` | `getGameLogsByPlayerId` |
| Watchlist | `domains/watchlist/` | `WatchlistStore`, `handleWatchlistRequest` |
| User preferences | `domains/userPreferences/` | `UserPreferencesStore`, `defaultLastN` |
| Auth (server) | `platform/auth/` (`handlers/`, `session/`, `token/`, `stores/`, `extension/`, `env/`, `routes/`; root: `errors`, `constants`) | `requireAuth`, token stores |
| HTTP | `platform/http/` | `jsonHttpResult`, `extensionApiRoute` |
| Browser API | `web/api/`, `web/auth/` | `fetchJsonWithAuth`, login/register helpers |
| Demo data / import | `tooling/demoSeed/`, `tooling/gameLogImport/` | CSV seed, ESPN import |
| Performance | `tooling/perf/` (`cli/`, `auth/`, `request/`, `measure/`, `report/`) | `npm run perf` harness |

## Dependency rules

- **domains** must not import **web**.
- **platform** must not import **domains** or **web**.
- Routes (`app/api/**`) and UI (`app/_features/**`) stay thin; call into `src/lib`.