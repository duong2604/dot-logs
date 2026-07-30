# Context Map

> Status: Designed
> Last updated: 2026-07-30 · Owner: Danny · Reviewers: — · Related: CLAUDE.md (DDD rules), [overview](./overview.md), [domain/glossary](../domain/glossary.md)

The five bounded contexts, all hosted as internal modules inside `apps/api` (not separate
deployables). **None are implemented yet** — this doc records the agreed boundaries and
relationships so Phases 2–7 build inside them rather than inventing structure ad hoc.

## Contexts

| Context     | Purpose                                                                       | Status                                      | Lands in |
| ----------- | ----------------------------------------------------------------------------- | ------------------------------------------- | -------- |
| `iam`       | Human identity — verifies Clerk JWTs, resolves the authenticated owner/tenant | Planned (persistence implemented — Phase 3) | Phase 4  |
| `api-keys`  | Issue/list/revoke/regenerate API keys, HMAC verification (flagship context)   | Planned                                     | Phase 6  |
| `ingestion` | Accept log batches, enforce quota, write via `LogWriter` port                 | Planned                                     | Phase 7  |
| `quota`     | Track and enforce per-owner ingestion limits                                  | Planned                                     | Phase 7  |
| `query`     | Read-side (CQRS): search/browse stored logs                                   | Planned                                     | Phase 8  |

Each context, once implemented, gets its own doc at `domain/<context>.md` using
[templates/bounded-context.md](../templates/bounded-context.md) — see
[domain/README.md](../domain/README.md) for the current index.

## Relationships

```mermaid
flowchart LR
    dashboardUser(("Dashboard User"))
    logApp(("Log-emitting Application"))

    subgraph api["apps/api"]
        iam["iam<br/>Status: Planned — guard Phase 4<br/>(persistence: Phase 3)"]
        apikeys["api-keys<br/>Status: Planned — Phase 6 (flagship)"]
        ingestion["ingestion<br/>Status: Planned — Phase 7"]
        quota["quota<br/>Status: Planned — Phase 7"]
        query["query<br/>Status: Planned — Phase 8"]
    end

    dashboardUser -->|Clerk JWT| iam
    dashboardUser -->|create/revoke keys| apikeys
    dashboardUser -->|search logs| query
    logApp -->|API key on every request| apikeys
    apikeys -->|verified owner + key| ingestion
    ingestion -->|check/record usage| quota
    ingestion -.->|domain event: LogIngested| query
    iam -.->|owner identity| apikeys
```

## Communication rules

- Solid arrows above are synchronous calls (guard checks, use-case orchestration) within
  a single request.
- Dashed arrows are cross-context, asynchronous, and go through **domain events** only —
  never a direct import of another context's `domain/` layer. Event payload types are
  owned and exported by the publishing context (no shared package needed inside a single
  NestJS app — see ADR-0004). See CLAUDE.md → "DDD rules" for the full dependency-direction
  rule.
- `ApiKeyUsed` (last-used tracking) is deliberately **not** a domain event — see CLAUDE.md
  → "Context-specific modeling notes" for why (handled via Redis + batched writes instead).
