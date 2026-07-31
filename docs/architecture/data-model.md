# Data Model

> Status: Implemented (iam only)
> Last updated: 2026-07-31 · Owner: Danny · Reviewers: — · Related: [tech-stack.md](./tech-stack.md), [project-structure.md](./project-structure.md), [observability-pipeline.md](./observability-pipeline.md), ADR-0006, ADR-0007, ADR-0009

Postgres (Neon) schema, owned via Drizzle with versioned migrations (`apps/api/drizzle/`).
Only the `iam` context's tables exist so far — `api_keys`/quota tables land with their own
phases (6/7) and will reference `tenant_id`, per the ownership rule below. Log entries do
**not** land in this Postgres schema — see "Log events live in ClickHouse" below.

## ERD

```mermaid
erDiagram
    tenants ||--o{ memberships : "has"

    tenants {
        text id PK
        tenant_kind kind "personal | organization"
        timestamptz created_at
    }

    memberships {
        text tenant_id PK,FK
        text user_id PK
        text role "owner"
        timestamptz created_at
    }
```

- `tenants.id` and `memberships.user_id` are app-generated (`crypto.randomUUID()` for
  tenant ids; `user_id` is the Clerk user id, opaque text) — not DB-generated — so the
  domain aggregate controls its own identity.
- `memberships` has a composite primary key `(tenant_id, user_id)`: one membership row per
  user per tenant. A btree index on `user_id` backs the `findByUserId` lookups both
  repositories expose.
- `kind` is a real Postgres enum (`tenant_kind`) — ADR-0006 already closes that set to two
  values. `role` is plain `text` typed as a closed set at the application layer only
  (`text('role', { enum: ['owner'] })` — see `apps/api/src/modules/iam/infrastructure/persistence/schema.ts`),
  since only `'owner'` exists today and more roles arrive with org support under a future
  ADR; a Postgres enum there would just mean another migration soon.

## The `tenant_id` ownership rule

Every resource — `api_keys`/quota counters (Postgres, `tenant_id` foreign key into
`tenants`) and ClickHouse log rows (`tenant_id` column, no cross-database FK, once Phase 7
lands) — carries `tenant_id`. `tenant_id` is the **only** ownership/filtering key a query
or command handler may use, in either database. `user_id` is retained solely for audit
("who acted") via `memberships`, never as a filter. See ADR-0006 for the full rationale
(this is what lets multi-member organizations land later with no data migration on
`api_keys`/logs) and CLAUDE.md → "Non-negotiable decisions" for the enforcement rule.

## Log events live in ClickHouse, not Postgres

Postgres (Neon) is the **metadata** store — `tenants`, `memberships`, and (from their own
phases) `api_keys` and quota counters. Log entries are a different access pattern
entirely (high-volume append, filter/aggregate over low-cardinality columns + a time
range) and live in **ClickHouse** instead, behind the `LogWriter` port. See
[ADR-0009](../adr/0009-log-pipeline-clickhouse-nats.md) for why, and
[observability-pipeline.md](./observability-pipeline.md) for the full ingestion design.
The real ClickHouse table schema (columns, `LowCardinality` types, ordering key) is
Phase 7 work — not designed yet, so not included here to avoid documenting a schema that
doesn't exist.

## Repositories (domain ports → Drizzle adapters)

`apps/api/src/modules/iam/domain/ports/`:

| Port                   | Method                                  | Purpose                                                                  |
| ---------------------- | --------------------------------------- | ------------------------------------------------------------------------ |
| `TenantRepository`     | `findByUserId(userId)`                  | Resolve the tenant a user belongs to (joins through `memberships`)       |
| `TenantRepository`     | `createPersonalTenantWithOwner(userId)` | Idempotent: create a personal tenant + owner membership in a transaction |
| `MembershipRepository` | `findByUserId(userId)`                  | Resolve the membership row (role) for a user                             |

Both are implemented by Drizzle adapters in `infrastructure/persistence/` and provided by
`IamModule` behind DI tokens (`TENANT_REPOSITORY`, `MEMBERSHIP_REPOSITORY`). Nothing calls
`createPersonalTenantWithOwner` yet — that's Phase 4's auth guard, lazy-provisioning on
first Clerk auth (ADR-0006).

## Migrations

Versioned, generated via `drizzle-kit generate` (never hand-edited) and applied via
`drizzle-kit migrate`. `drizzle-kit push` exists as a tool but is dev-only per CLAUDE.md —
no `db:push` script is wired up, to keep it a deliberate manual command rather than
something CI or a habit reaches for.

- `pnpm --filter api db:generate` — diff the schema, write a new migration under
  `apps/api/drizzle/`
- `pnpm --filter api db:migrate` — apply pending migrations to `DATABASE_URL`
