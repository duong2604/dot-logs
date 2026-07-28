# Glossary — Ubiquitous Language

> Status: Draft
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [context-map](../architecture/context-map.md), CLAUDE.md (DDD rules)

Seed vocabulary shared across code, docs, and conversation. Every bounded context should
use these terms consistently — if code disagrees with this glossary, one of them is wrong.
This grows as contexts are implemented; add a term here the moment it's introduced in
design or code, per the Documentation DoD.

| Term                | Meaning                                                                                                                                                                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Aggregate**       | A cluster of domain objects treated as a single consistency boundary, guarded by one root entity. `ApiKey` is the flagship aggregate (Phase 5).                                                                                                                                           |
| **API key**         | A high-entropy (256-bit random) secret issued to an owner, used to authenticate log-emitting applications against the ingestion endpoint. Not a Clerk machine token — see ADR-0002.                                                                                                       |
| **Bounded context** | An explicit boundary within which a domain model is consistent. Dot Logs has five: `iam`, `api-keys`, `ingestion`, `query`, `quota` — see [context-map.md](../architecture/context-map.md).                                                                                               |
| **Domain event**    | A published fact that something happened in a bounded context, consumed by other contexts asynchronously. Not every state change is a domain event — see `ApiKeyUsed` below.                                                                                                              |
| **HMAC**            | Hash-based Message Authentication Code. Used with SHA-256 + a server-side pepper to hash API keys at rest — chosen over argon2 because API keys are already high-entropy, not human-chosen passwords. See ADR-0001.                                                                       |
| **Ingestion**       | The bounded context and process of accepting a log batch from a log-emitting application, checking quota, and durably storing it.                                                                                                                                                         |
| **Log entry**       | A single, immutable, append-only log record (level, message, source, timestamp, metadata). Deliberately **not** an aggregate — no behaviour or invariants live on the entry itself; that richness lives in `Quota`/validation instead. See CLAUDE.md → "Context-specific modeling notes". |
| **LogWriter**       | The port (interface) that `ingestion` writes log entries through. Implemented first against Postgres; designed so a later swap to ClickHouse doesn't touch the domain layer.                                                                                                              |
| **Owner**           | The account (a human, authenticated via Clerk) that holds API keys, has a quota, and can query its own logs. Maps 1:1 with a Clerk user for now.                                                                                                                                          |
| **Pepper**          | A server-side secret (not stored with the hash, unlike a salt) mixed into the HMAC computation for API keys. See [security/secrets-management.md](../security/secrets-management.md).                                                                                                     |
| **Port**            | An interface defined in a context's `domain/` layer, implemented by an adapter in `infrastructure/`. Domain code depends on the port, never the concrete adapter (Drizzle repo, Redis cache, etc.).                                                                                       |
| **Prefix**          | The non-secret, displayable portion of an API key (e.g. shown in the dashboard so an owner can identify a key without seeing the full secret).                                                                                                                                            |
| **Quota**           | The bounded context and mechanism enforcing per-owner ingestion limits (e.g. logs/month). Where the "richness" that `LogEntry` deliberately lacks actually lives.                                                                                                                         |
| **Revoke**          | Deactivating an API key so it can no longer authenticate ingestion requests, without deleting its history.                                                                                                                                                                                |
| **Secret**          | The full, high-entropy API key value shown to the owner exactly once at creation time; only its HMAC digest is stored.                                                                                                                                                                    |
| **Value object**    | An immutable, self-validating domain type with no identity of its own (e.g. `KeyPrefix`, `HashedSecret`, `LogLevel`).                                                                                                                                                                     |

## Not yet coined

Terms that will be added once the relevant context lands: query-side read model
vocabulary (Phase 7), `iam`-specific terms beyond "owner" (Phase 2).
