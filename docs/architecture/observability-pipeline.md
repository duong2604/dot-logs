# Observability Pipeline

> Status: Designed
> Last updated: 2026-07-31 · Owner: Danny · Reviewers: — · Related: [ADR-0009](../adr/0009-log-pipeline-clickhouse-nats.md), [overview](./overview.md), [data-model](./data-model.md), [flows/api-key-and-ingestion](../flows/api-key-and-ingestion.md), Phases 7 & 8

How a log entry travels from a customer's application to the dashboard: two paths
(durable write, live tail) sharing one ingest front door. **No code exists yet** — this is
the design Phase 7 (7a/7b) and Phase 8 implement against; see ADR-0009 for the decision
this design follows and why.

## Why a design doc in addition to the ADR

ADR-0009 records the decision and its trade-offs. This doc is the fuller shape — the
pieces, the data flow, and the two-DB split — kept separate so the ADR stays a decision
record and doesn't grow into a spec. Update this doc as the design is refined; only write
a new/superseding ADR if the _decision_ itself changes.

## Pipeline

```mermaid
flowchart LR
    sdk["Log-emitting Application<br/>(@dotlogs/sdk)"]
    ingest["Ingest endpoint<br/>apps/api — ingestion context<br/>Status: Planned — Phase 7b"]
    guard["ApiKeyGuard + quota check<br/>cache-first (Redis/LRU)<br/>Status: Planned — Phase 7b"]
    nats[("NATS JetStream<br/>Status: Planned — Phase 7a")]
    workers["Log Workers<br/>batch ~5s, idempotent consume<br/>Status: Planned — Phase 7b"]
    writer["LogWriter port<br/>Status: Planned — Phase 7b"]
    ch[("ClickHouse<br/>Status: Planned — Phase 7a (schema)")]
    sse["SSE Gateway<br/>text/event-stream, keep-alive<br/>Status: Planned — Phase 8"]
    dash["apps/dashboard — live log viewer<br/>Status: Planned — Phase 8"]

    sdk -->|POST batch + API key| ingest
    ingest --> guard
    guard -->|within quota| nats
    guard -.->|401 / 429, nothing published| sdk
    nats --> workers
    workers --> writer
    writer --> ch
    workers -.->|push new entries, LogBroadcaster port| sse
    sse -.->|text/event-stream| dash
```

- The ingest endpoint's job ends at "durably published to JetStream" — it does not wait
  for the ClickHouse write. This is what decouples API latency/availability from storage
  write latency (ADR-0009).
- Log Workers are the only thing that writes to ClickHouse and the only thing that feeds
  the SSE Gateway — the query/search read path (Phase 8, CQS) reads ClickHouse directly
  and never goes through the workers or the gateway. Live tail and query/search are two
  independent read paths over the same data, not one built on top of the other.
- At-least-once delivery from JetStream means the workers' write must be idempotent
  (dedup on a stable log-entry id) — real logic for the Phase 7b implementation, not
  specified further here.

## The two-database split

| Store           | Owns                                                           | Access pattern                                                                                   |
| --------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Postgres (Neon) | Metadata: `tenants`, `memberships`, `api_keys`, quota counters | Low-volume, transactional, `tenantId`-filtered reads/writes (ADR-0006)                           |
| ClickHouse      | Log events only                                                | High-volume append, filter/aggregate over low-cardinality columns (level, app, env) + time range |

Nothing about the `tenantId`-ownership rule (ADR-0006) changes — every ClickHouse row
still carries `tenant_id`, and every query/write path still filters by it. The split is
purely about which engine is the right fit for which table's access pattern.

## Where this diverges from a from-scratch design (and why that's fine)

The staged build order here — client SDK, then an ingest API, then a message broker,
then batch-consuming workers, then a columnar store, then a push-based live-tail layer —
follows the shape of a fairly common reference pattern for observability pipelines at
small scale (SDK → ingest → broker → workers → columnar store → live tail); it is not a
novel sequence invented for this project. What's specific to Dot Logs, and not something a
generic reference pipeline provides on its own:

- The whole pipeline sits behind this repo's DDD/hexagonal boundaries (`ingestion`,
  `query` bounded contexts; `LogWriter`/`LogBroadcaster` as domain ports, not direct
  ClickHouse/NATS calls from application code) — see
  [architecture-standard.md](../engineering/architecture-standard.md).
- Every row is tenant-scoped from day one (ADR-0006) — the pipeline was not retrofitted
  onto a single-tenant design.
- API-key auth is HMAC-SHA256 + pepper, a project-owned primitive (ADR-0001/0002), not a
  vendor machine-token integration.
- The OpenAPI-generated contract (ADR-0004) and per-app fail-fast env validation
  (ADR-0005) apply to the ingest/query endpoints the same as every other route.
- `dependency-cruiser`-enforced layering (ADR-0008) and the project's test-coverage bar
  apply here too — this pipeline is not a special case exempt from the rest of CLAUDE.md.

**No specific external tutorial/course is cited here.** If a specific reference source is
identified later, replace this section with a real phase-by-chapter mapping table instead
of the generic note above — tracked as an open question in `docs/PROGRESS.md`.
