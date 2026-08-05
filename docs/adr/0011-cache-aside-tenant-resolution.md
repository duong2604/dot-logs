# ADR-0011: Cache-aside tenant resolution

- Status: accepted
- Date: 2026-08-05

## Context

`IdentityResolverService.resolvePersonalContext` runs on every `@RequiresTenant()` request
and hits Postgres (`MembershipRepository.findByUserId`, and on a first-auth miss
`TenantRepository.createPersonalTenantWithOwner`) to resolve `AuthContext { tenantId,
userId, role }`. For a given `userId` this result rarely changes between requests — there
is no feature yet that mutates a membership's role or moves a user between tenants — so
every request pays a DB round trip for an answer that was almost certainly the same one
returned last time.

CACHE-2 had already shipped a generic `platform.CachePort` (`get`/`set`/`del`) backed by
`RedisCacheAdapter`, with a degrade-to-null contract on any Redis failure, but nothing was
consuming it yet.

## Decision

Cache-aside (read-through), inline inside `resolvePersonalContext` — not a separate
decorator/wrapper class. The method is small enough that a wrapper would be more code than
it saves.

- Key: `iam:auth:{userId}`.
- Value: `{ tenantId, role }` only — `userId` is already the cache key, so it is not
  duplicated into the payload; it is re-attached when rebuilding `AuthContext` on a hit.
- TTL: 300s, a colocated `AUTH_CONTEXT_CACHE_TTL_SECONDS` constant. No env var yet — add
  one only if a real need for per-environment tuning shows up.
- Behind `platform.CachePort` → Redis (ADR-0003). `get` degrading to `null` on any Redis
  error means an outage looks identical to a genuine cache miss to this caller — resolution
  always falls back to Postgres, so Redis is never a single point of failure for auth.
- TTL-only invalidation. No explicit cache-bust exists — there is no role-change or
  tenant-reassignment feature yet to trigger one.
- The cache key is `userId` (the resolver's actual input), not `tenantId`. This does not
  conflict with ADR-0006 ("ownership is keyed by `tenantId`, never `userId`") — that rule
  governs how domain _resources_ (API keys, logs, quota) are owned and filtered, not how an
  identity-resolution cache is keyed. The cached _value_ still carries `tenantId`.

## Consequences

- (+) A repeat request for the same user skips Postgres entirely.
- (+) Redis down → identical code path to a cache miss; correctness is preserved and only
  latency reverts to the pre-cache baseline.
- (−) A role change or tenant reassignment takes up to 300s to take effect for a user whose
  context is already cached — the same trust posture as ADR-0010's JWT `exp`-bound
  revocation (bounded staleness, not real-time), not a new risk class for this system.
- (−) The cache is never a source of truth — Postgres, via `MembershipRepository`/
  `TenantRepository`, still is. A cache read is always short-circuiting a re-derivable
  answer, never storing state that doesn't also exist there.
- Follow-up: if a real role-change/reassignment feature lands, it needs to call
  `CachePort.del('iam:auth:{userId}')` on write — not implemented now, YAGNI until that
  feature exists.

## Alternatives considered

- **Write-through / explicit cache-bust on role change** — rejected for now: no feature
  mutates a membership's role or tenant yet, so there is nothing to invalidate on. Revisit
  when one exists.
- **L1 in-process LRU in front of Redis** — deferred to CACHE-4. Orthogonal to this
  decision — an LRU would sit in front of this cache-aside layer, not replace it.
- **Cache inside the guard instead of the resolver** — rejected: keeps the guard ignorant
  of caching and keeps the caching transparent to any future caller of
  `resolvePersonalContext` beyond the guard.
