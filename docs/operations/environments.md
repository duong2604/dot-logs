# Environments

> Status: Designed
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [secrets-management](../security/secrets-management.md), [deployment](./deployment.md)

Two environments: **dev** (local machine) and **prod** (the VPS). No staging environment
at this scale.

## Env var matrix

Validated with Zod at boot (Phase 1) — fail fast, no scattered `process.env.X!`. Values
below are **planned**; none of the Phase 2+ rows are consumed by any code yet.

| Variable                | App                     | Dev source                          | Prod source                                | Lands in                                    |
| ----------------------- | ----------------------- | ----------------------------------- | ------------------------------------------ | ------------------------------------------- |
| `NODE_ENV`              | all                     | `.env` (`development`)              | VPS env / compose (`production`)           | Phase 0 (already in `turbo.json` globalEnv) |
| `PORT`                  | api, dashboard, landing | `.env` (3000/3001/4000)             | compose service env                        | Phase 0 (already implemented)               |
| `CLERK_SECRET_KEY`      | api                     | local `.env`                        | GitHub secret → VPS env                    | Phase 2                                     |
| `CLERK_PUBLISHABLE_KEY` | dashboard, landing      | local `.env`                        | build-time env                             | Phase 2                                     |
| `CLERK_JWT_KEY`         | api                     | local `.env` (JWKS/PEM)             | GitHub secret → VPS env                    | Phase 2                                     |
| `DATABASE_URL`          | api                     | local `.env` (Neon dev branch)      | GitHub secret → VPS env (Neon prod branch) | Phase 3                                     |
| `REDIS_URL`             | api                     | local `.env` (docker-compose Redis) | compose internal network                   | Phase 4                                     |
| `API_KEY_PEPPER`        | api                     | local `.env`                        | GitHub secret → VPS env                    | Phase 5                                     |

## Rules

- Every variable above must appear in the relevant app's `.env.example` (names only, no
  values) once its phase lands.
- Prod secrets are never stored as files on the VPS outside the Compose env mechanism —
  see [secrets-management.md](../security/secrets-management.md).
- No staging environment is planned. If one becomes necessary, it needs an ADR (new
  infra, new cost, new deploy target).
