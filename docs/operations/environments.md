# Environments

> Status: Designed
> Last updated: 2026-07-31 · Owner: Danny · Reviewers: — · Related: [secrets-management](../security/secrets-management.md), [deployment](./deployment.md), ADR-0009

Two environments: **dev** (local machine) and **prod** (the VPS). No staging environment
at this scale.

## Env var matrix

Validated per app at boot, fail fast — no scattered `process.env.X!` (ADR-0005).
`apps/api` validates via `@nestjs/config` + a class-validator `EnvironmentVariables`
class; the Next apps validate via t3-env (Zod). `DATABASE_URL` (Phase 3) is implemented;
values below marked **Phase 4+** remain **planned** — none of those rows are consumed by
any code yet.

| Variable                 | App                | Dev source                               | Prod source                                | Lands in                                                   |
| ------------------------ | ------------------ | ---------------------------------------- | ------------------------------------------ | ---------------------------------------------------------- |
| `NODE_ENV`               | api                | `.env` (`development`)                   | VPS env / compose (`production`)           | Phase 0/1 (validated via `EnvironmentVariables`, ADR-0005) |
| `PORT`                   | api                | `.env` (4000)                            | compose service env                        | Phase 0/1 (validated via `EnvironmentVariables`, ADR-0005) |
| `NEXT_PUBLIC_SERVER_URI` | dashboard          | `.env.local` (`http://localhost:4000`)   | build-time env                             | Phase 1 (validated via `env.ts`/t3-env, ADR-0005)          |
| `DATABASE_URL`           | api                | local `.env` (Neon dev branch)           | GitHub secret → VPS env (Neon prod branch) | Phase 3 — implemented                                      |
| `CLERK_SECRET_KEY`       | api                | local `.env`                             | GitHub secret → VPS env                    | Phase 4                                                    |
| `CLERK_PUBLISHABLE_KEY`  | dashboard, landing | local `.env`                             | build-time env                             | Phase 4                                                    |
| `CLERK_JWT_KEY`          | api                | local `.env` (JWKS/PEM)                  | GitHub secret → VPS env                    | Phase 4                                                    |
| `REDIS_URL`              | api                | local `.env` (docker-compose Redis)      | compose internal network                   | Phase 5                                                    |
| `API_KEY_PEPPER`         | api                | local `.env`                             | GitHub secret → VPS env                    | Phase 6                                                    |
| `CLICKHOUSE_URL`         | api                | local `.env` (docker-compose ClickHouse) | compose internal network                   | Phase 7 — ADR-0009                                         |
| `CLICKHOUSE_USER`        | api                | local `.env`                             | GitHub secret → VPS env                    | Phase 7 — ADR-0009                                         |
| `CLICKHOUSE_PASSWORD`    | api                | local `.env`                             | GitHub secret → VPS env                    | Phase 7 — ADR-0009                                         |
| `CLICKHOUSE_DB`          | api                | local `.env`                             | compose internal network                   | Phase 7 — ADR-0009                                         |
| `NATS_URL`               | api                | local `.env` (docker-compose NATS)       | compose internal network                   | Phase 7 — ADR-0009                                         |

## Rules

- Every variable above must appear in the relevant app's `.env.example` (names only, no
  values) once its phase lands.
- Prod secrets are never stored as files on the VPS outside the Compose env mechanism —
  see [secrets-management.md](../security/secrets-management.md).
- No staging environment is planned. If one becomes necessary, it needs an ADR (new
  infra, new cost, new deploy target).

## Local dev vs. build/CI — clean-checkout builds must not require a `.env`

- **Local dev:** copy the relevant app's `.env.example` to `.env.local` (Next apps) or
  `.env` (`apps/api`) and fill in real values. `next dev` / `nest start` validate these
  for real and fail fast if missing/invalid — this is the whole point of ADR-0005.
- **`pnpm build` / CI:** must be green on a clean checkout with **no** `.env`/`.env.local`
  present — required for CI and for any contributor's first clone. The two Next apps'
  `build` script sets `SKIP_ENV_VALIDATION=1` (via `cross-env`, for Windows/POSIX
  portability) before invoking `next build`. `env.ts` reads this into
  `skipValidation: !!process.env.SKIP_ENV_VALIDATION` — when set, t3-env returns raw
  `process.env` without validating, which is safe here because Next only _imports_
  `env.ts` during static page-data collection; it does not execute the actual data-fetch
  at build time for a dynamic route.
- **This flag never reaches a running server.** `dev` and `start` scripts do not set
  `SKIP_ENV_VALIDATION`, so `next dev`/`next start` always validate for real — a
  missing/invalid `NEXT_PUBLIC_SERVER_URI` still fails a real server start.
- `apps/api` has no equivalent escape hatch: its `EnvironmentVariables` class only
  declares `NODE_ENV`/`PORT`, both of which have safe defaults (see
  `src/config/environment-variables.ts`), so its build never needed one.
