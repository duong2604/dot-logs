# Flow: API Key Issuance & Log Ingestion

> Status: Designed
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [security/authentication](../security/authentication.md), [security/secrets-management](../security/secrets-management.md), ADR-0001, ADR-0002, ADR-0003, Phases 5 & 6

Design for how an owner issues an API key, and how a log-emitting application uses it to
ingest logs. **No code exists yet** — this is the design Phases 5 (`api-keys`) and 6
(`ingestion`, `quota`) implement against.

## Business flow

1. An authenticated owner (see [human-auth.md](./human-auth.md)) creates an API key from
   `apps/dashboard`.
2. `apps/api` generates a new 256-bit random secret and a non-secret prefix, computes its
   HMAC-SHA256 digest with a server-side pepper (ADR-0001), and stores the digest + prefix
   - owner — never the raw secret.
3. The full secret is returned to the owner **exactly once**. If lost, it can only be
   revoked and regenerated, never retrieved again.
4. The owner configures their log-emitting application with that secret (env var / SDK
   config).
5. The log-emitting application sends log batches to the ingestion endpoint with the API
   key attached on every request.
6. The ingestion path authenticates the key (HMAC recompute + compare), checks the
   owner's quota, and — if both pass — durably writes the batch and accepts the request.
7. If the key is invalid/revoked → `401`. If quota is exceeded → `429`, no logs written.
8. Key last-used tracking and quota usage are **not** written synchronously per request —
   they're cached (Redis + LRU) and flushed in batches, because `ApiKeyUsed` is
   deliberately not a domain event (see CLAUDE.md → "Context-specific modeling notes").

## Code-execution flow

**Issuance (`api-keys` context, Phase 5):**

1. `CreateApiKeyCommand` handler (CQRS) orchestrates: generate secret + prefix (value
   objects `KeyPrefix`, `HashedSecret`), enforce the "max 5 active keys per owner"
   set-based invariant via `repository.countActiveByOwner()`, persist via
   `ApiKeyRepository` port (Drizzle adapter).
2. Returns the plaintext secret once in the command response DTO — never persisted,
   never logged.

**Ingestion (`ingestion` + `quota` contexts, Phase 6):**

1. `ApiKeyGuard` extracts the key from the request, parses the prefix, and looks it up —
   cache first (Redis/LRU), falling back to `ApiKeyRepository.findByPrefix()` on miss and
   populating the cache.
2. Recomputes `HMAC-SHA256(providedSecret, pepper)` and compares it to the stored digest
   using a constant-time comparison. Rejects if mismatched or the key is revoked.
3. On success, attaches the resolved owner to the request and proceeds.
4. The ingestion use-case calls the `quota` port to check/reserve capacity for the batch
   size before writing anything.
5. If quota allows, the batch is written via the `LogWriter` port (Postgres adapter first;
   swappable to ClickHouse later without touching the domain layer).
6. Last-used timestamp and quota usage updates are enqueued for a **batched** async write
   — not performed synchronously in the request path.

## Sequence

```mermaid
sequenceDiagram
    participant O as Dashboard User (owner)
    participant D as apps/dashboard
    participant A as apps/api (api-keys context)
    participant L as Log-emitting Application
    participant G as ApiKeyGuard (ingestion context)
    participant Qt as quota context
    participant W as LogWriter port (Postgres)
    participant R as Redis (key cache + batched usage)

    O->>D: Create API key
    D->>A: POST /api-keys (Clerk JWT)
    A->>A: Generate secret + prefix, HMAC-SHA256(secret, pepper)
    A-->>D: 201 + full secret (shown once)
    O->>L: Configure secret in log-emitting application
    L->>G: POST /logs + API key header
    G->>R: Lookup key by prefix (cache)
    alt cache miss
        G->>A: ApiKeyRepository.findByPrefix (DB)
        A-->>G: Hashed secret + owner + revoked flag
        G->>R: Populate cache
    end
    G->>G: Recompute HMAC, constant-time compare
    alt key invalid or revoked
        G-->>L: 401 Unauthorized
    else key valid
        G->>Qt: Check/reserve quota for owner
        alt quota exceeded
            Qt-->>L: 429 Too Many Requests
        else within quota
            G->>W: Write log batch
            W-->>G: Ack
            G-->>L: 202 Accepted
            G->>R: Enqueue batched last-used/usage update
        end
    end
```
