# PROGRESS — Dot Logs

> The agent reads this at the **start** of every session and updates it at the **end**.
> This is the source of truth for "what is done". If it is not checked here, assume it is
> NOT done — do not trust memory of previous sessions.

## Current phase

**Phase 0 — Monorepo scaffold** — status: DONE, awaiting owner review before Phase 1

## Last session summary

- Scaffolded the full monorepo: pnpm workspaces + Turborepo, `packages/typescript-config`
  and `packages/eslint-config` (flat config, TS strict), empty-but-buildable
  `apps/landing` (port 3000) + `apps/dashboard` (port 3001) (Next.js 16 App Router
  placeholders) and `apps/api` (port 4000, NestJS 11 with a single `GET /health` route,
  express adapter, no business logic).
- Wired husky + commitlint (Conventional Commits) + lint-staged (Prettier on staged
  files), `.editorconfig`, `.npmrc`, `.gitignore`, conventions borrowed from
  vndevteam/nestjs-turbo.
- `pnpm install`, `pnpm build`, `pnpm lint` all verified green from a clean state
  (removed `node_modules`/build outputs and re-ran). Smoke-tested the compiled API:
  `GET /health` → `200 {"status":"ok"}`.
- Deliberate deviations from the reference repo (see Open questions for why): pinned
  `typescript` to `6.0.3` instead of the newly-released `7.x` line, kept full
  `strict`/`strictNullChecks` in `typescript-config/nestjs.json` (CLAUDE.md bans `any`
  in domain/application layers — no reason to relax strictness project-wide), dropped
  the reference's pre-push branch-naming hook (repo doesn't use that branch workflow),
  and used the plain `tsc` Nest builder (no SWC) to keep Phase 0 dependencies minimal.

## Open questions / decisions pending

- Frontend hosting: self-host on the VPS via Docker (assumed default) vs Vercel.
  Decide before Phase 8. Owner to confirm.
- Exact log schema fields (level, message, source, timestamp, metadata, …): confirm
  before Phase 6.
- Pepper rotation strategy for API-key HMAC: design when implementing Phase 5.
- `typescript-eslint@8.65.0` (latest stable) only supports `typescript <6.1.0`, so
  `typescript` is pinned to `6.0.3` repo-wide rather than the newly-published `7.x`
  line. Revisit the pin once `typescript-eslint` publishes support for TS 7.
- ADR docs (`0000-template.md`, `0001`–`0003`) currently live directly under `docs/`,
  not `docs/adr/` as the target layout in CLAUDE.md describes. Not touched this
  session (out of scope for Phase 0) — worth a quick move before Phase 9 docs pass.
- lint-staged only runs Prettier on staged files (not `eslint --fix`): ESLint 9+ flat
  config resolves a single config by searching upward from the process's CWD, and git
  hooks run from the repo root where there is no root-level `eslint.config.mjs` — real
  linting is enforced via the separate `pnpm lint` (turbo, per-workspace) gate instead.

## Phase checklist

- [x] Phase 0 — scaffold (pnpm, turbo, eslint/tsconfig pkgs, husky/commitlint; apps green)
- [ ] Phase 1 — contracts (Zod) + env validation
- [ ] Phase 2 — Clerk (2 FE apps) + backend guard (networkless) + `@Public()`
- [ ] Phase 3 — Neon + Drizzle (global DatabaseModule, schema, migrations)
- [ ] Phase 4 — Cache (Redis + LRU) behind a port
- [ ] Phase 5 — api-keys context (flagship, HMAC hashing)
- [ ] Phase 6 — ingestion + LogWriter port + quota
- [ ] Phase 7 — query (CQRS) + dashboard wiring
- [ ] Phase 8 — infra (docker, compose, reverse proxy, CI/CD)
- [ ] Phase 9 — portfolio docs

## Decision log (ADR index)

- ADR-0001 — API key hashing: HMAC-SHA256, not argon2 — accepted
- ADR-0002 — Own the API-key primitive vs Clerk machine tokens — accepted
- ADR-0003 — Self-host Redis in docker-compose vs Upstash — accepted

<!-- Add new ADRs here as they are written. -->
