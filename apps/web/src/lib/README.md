# `apps/web/src/lib` layers

Business logic for the Hoverate web app lives here, grouped by layer.

| Layer | Path | Role |
| --- | --- | --- |
| **platform** | `platform/` | Auth, HTTP helpers, env parsing, Zod utilities, rate limiting |
| **domains** | `domains/` | Tenant rules: hit rate, watchlist, clients, compare, accuracy, … |
| **web** | `web/` | Browser-side API clients, auth UX helpers, marketing copy, design theme |
| **tooling** | `tooling/` | Perf harness, demo seed, ESPN import, refresh-run metadata |

## `platform/auth` layout

| Subfolder | Role |
| --- | --- |
| `handlers/` | Login, register, refresh, revoke request handlers and body parsers |
| `session/` | `requireAuth`, authenticated session helpers, 401/403 HTTP results |
| `token/` | Access/refresh token create, verify, TTL wiring |
| `stores/` | Prisma and in-memory user, token, and register ports |
| `extension/` | Extension API key, origin config, route lists |
| `env/` | Auth-related env parsing, password hash, `assertAuthEnv` |
| `routes/` | Public API route registry and route-guard tests |

Root: `errors.ts`, `constants.ts`, `devUsers.ts` (stable import paths for the rest of the app).

## `web/auth` layout

| Subfolder | Role |
| --- | --- |
| `api/` | `postWebLogin`, `postWebRegister`, `fetchWithAuthToken` |
| `session/` | `finishWebAuthSession` |
| `storage/` | Browser token + extension handoff session keys |
| `handoff/` | Extension sign-in message, target id, handoff resolution |
| `navigation/` | Sign-in URLs, return paths, extension flow query params |
| `schemas/` | Login/register Zod form schemas |
| `types/` | Shared types (e.g. `chromeRuntime`) |

Root: `constants.ts`, `errors.ts`.

## Import rules

- `web/` may import `domains/` and `platform/` and `hoverate/shared/*`.
- `domains/` may import `platform/` and `hoverate/shared/*`. **Must not** import `web/`.
- `platform/` may import `hoverate/shared/*` only (no `domains/` or `web/`).
- Route handlers and React components import from these layers; they do not own business rules.