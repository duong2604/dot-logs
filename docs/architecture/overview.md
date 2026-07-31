# Architecture Overview

> Status: Designed
> Last updated: 2026-07-31 · Owner: Danny · Reviewers: — · Related: [tech-stack](./tech-stack.md), [context-map](./context-map.md), [observability-pipeline](./observability-pipeline.md), ADR-0002, ADR-0003, ADR-0007, ADR-0009

C4-style context and container views, expressed as Mermaid flowcharts (Mermaid's native
`C4Context` diagram type is unreliable on GitHub's renderer, so plain flowcharts with C4
semantics are used instead — see
[documentation-standard.md](../engineering/documentation-standard.md)).

**Doc status note:** this doc describes the target architecture. As of Phase 3, `landing`
and `dashboard` still render a real static UI (design system, marketing page, dashboard
shell + pages) against mock data only — no auth, no API calls yet. `api` now has a real
Postgres (Neon) connection and the `iam` context's persistence (`tenants`/`memberships`),
in addition to its health check — no auth guard consumes it yet (Phase 4). Every node
below is labeled with its real status — read the labels, not just the shapes.

## Context view

Who/what talks to Dot Logs as a whole, and what external system it depends on.

```mermaid
flowchart TB
    user(("Dashboard User"))
    logapp(("Log-emitting Application"))
    dotlogs["Dot Logs<br/>log monitoring SaaS"]
    clerk["Clerk<br/>(external auth provider)"]

    user -->|signs in, manages API keys, views logs| dotlogs
    logapp -->|sends logs via API key + SDK| dotlogs
    dotlogs -.->|verifies human identity JWT, networkless| clerk
```

## Container view

What's inside the Dot Logs system boundary.

```mermaid
flowchart TB
    user(("Dashboard User"))
    logapp(("Log-emitting Application"))
    clerk["Clerk (external)"]

    subgraph dotlogs["Dot Logs"]
        landing["landing — Next.js<br/>marketing site, port 3000<br/>Status: Implemented (static UI, mock data)"]
        dashboard["dashboard — Next.js<br/>admin dashboard, port 3001<br/>Status: Implemented (static UI, mock data)"]
        api["api — NestJS<br/>port 4000<br/>Status: Implemented (health check + DB)"]
        pg[("Postgres — Neon<br/>metadata: tenants/api-keys/quota<br/>Status: Implemented — Phase 3 (iam: tenants/memberships)")]
        redis[("Redis — self-hosted<br/>Status: Planned — Phase 5")]
        nats[("NATS JetStream — self-hosted<br/>Status: Planned — Phase 7a (ADR-0009)")]
        workers["Log Workers<br/>batch + idempotent consume<br/>Status: Planned — Phase 7b (ADR-0009)"]
        ch[("ClickHouse — self-hosted<br/>log events only<br/>Status: Planned — Phase 7a schema (ADR-0009)")]
        sse["SSE Gateway<br/>text/event-stream<br/>Status: Planned — Phase 8 (ADR-0009)"]
    end

    user --> landing
    user --> dashboard
    dashboard -->|REST, Clerk JWT — Planned, Phase 4| api
    dashboard -.->|live tail, text/event-stream — Planned, Phase 8| sse
    logapp -->|REST, API key auth — Planned, Phase 7b| api
    dashboard -.->|sign in/up — Planned, Phase 4| clerk
    api -.->|verify JWT via JWKS, networkless — Planned, Phase 4| clerk
    api --> pg
    api --> redis
    api -->|publish — Planned, Phase 7b| nats
    nats --> workers
    workers --> ch
    workers -.->|push new entries — Planned, Phase 8| sse
    api -.->|read, CQS — Planned, Phase 8| ch
```

## Container notes

| Container      | Tech                        | Status                          | Notes                                                                                                                                                      |
| -------------- | --------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `landing`      | Next.js 16 App Router       | Implemented (static UI)         | Marketing page (`packages/ui`), port 3000, no data layer                                                                                                   |
| `dashboard`    | Next.js 16 App Router       | Implemented (static UI)         | App shell + Overview/API keys/Logs/Settings on mock data, port 3001, no data layer                                                                         |
| `api`          | NestJS 11, Express adapter  | Implemented (health check + DB) | `GET /health` → `{"status":"ok"}`; `GET /health/db` readiness check, port 4000                                                                             |
| Postgres       | Neon (managed) via Drizzle  | Implemented — Phase 3           | Metadata store: `iam`'s `tenants`/`memberships` only so far — see [tech-stack.md](./tech-stack.md), [data-model.md](./data-model.md)                       |
| Redis          | Self-hosted, docker-compose | Planned — Phase 5               | ioredis over TCP, co-located with `api` — ADR-0003                                                                                                         |
| Clerk          | External SaaS               | Planned — Phase 4               | Networkless JWT verification only, no per-request network call — ADR-0002 for why we don't use Clerk machine tokens for API keys                           |
| NATS JetStream | Self-hosted, docker-compose | Planned — Phase 7a              | Durable broker between the ingest endpoint and the Log Workers — ADR-0009                                                                                  |
| Log Workers    | NestJS-hosted consumers     | Planned — Phase 7b              | Batch (~5s) + idempotent consume from JetStream, write via `LogWriter` port, push new entries to the SSE Gateway — ADR-0009                                |
| ClickHouse     | Self-hosted                 | Planned — Phase 7a (schema)     | Log-event store only (`LowCardinality` on level/app/env) — metadata stays in Postgres — ADR-0009, [observability-pipeline.md](./observability-pipeline.md) |
| SSE Gateway    | NestJS-hosted               | Planned — Phase 8               | Push-based live tail (`text/event-stream`), fed by the Log Workers — never re-queries ClickHouse per client — ADR-0009                                     |

## Bounded contexts inside `api`

`api` will host five bounded contexts (`iam`, `api-keys`, `ingestion`, `query`, `quota`)
as internal modules, not separate deployables. See [context-map.md](./context-map.md).
