# PROGRESS — Dot Logs

> The agent reads this at the **start** of every session and updates it at the **end**.
> This is the source of truth for "what is done". If it is not checked here, assume it is
> NOT done — do not trust memory of previous sessions.

## Current phase

**Phase 0 — Monorepo scaffold** — status: NOT STARTED

## Last session summary

- Project initialized with guardrail docs (CLAUDE.md, PROGRESS.md, ADRs). No code yet.

## Open questions / decisions pending

- Frontend hosting: self-host on the VPS via Docker (assumed default) vs Vercel.
  Decide before Phase 8. Owner to confirm.
- Exact log schema fields (level, message, source, timestamp, metadata, …): confirm
  before Phase 6.
- Pepper rotation strategy for API-key HMAC: design when implementing Phase 5.

## Phase checklist

- [ ] Phase 0 — scaffold (pnpm, turbo, eslint/tsconfig pkgs, husky/commitlint; apps green)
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
