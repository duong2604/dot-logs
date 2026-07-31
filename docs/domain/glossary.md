# Glossary — Ubiquitous Language

> Status: Draft
> Last updated: 2026-07-30 · Owner: Danny · Reviewers: — · Related: [context-map](../architecture/context-map.md), CLAUDE.md (DDD rules)

Seed vocabulary shared across code, docs, and conversation. Every bounded context should
use these terms consistently — if code disagrees with this glossary, one of them is wrong.
This grows as contexts are implemented; add a term here the moment it's introduced in
design or code, per the Documentation DoD.

| Term                | Meaning                                                                                                                                                                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Aggregate**       | A cluster of domain objects treated as a single consistency boundary, guarded by one root entity. `ApiKey` is the flagship aggregate (Phase 6).                                                                                                                                           |
| **API key**         | A high-entropy (256-bit random) secret issued to a tenant, used to authenticate log-emitting applications against the ingestion endpoint. Not a Clerk machine token — see ADR-0002.                                                                                                       |
| **AuthContext**     | The resolved identity shape `{ tenantId, userId, role }` the Phase 4 `iam` guard attaches to a request. `tenantId` drives ownership/filtering everywhere; `userId` is kept only for audit. See ADR-0006.                                                                                  |
| **Bounded context** | An explicit boundary within which a domain model is consistent. Dot Logs has five: `iam`, `api-keys`, `ingestion`, `query`, `quota` — see [context-map.md](../architecture/context-map.md).                                                                                               |
| **Domain event**    | A published fact that something happened in a bounded context, consumed by other contexts asynchronously. Not every state change is a domain event — see `ApiKeyUsed` below.                                                                                                              |
| **HMAC**            | Hash-based Message Authentication Code. Used with SHA-256 + a server-side pepper to hash API keys at rest — chosen over argon2 because API keys are already high-entropy, not human-chosen passwords. See ADR-0001.                                                                       |
| **Ingestion**       | The bounded context and process of accepting a log batch from a log-emitting application, checking quota, and durably storing it.                                                                                                                                                         |
| **Log entry**       | A single, immutable, append-only log record (level, message, source, timestamp, metadata). Deliberately **not** an aggregate — no behaviour or invariants live on the entry itself; that richness lives in `Quota`/validation instead. See CLAUDE.md → "Context-specific modeling notes". |
| **LogWriter**       | The port (interface) that `ingestion` writes log entries through — to ClickHouse (Phase 7b). The port keeps the domain unaware of the storage tech. Postgres/Neon holds metadata only, never log events — see ADR-0009.                                                                   |
| **Membership**      | A row linking a human user to a tenant, with a `role`. At MVP every tenant has exactly one membership (the owner); multi-member tenants are how organization support lands later, with no data migration on `api_keys`/`logs`. See ADR-0006.                                              |
| **Owner**           | The human (a Clerk user) who is a member of a tenant. Historically described as directly holding API keys/quota; as of ADR-0006 those belong to the **tenant**, not the owner — the owner acts through whichever tenant they're a member of.                                              |
| **Pepper**          | A server-side secret (not stored with the hash, unlike a salt) mixed into the HMAC computation for API keys. See [security/secrets-management.md](../security/secrets-management.md).                                                                                                     |
| **Port**            | An interface defined in a context's `domain/` layer, implemented by an adapter in `infrastructure/`. Domain code depends on the port, never the concrete adapter (Drizzle repo, Redis cache, etc.).                                                                                       |
| **Prefix**          | The non-secret, displayable portion of an API key (e.g. shown in the dashboard so an owner can identify a key without seeing the full secret).                                                                                                                                            |
| **Quota**           | The bounded context and mechanism enforcing per-owner ingestion limits (e.g. logs/month). Where the "richness" that `LogEntry` deliberately lacks actually lives.                                                                                                                         |
| **Revoke**          | Deactivating an API key so it can no longer authenticate ingestion requests, without deleting its history.                                                                                                                                                                                |
| **Secret**          | The full, high-entropy API key value shown to the owner exactly once at creation time; only its HMAC digest is stored.                                                                                                                                                                    |
| **Tenant**          | A workspace — the ownership boundary for API keys, logs, and quota, identified by `tenantId`. Every user is auto-provisioned a personal, single-member tenant on first auth. See ADR-0006.                                                                                                |
| **Value object**    | An immutable, self-validating domain type with no identity of its own (e.g. `KeyPrefix`, `HashedSecret`, `LogLevel`).                                                                                                                                                                     |

## Not yet coined

Terms that will be added once the relevant context lands: query-side read model
vocabulary (Phase 8), `iam`-specific terms beyond "owner"/"tenant"/"membership" (Phase 4 —
the auth guard/`AuthContext`; `Tenant`/`Membership` persistence already exists as of
Phase 3, see [data-model.md](../architecture/data-model.md)).
