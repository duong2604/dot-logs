# ADR-0009: Log storage & ingestion pipeline — ClickHouse + NATS JetStream

- Status: accepted
- Date: 2026-07-31

## Context

CLAUDE.md and `flows/api-key-and-ingestion.md` originally described log storage behind a
`LogWriter` port with a Postgres adapter first, "swappable to ClickHouse later without
touching the domain." That framing was a placeholder, not a researched decision — it never
answered _when_ or _why_ the swap would happen, and it implied logs would be written
synchronously in the same request that authenticates the API key, same as any other
Postgres write.

Two things make that placeholder wrong before Phase 7 is even built:

- **Column-store fit.** Log data is high-volume, append-only, and queried by
  filtering/aggregating over a handful of low-cardinality columns (level, app, env) plus a
  time range — exactly ClickHouse's shape, not Postgres's. Standing up the "temporary"
  Postgres adapter first means writing a real ingestion path twice.
- **Ingestion is bursty and must not block on storage.** A synchronous
  guard-checks-quota-then-writes-to-Postgres path couples the API's request latency (and
  its availability) directly to the log store's write latency. A durable queue between the
  ingest endpoint and the actual write absorbs bursts and lets the write side batch, retry,
  and fall behind transiently without dropping or blocking requests.

This decision must land before Phase 7 (`ingestion`) is implemented, because it determines
the `LogWriter` port's first real adapter and the shape of the ingestion endpoint itself
(fire-and-forget publish vs. synchronous write).

## Decision

- **Log events live in ClickHouse**, not Postgres, starting with the first `LogWriter`
  adapter (Phase 7). `level`, `app`, `env` are `LowCardinality(String)` columns. Postgres
  (Neon) keeps every other table (`tenants`, `memberships`, `api_keys`, quota counters) —
  it is the metadata store; ClickHouse is the log-event store. The `LogWriter` port
  abstraction itself is unchanged (CLAUDE.md's domain/ports rule already required this);
  what changes is which adapter is real first.
- **Ingestion is asynchronous**, via a durable broker: the SDK POSTs to the ingest
  endpoint → the endpoint authenticates the key and checks quota (cache-first, same guard
  design as before) → publishes the batch to **NATS JetStream** → **Log Workers** consume
  it, batch across a ~5s window, deduplicate for at-least-once delivery (idempotent
  writes), and call the `LogWriter` port to persist to ClickHouse. The endpoint returns as
  soon as the message is durably published, not after the write lands.
- **Live tail is a separate concern (Phase 8)**: an **SSE Gateway** holds open
  `text/event-stream` connections per dashboard client and forwards newly-ingested
  entries pushed to it by the Log Workers (via a `LogBroadcaster` port) — it does not
  re-query ClickHouse per connected client. This is a distinct flow from the query/search
  read path (`query` context, CQS, reads ClickHouse directly per CLAUDE.md's
  architecture-standard).
- **`packages/sdk`** (`@dotlogs/sdk`) is the client library customers embed
  (`info`/`warn`/`error` methods → POST to the ingest endpoint). It lands with the Phase 7
  split below.
- Given the added shape, Phase 7 is split into two sprints: **7a** stands up the
  infrastructure and client (ClickHouse schema, NATS JetStream in dev docker-compose,
  `packages/sdk`); **7b** builds the actual pipeline (ingest endpoint, Log Workers,
  `LogWriter` adapter, quota enforcement in the guard). See CLAUDE.md → Roadmap.

## Consequences

- (+) The real adapter matches the real access pattern from the start — no throwaway
  Postgres `LogWriter` implementation, no second migration of the ingestion path.
- (+) The ingest endpoint's latency and availability are decoupled from ClickHouse write
  latency; JetStream absorbs bursts and gives the workers a natural retry/backpressure
  point.
- (+) Live tail (SSE, pushed from workers) and query/search (CQS reads against ClickHouse)
  stay architecturally separate, so neither has to compromise its design for the other —
  live tail never becomes "poll the query endpoint fast."
- (−) More moving infrastructure pieces to self-host and operate than the original
  single-Postgres design: ClickHouse and NATS both need dev docker-compose services now
  and prod nodes at Phase 9, on top of Redis. Tracked as Planned rows across
  `operations/environments.md`, `operations/deployment.md`, `security/secrets-management.md`.
- (−) At-least-once delivery means the Log Workers' write path must be idempotent
  (dedup on a stable log-entry id), which is real logic the "just write to Postgres"
  version didn't need. This lands with the Phase 7b implementation, not invented here.
- (−) Two databases instead of one adds an operational split (backup/restore, monitoring)
  that a single-Postgres design wouldn't have — accepted because the access-pattern
  mismatch is real, not because two databases are inherently better.
- **Follow-up**: the actual ClickHouse table schema, JetStream stream/consumer config,
  and Log Worker batching/dedup logic are Phase 7 implementation work, not decided here —
  this ADR fixes the shape of the pipeline, not its exact configuration. See
  `docs/architecture/observability-pipeline.md` for the fuller design writeup.

## Alternatives considered

- **Keep the original plan (Postgres now, ClickHouse "later")** — rejected: "later" had no
  trigger condition, and building a synchronous Postgres ingestion path first means
  building the real one a second time at the actual swap, for no benefit at this project's
  stage (no production traffic depending on the interim design).
- **Ingest synchronously straight to ClickHouse, no broker** — rejected: ClickHouse is
  optimized for large batched inserts, not many small per-request writes; a synchronous
  per-request write either forces small inserts (bad for ClickHouse) or blocks the request
  on batching (bad for API latency). A broker plus batching workers is the standard fit.
- **Use Redis streams instead of NATS JetStream** — rejected: Redis is already in the
  stack (ADR-0003) as a cache, and reusing it as a durable broker would couple the cache's
  operational profile (LRU eviction, no durability guarantees) to a job that needs
  durability. A purpose-built broker (JetStream) keeps the two concerns separate; Redis
  stays a cache.
- **Skip the SSE Gateway and have the dashboard poll the query endpoint** — rejected:
  polling for "live" tail is either high-latency (slow poll) or expensive (fast poll ×
  every connected client re-querying ClickHouse); pushing from the workers that already
  see every new entry is cheaper and lower-latency, and keeps ClickHouse load bounded by
  ingestion volume, not by viewer count.
