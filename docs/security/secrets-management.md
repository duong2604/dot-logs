# Secrets Management

> Status: Designed
> Last updated: 2026-07-31 · Owner: Danny · Reviewers: — · Related: ADR-0001, ADR-0009, [threat-model](./threat-model.md), CLAUDE.md (rituals)

## Rule

Secrets never enter git. `.gitignore` excludes `.env` and `.env.*` (except
`.env.example`, which holds variable names only, no values). This is enforced by
convention today; Phase 1's per-app env validation (`@nestjs/config` + class-validator in
`apps/api`, t3-env in the Next apps — ADR-0005) makes missing/malformed secrets fail fast
at boot rather than silently.

## Inventory

| Secret                                                  | Where it lives                                              | Lands in              |
| ------------------------------------------------------- | ----------------------------------------------------------- | --------------------- |
| HMAC pepper (API key hashing)                           | Server-side env var, never in the database                  | Phase 6               |
| Postgres connection string (Neon)                       | Server-side env var                                         | Phase 3 — implemented |
| Clerk secret key / JWKS key                             | Server-side env var (`apps/api`), publishable key in FE env | Phase 4               |
| Redis connection details                                | Server-side env var (internal docker-compose network)       | Phase 5               |
| ClickHouse connection details (URL/user/password/DB)    | Server-side env var (internal docker-compose network)       | Phase 7 — ADR-0009    |
| NATS connection URL                                     | Server-side env var (internal docker-compose network)       | Phase 7 — ADR-0009    |
| GitHub Actions secrets (registry creds, SSH deploy key) | GitHub repo/environment secrets, not files                  | Phase 9               |

## Local development

- `.env.example` documents required variable names per app; real values go in local,
  untracked `.env` files.
- Never paste real secrets into commit messages, ADRs, or docs — use placeholders
  (`<REDACTED>`) if an example is needed.

## CI/CD (Phase 9)

- Secrets used by GitHub Actions (container registry credentials, SSH deploy key) live in
  GitHub repo/environment secrets, injected as env vars at workflow runtime — never
  checked into `.github/workflows/*.yml` as literals.

## Pepper specifics

- The pepper is a single server-side secret shared by all HMAC computations for API
  keys (ADR-0001). It is **not** stored alongside the hashed secrets in Postgres — see
  the trust-boundary reasoning in [threat-model.md](./threat-model.md).
- **Rotation strategy is an open question**, tracked in `docs/PROGRESS.md` → "Open
  questions", to be designed when Phase 6 (`api-keys`) is implemented. Do not invent a
  rotation scheme ahead of that phase.

## What's explicitly not done yet

- No secret manager (Vault, AWS Secrets Manager, etc.) — env vars + GitHub secrets are
  sufficient for a single-VPS deployment at this scale. Revisit only if that assumption
  changes, with an ADR.
