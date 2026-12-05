# `apps/web/src/lib` layers

Business logic for the Hoverate web app lives here, grouped by layer.

| Layer | Path | Role |
| --- | --- | --- |
| **platform** | `platform/` | Auth, HTTP helpers, env parsing, Zod utilities, rate limiting |
| **domains** | `domains/` | Tenant rules: hit rate, watchlist, clients, compare, accuracy, … |
| **web** | `web/` | Browser-side API clients, auth UX helpers, marketing copy, design theme |
| **tooling** | `tooling/` | Perf harness, demo seed, ESPN import, refresh-run metadata |

## Import rules

- `web/` may import `domains/` and `platform/` and `hoverate/shared/*`.
- `domains/` may import `platform/` and `hoverate/shared/*`. **Must not** import `web/`.
- `platform/` may import `hoverate/shared/*` only (no `domains/` or `web/`).
- Route handlers and React components import from these layers; they do not own business rules.