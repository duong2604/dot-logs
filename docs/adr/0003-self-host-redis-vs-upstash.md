# ADR-0003: Self-host Redis in docker-compose instead of Upstash

- Status: accepted (supersedes the initial Upstash plan)
- Date: 2026-07-27

## Context

The initial plan used Upstash (serverless Redis). We now deploy on a **single VPS via Docker
Compose**, which means we can co-locate Redis with the API on the same host — the low-latency
argument that made co-location attractive in the reference project.

## Decision

Run Redis as a service in the same `docker-compose` as the API. Client: **ioredis over TCP**
(the API is a long-running server, not serverless). Configure Redis with
`--requirepass`, `--appendonly yes`, and `--maxmemory-policy allkeys-lru`.

## Consequences

- (+) Lowest cache latency (same host); no external dependency for the MVP.
- (+) The in-memory LRU cache is viable — a long-running process has no serverless cold
  starts to wipe it between requests.
- (−) We own Redis ops (persistence, memory policy, restarts).
- (−) The per-instance LRU is not shared across API nodes — on revocation, a key removed from
  one node's LRU may stay cached in another until TTL. Acceptable for single-node MVP; revisit
  when scaling to multiple API nodes.

## Alternatives considered

- **Upstash** — managed, zero ops, but adds a network hop and an external dependency; a better
  fit once we run multiple API nodes and need shared, managed Redis.
