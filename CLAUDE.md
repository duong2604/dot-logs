# CLAUDE.md — Dot Logs

Agent operating manual + project memory. **Read this file fully before doing anything**,
then read `docs/PROGRESS.md` to see where we are. Do not rely on memory of past sessions —
the source of truth for "what is done" is `docs/PROGRESS.md`.

## What we're building

Dot Logs — a small-scale log monitoring SaaS (a lightweight Datadog / Sentry). This is a
**portfolio project**: the quality of the architecture and the decision records matters
more than feature count.

**MVP scope: logs only** (ingest → store → query/search). No metrics, no error-grouping
in the MVP. Do not add out-of-scope signals without an ADR.

## How you (the agent) must work — rituals

1. **Start of every session:** read this file, then `docs/PROGRESS.md`.
2. **Work one phase/task at a time** (see Roadmap). Do NOT jump ahead or scaffold future work.
3. **Review gate:** for EVERY phase/task, propose a plan (scope, files touched, docs
   impacted, blast radius) and STOP for owner approval before writing code or docs.
4. **Start of task:** mark it in-progress in `docs/PROGRESS.md`.
5. **End of every session/task:** update `docs/PROGRESS.md` — tick done items, write a
   3–5 line summary, list open questions.
6. **Documentation Definition of Done** — a task is not done until the relevant docs are
   updated in the SAME commit:
   - structure change → `docs/architecture/project-structure.md`
   - flow change → the relevant `docs/flows/*.md`
   - new domain concept → `docs/domain/glossary.md` or the relevant bounded-context doc
   - significant/irreversible decision → new ADR in `docs/adr/` (see `docs/adr/README.md`)
   - dependency/stack change → `docs/architecture/tech-stack.md` + this file's
     "Pinned versions" + an ADR
   - auth/secrets/deploy change → `docs/security/*.md` or `docs/operations/*.md`

   Full detail: `docs/engineering/agent-workflow.md`.

7. **Small, phase-scoped commits.** Conventional Commits. Never commit secrets or `.env`.
8. **If a request conflicts with the rules or decisions below, STOP and ask.** Do not
   silently deviate.

## Non-negotiable decisions (the "don't go off track" list)

These are settled. Do not re-litigate without writing a new ADR that supersedes.

- **API key hashing = HMAC-SHA256 + a server-side pepper, NOT argon2.** API keys are
  256-bit random (high entropy); slow password hashing is the wrong tool on the hot ingest
  path. See ADR-0001.
- **We own the API-key primitive** (issuance + verification), not Clerk machine tokens.
  See ADR-0002.
- **Redis is self-hosted** in docker-compose next to the API (co-location), not Upstash.
  ioredis over TCP (long-running server). See ADR-0003. No `ioredis` import outside
  `redis/redis.module.ts` and `platform/cache/redis-cache.adapter.ts` — enforced by the
  `dependency-cruiser` `ioredis-boundary` rule. Every other consumer caches through
  `platform.CachePort`, never the raw client. See ADR-0011 (cache-aside tenant resolution).
- **Clerk** for human auth (dashboard/landing). The backend verifies the Clerk JWT
  **networkless** via `jwtKey` (JWKS / PEM public key) — never a network call per request.
  Add a `@Public()` decorator + `Reflector` so public routes skip the Clerk guard.
- **Drizzle** ORM with **versioned migrations** (`drizzle-kit generate` + `migrate`).
  `push` is dev-only, never prod.
- **OpenAPI-generated contract, no shared DTO package (ADR-0004).** `apps/api` owns DTOs
  (class-validator + `@nestjs/swagger` `@ApiProperty`) and is the source of truth; it emits
  a committed `openapi.json`. Each Next app generates its own types from `openapi.json`
  (`openapi-typescript`) and builds internal view models on top — FE owns FE interfaces,
  BE owns BE DTOs.
- **Env is validated per-app at boot, fail-fast (ADR-0005).** Next apps validate via t3-env
  (Zod); `apps/api` validates via `@nestjs/config` + a class-validator
  `EnvironmentVariables` class. No scattered `process.env.X!`.
- **`packages/shared` does not exist yet (YAGNI).** Reserved for the first genuinely
  shared **framework-agnostic runtime value** (e.g. `API_KEY_HEADER`, `LOG_LEVELS`
  constants/enums) — never DTOs, interfaces, or framework code. Do not create it ahead of
  that need.
- **Tenancy: ownership key is `tenantId`, never `userId` (ADR-0006).** Every resource
  (API keys, logs, quota) belongs to a tenant (workspace). Each user is auto-provisioned a
  personal, single-member tenant on first auth. `userId` is kept only for audit ("who
  acted"), never as an ownership/filter key.
- **Only the identity-resolving guard (`iam` context) may touch Clerk user/org concepts.**
  No other bounded context imports Clerk types or calls Clerk directly — every other
  context consumes the resolved `AuthContext { tenantId, userId, role }` only.
- **All data queries filter by `tenantId`.** A handler that filters by `userId` instead is
  a bug, not a style choice — see ADR-0006.

## DDD rules

Full policy (adopt / adopt-when-needed / skip, with reactivation triggers) lives in
`docs/engineering/architecture-standard.md` (ADR-0008) — this section is the short,
non-negotiable baseline every context follows from day one.

- One module per **bounded context**: `iam`, `api-keys`, `ingestion`, `query`, `quota`.
- Each context has 4 layers with a strict **dependency rule: dependencies point INWARD**.
  - `domain/` — entities, value objects (when a context needs them), and **ports**
    (repository/service interfaces). Depends on NOTHING (no Nest, no Drizzle, no crypto).
  - `application/` — one application service per use case. Orchestrates the domain via
    ports. Plain injectable services, not a CQRS command/query bus — see
    architecture-standard.md for when a bus would be reactivated.
  - `infrastructure/` — adapters implementing ports (Drizzle repos, HMAC hasher, Redis
    cache, Clerk client, key generator).
  - `interface/` — controllers, guards, request/response DTOs (class-validator +
    `@nestjs/swagger` — these DTOs are the source of truth for the generated OpenAPI
    contract, see ADR-0004).
- **No anemic models.** Behaviour and invariants live in the domain (entity/aggregate
  methods), not in services. A domain object that is only getters/setters is a bug.
- **Value objects, aggregates, and a domain service** for set-based invariants are adopted
  where a context actually has that shape of complexity — currently that's `api-keys`
  (Phase 6): `KeyPrefix`/`HashedSecret` VOs, `ApiKey` as the flagship aggregate, a domain
  service for "max 5 keys/owner". Other contexts (`iam` today) stay plain entities until
  they earn the same complexity.
- Cross-context communication stays a deep-import boundary today (no context calls
  another's internals) — enforced by `dependency-cruiser`. Domain events + a dispatcher
  are reactivated the first time a real cross-aggregate reaction exists (see
  architecture-standard.md); none exists yet, so none is wired up.

### Context-specific modeling notes (learned decisions — do NOT "fix" these)

- `LogEntry` is an **immutable append-only record, NOT an aggregate.** The richness lives in
  `Quota` / validation, not in the log itself. Don't turn it into a mutable aggregate.
- `ApiKeyUsed` (last-used tracking) is **NOT a domain event** — it is too high-frequency.
  Handle via Redis + LRU cache and **batched** DB writes.
- "Max 5 API keys per owner" is a **set-based invariant** → enforce with a domain service +
  `repository.countActiveByOwner()`, or a `UserApiKeys` aggregate. It cannot be enforced
  inside a single `ApiKey` instance.

## Stack

- Monorepo: pnpm workspaces + Turborepo.
- Frontend: Next.js (App Router) ×2 — `apps/dashboard` (admin), `apps/landing` (marketing).
  TanStack Query for server state. Clerk for auth.
- Backend: NestJS — `apps/api`. `@nestjs/cqrs`, Drizzle, ioredis.
- Data: Postgres (Neon) via Drizzle — tenancy/api-keys/quota metadata. ClickHouse — log
  event storage (`LowCardinality` on level/app/env), behind a `LogWriter` port (ADR-0009).
  Redis (self-hosted) — cache. NATS JetStream — durable async ingest transport
  (ADR-0009), self-hosted in docker-compose next to the API.
- Deploy: single VPS, Docker Compose (api + dashboard + landing + redis + reverse proxy),
  CI/CD via GitHub Actions → GHCR → SSH deploy.

## Pinned versions & runtime

- Runtime: Node 22 LTS, pnpm 11.10.0, turbo 2.10.7
- Lang/lint: typescript 6.0.3, eslint 10.8.0, typescript-eslint 8.65.0
- Frontend: next 16.2.12, react / react-dom 19.2.8
- Backend: @nestjs/* 11.1.28 (cli 11.0.24), rxjs 7.8.2, reflect-metadata 0.2.2
- Design system (`packages/ui`): tailwindcss 4.3.3, @tailwindcss/postcss 4.3.3,
  tw-animate-css, @radix-ui/react-* (dialog, alert-dialog, dropdown-menu, select, tabs,
  tooltip, label, separator, avatar, slot), class-variance-authority, clsx, tailwind-merge,
  lucide-react, next-themes, sonner — see tech-stack.md for exact versions
- Database (`apps/api`): drizzle-orm 0.45.2, drizzle-kit 0.31.10,
  @neondatabase/serverless 1.1.0, ws 8.21.1 (neon-serverless driver, ADR-0007), dotenv
  17.4.2 (drizzle.config.ts only)
- Architecture lint (`apps/api`): dependency-cruiser 18.1.0 — enforces the DDD layering
  rule (ADR-0008), run via `depcruise`
- Frontend auth (`apps/dashboard`): @clerk/nextjs 7.6.3
- Backend auth (`apps/api`): @clerk/backend 3.14.0
- Cache (`apps/api`): ioredis 5.11.1 (ADR-0003, ADR-0011)
- To be recorded when added: @tanstack/react-query, ClickHouse client, NATS client
  (ADR-0009)

Rule: no major version bumps without an ADR.

## Monorepo layout (target)

```
apps/
  landing/        # Next.js marketing site
  dashboard/      # Next.js admin dashboard
  api/            # NestJS backend (bounded contexts inside src/modules)
packages/
  shared/         # (not yet created, YAGNI) framework-agnostic constants/enums only —
                  # never DTOs/interfaces, see ADR-0004
  sdk/            # @dotlogs/sdk — client SDK customers embed to send logs
  ui/             # shared React components
  nest-common/    # shared NestJS building blocks (base classes, decorators, filters)
  eslint-config/
  typescript-config/
docs/
  README.md       # docs-as-code index
  adr/            # architecture decision records
  engineering/    # documentation standard, agent workflow, coding & git conventions
  architecture/   # overview, project structure, context map, tech stack
  domain/         # glossary + per-bounded-context docs
  flows/          # business + code-execution flow docs
  security/       # threat model, auth, secrets, data classification
  operations/     # deployment, environments, CI/CD, runbooks
  templates/      # ADR/feature-design/data-flow/bounded-context/runbook templates
  PROGRESS.md     # living state tracker
CLAUDE.md         # this file
.docker/ .github/workflows/
```

## Roadmap (phases — each has a Definition of Done)

Re-sequenced after Phase 1: the UI shell is built before auth/data so every later phase
wires real data into an already-designed interface, instead of designing UI and logic at
the same time. Standing preference — keep building this way: UI shell first, then wire
each feature's real data into the existing UI as its phase lands.

- **Phase 0 — Monorepo scaffold:** pnpm + turbo + eslint/tsconfig packages + husky /
  commitlint / lint-staged; empty apps build & lint green.
- **Phase 1 — API contract pipeline + per-app env:** OpenAPI-generated contract
  (`apps/api` → `openapi.json` → FE codegen), per-app env validation (`api`:
  `@nestjs/config` + class-validator; Next apps: t3-env). See ADR-0004, ADR-0005.
- **Phase 2 — UI foundation:** `packages/ui` design system (Tailwind + shadcn/ui/Radix),
  landing marketing page, dashboard app shell + key pages (Overview, API keys, Logs,
  Settings, static `/sign-in`/`/sign-up`) — all static, mock/view-model data, no auth, no
  API calls. Tenancy model recorded in ADR-0006.
- **Phase 3 — DB:** Neon + Drizzle; global `DatabaseModule`, `tenants`/`memberships`
  domain schema, versioned migrations, `TenantRepository`/`MembershipRepository` ports +
  adapters (ADR-0006, ADR-0007).
- **Phase 4 — Auth:** Clerk on both FE apps + backend `ClerkAuthGuard` (networkless) +
  `@Public()` decorator; the guard lazy-provisions a personal tenant + membership (via the
  Phase 3 repositories) on first auth and exposes `AuthContext { tenantId, userId, role }`
  (ADR-0006).
- **Phase 5 — Cache:** Redis + LRU behind a `Cache` port.
- **Phase 6 — `api-keys` context (flagship):** full DDD (VOs, aggregate, domain service —
  see architecture-standard.md), tenant-scoped, HMAC hashing, create/list/revoke/regenerate,
  API-key auth guard. Best test coverage in the repo.
- **Phase 7 — `ingestion` context** (ADR-0009), split into two sprints:
  - **7a — Ingest infra & SDK:** ClickHouse client + schema (`LowCardinality` on
    level/app/env), NATS JetStream (dev docker-compose), `packages/sdk`
    (`@dotlogs/sdk`: info/error/warn → POST ingest API).
  - **7b — Ingest pipeline:** ingest endpoint (publishes to JetStream) → Log Workers
    (consume, batch ~5s, idempotent/at-least-once dedup) → `LogWriter` port →
    ClickHouse; quota checked in the guard (cache-first).
  - **Docs DoD (in addition to the standard list above):** also update
    `architecture/project-structure.md`, `architecture/data-model.md` (real ClickHouse
    schema), `security/threat-model.md` (NATS/ClickHouse/ingest trust boundaries),
    `operations/runbooks/` (ClickHouse restore, NATS replay), `operations/ci-cd.md`.
- **Phase 8 — `query` context:** CQS read side (queries read ClickHouse directly,
  bypassing the domain — no `@nestjs/cqrs` bus, see architecture-standard.md); wire live
  data into the Logs/API-keys UI built in Phase 2 (TanStack Query). Also stands up the
  **SSE Gateway** (`LogBroadcaster` port; `text/event-stream`, keep-alive; forwards
  entries pushed from the Phase 7b Log Workers — never re-queries ClickHouse per client)
  and wires it into the dashboard's live log viewer, replacing the mock. See
  [observability-pipeline.md](./docs/architecture/observability-pipeline.md).
  - **Docs DoD (in addition to the standard list above):** also update
    `security/authentication.md` (SSE auth), `flows/live-log-streaming.md` (new),
    `architecture/ui-architecture.md` (live viewer), `security/data-classification.md`
    (PII in ClickHouse).
- **Phase 9 — Infra:** Dockerfiles (`turbo prune`), compose, reverse proxy, GitHub Actions.
- **Phase 10 — Portfolio docs:** ADR set, context map, README, architecture write-up.

## Commands (fill in as they become real)

- install: `pnpm install`
- dev: `pnpm dev` (or `pnpm dev --filter=<app>`)
- build / lint / test: `pnpm build | lint | test` (turbo, affected-aware)
- db: `pnpm --filter api db:generate | db:migrate`

## Conventions

- TypeScript strict everywhere. No `any` in `domain/` or `application/`.
- Folder-per-context; no cross-context deep imports.
- Prefer explicit ports over concrete dependencies in `domain/` and `application/`.
- Tests: domain + application logic unit-tested; the flagship `api-keys` context should
  have the strongest coverage (portfolio signal).
