# PROGRESS — Dot Logs

> The agent reads this at the **start** of every session and updates it at the **end**.
> This is the source of truth for "what is done". If it is not checked here, assume it is
> NOT done — do not trust memory of previous sessions.

## Current phase

**Phase 0 — Monorepo scaffold** — status: DONE, awaiting owner review before Phase 1

## Last session summary

- Established the docs-as-code system: `docs/{engineering,architecture,domain,flows,
security,operations,templates}/`, each with a `README.md` index, a standard header
  (Status/Last updated/Owner/Reviewers/Related) on every doc, and Mermaid-only diagrams.
- Backfilled truthful current-state docs for Phase 0 (`overview.md`,
  `project-structure.md`, `context-map.md`, `tech-stack.md`, `domain/glossary.md`) and
  Designed-status docs for the two flows/security/ops areas already designed
  (`flows/human-auth.md`, `flows/api-key-and-ingestion.md`, threat model, auth, secrets,
  data classification, deployment, environments, CI/CD) — nothing marked "Implemented"
  beyond what Phase 0 actually built.
- Mirrored the critical agent rules (review gate, PROGRESS.md start/end ritual,
  Documentation Definition of Done, tech-stack accuracy) into `CLAUDE.md` → "How you
  must work"; full detail lives in `docs/engineering/agent-workflow.md`.
- Moved the ADR index out of this file into `docs/adr/README.md` (single source of
  truth); this file now links to it instead of duplicating the table.
- Per-context (`domain/<context>.md`) and per-flow docs not covered above are filled in
  incrementally as each phase lands, using `docs/templates/bounded-context.md` /
  `data-flow.md` — not created ahead of time.

## Open questions / decisions pending

- Frontend hosting: self-host on the VPS via Docker (assumed default) vs Vercel.
  Decide before Phase 8. Owner to confirm.
- Exact log schema fields (level, message, source, timestamp, metadata, …): confirm
  before Phase 6.
- Pepper rotation strategy for API-key HMAC: design when implementing Phase 5.
- `typescript-eslint@8.65.0` (latest stable) only supports `typescript <6.1.0`, so
  `typescript` is pinned to `6.0.3` repo-wide rather than the newly-published `7.x`
  line. Revisit the pin once `typescript-eslint` publishes support for TS 7.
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

See [docs/adr/README.md](./adr/README.md) — canonical ADR index, not duplicated here.
