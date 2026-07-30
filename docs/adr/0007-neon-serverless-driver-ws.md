# ADR-0007: Neon serverless driver over WebSocket (`ws`), not the HTTP driver

- Status: accepted
- Date: 2026-07-30

## Context

`@neondatabase/serverless` ships two ways to talk to Neon from Node: an HTTP-based
single-query driver (`neon()`), and a `Pool`/`Client` driver that speaks Postgres wire
protocol over a WebSocket, using `drizzle-orm/neon-http` or `drizzle-orm/neon-serverless`
respectively. `apps/api` is a long-running NestJS server (Docker Compose on a VPS, not an
edge function), the same shape of deployment that already led ADR-0003 to pick `ioredis`
over TCP instead of a serverless-first client.

`DB-4`'s `TenantRepository.createPersonalTenantWithOwner` needs to insert a `tenants` row
and a `memberships` row atomically — an interactive transaction.

## Decision

Use `drizzle-orm/neon-serverless` (the `Pool`-based driver) with `ws` as the WebSocket
constructor (`neonConfig.webSocketConstructor = ws`), not `drizzle-orm/neon-http`.

## Consequences

- (+) Interactive transactions (`db.transaction(...)`) work — the HTTP driver only
  supports single, non-transactional queries.
- (+) Connection pooling reused across requests, consistent with running as a long-lived
  server rather than a per-invocation edge function.
- (+) Same reasoning shape as ADR-0003: pick the client that matches "long-running server
  process," not the serverless/edge-optimized default.
- (−) One extra runtime dependency (`ws`) and a small amount of driver setup
  (`neonConfig.webSocketConstructor`) that the HTTP driver wouldn't need.

## Alternatives considered

- **`drizzle-orm/neon-http`** — simpler (no WebSocket dependency), but no transaction
  support; would force `createPersonalTenantWithOwner`'s tenant+membership insert to be
  two non-atomic writes. Rejected — a partially-provisioned tenant (tenant row without its
  owner membership) is exactly the kind of inconsistency this schema exists to avoid.
- **`pg` (node-postgres) directly against Neon's Postgres port** — works, but gives up
  Neon's serverless connection pooling/scale-to-zero behavior for no benefit over the
  `Pool` driver, which already covers the transaction requirement.
