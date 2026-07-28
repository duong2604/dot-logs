# PROGRESS — Dot Logs

> The agent reads this at the **start** of every session and updates it at the **end**.
> This is the source of truth for "what is done". If it is not checked here, assume it is
> NOT done — do not trust memory of previous sessions.

## Current phase

**Phase 1 — API contract pipeline + per-app env** — status: DONE, awaiting owner review
before Phase 2

## Last session summary

- Redefined Phase 1's scope from the original "`packages/contracts` (Zod)" plan to an
  OpenAPI-generated contract with no shared DTO package (ADR-0004), plus per-app env
  validation — `apps/api` via `@nestjs/config` + class-validator, the two Next apps via
  t3-env (ADR-0005).
- `apps/api`: typed `/health` (`HealthResponseDto` + `@ApiProperty`), `/docs` served in
  non-production, `pnpm openapi:generate` writes a committed `apps/api/openapi.json`
  without starting the HTTP server, global `ConfigModule` with fail-fast validation
  (`NODE_ENV`, `PORT`).
- `apps/dashboard`: `env.ts` (t3-env, `NEXT_PUBLIC_SERVER_URI`), `codegen` (wired into
  `predev`/`prebuild`) generates `generated/api-types.ts` (gitignored) from the committed
  `openapi.json`; `app/page.tsx` fetches `/health` and renders it through a
  `lib/health.ts` view-model mapper — proved end-to-end via `pnpm build` and a live dev
  server (rendered HTML showed "API is healthy" with the api dev server running).
  `apps/landing` got a skeleton `env.ts` (empty schema) to establish the same convention;
  it has no real env vars yet.
- Corrected every stale `packages/contracts`/"Zod env validation" reference found
  repo-wide (`CLAUDE.md` × 5 spots, `context-map.md`, `coding-conventions.md`,
  `environments.md`, `secrets-management.md`, `tech-stack.md`, `project-structure.md`);
  added a Planned note to `ci-cd.md` for the Phase 8 `openapi.json` staleness check.
- `pnpm build` and `pnpm lint` are green across the whole workspace.

## Open questions / decisions pending

- Frontend hosting: self-host on the VPS via Docker (assumed default) vs Vercel.
  Decide before Phase 8. Owner to confirm.
- Exact log schema fields (level, message, source, timestamp, metadata, …): confirm
  before Phase 6.
- Pepper rotation strategy for API-key HMAC: design when implementing Phase 5.
- `typescript-eslint@8.65.0` (latest stable) only supports `typescript <6.1.0`, so
  `typescript` is pinned to `6.0.3` repo-wide rather than the newly-published `7.x`
  line. Revisit the pin once `typescript-eslint` publishes support for TS 7.
  `openapi-typescript@7.13.0`'s peer dep wants `typescript ^5.x` — same pin, unmet-peer
  warning only, `codegen` runs fine; revisit together.
- lint-staged only runs Prettier on staged files (not `eslint --fix`): ESLint 9+ flat
  config resolves a single config by searching upward from the process's CWD, and git
  hooks run from the repo root where there is no root-level `eslint.config.mjs` — real
  linting is enforced via the separate `pnpm lint` (turbo, per-workspace) gate instead.
- `openapi.json` staleness is enforced by convention/review only until the Phase 8 CI
  check (see `docs/operations/ci-cd.md` → "Planned") lands — regenerate manually via
  `pnpm --filter api openapi:generate` whenever a DTO changes.
- Business DTOs (beyond `/health`) start flowing once Phase 2+ introduces real endpoints;
  the contract pipeline itself is considered proven, not the business surface.

## Phase checklist

- [x] Phase 0 — scaffold (pnpm, turbo, eslint/tsconfig pkgs, husky/commitlint; apps green)
- [x] Phase 1 — API contract pipeline (OpenAPI, ADR-0004) + per-app env validation
      (ADR-0005)
- [ ] Phase 2 — Clerk (2 FE apps) + backend guard (networkless) + `@Public()`
- [ ] Phase 3 — Neon + Drizzle (global DatabaseModule, schema, migrations)
- [ ] Phase 4 — Cache (Redis + LRU) behind a port
- [ ] Phase 5 — api-keys context (flagship, HMAC hashing)
- [ ] Phase 6 — ingestion + LogWriter port + quota
- [ ] Phase 7 — query (CQRS) + dashboard wiring
- [ ] Phase 8 — infra (docker, compose, reverse proxy, CI/CD)
- [ ] Phase 9 — portfolio docs

## Decision log (ADR index)

See [docs/adr/README.md](./adr/README.md) — canonical ADR index, not duplicated here.
