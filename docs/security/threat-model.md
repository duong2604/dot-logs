# Threat Model

> Status: Draft
> Last updated: 2026-07-30 · Owner: Danny · Reviewers: — · Related: [authentication](./authentication.md), [secrets-management](./secrets-management.md), ADR-0001, ADR-0002, ADR-0003

Early-stage threat model, written against the Phase 0–3 implementation (DB now real; auth
still design-only) and the Phase 4/6/7 designs. Revisit and deepen this as each phase
actually ships — a threat model for unbuilt code is a hypothesis, not a guarantee.

## Assets

| Asset                          | Why it matters                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Owner identity (Clerk account) | Controls access to that owner's API keys and logs                                                      |
| API key secrets                | Full-entropy secret; possession = ability to ingest logs as that owner                                 |
| HMAC pepper                    | Server-side secret; without it, a stolen DB alone can't forge valid keys                               |
| Log data                       | Customer-supplied, may contain PII or secrets — see [data-classification.md](./data-classification.md) |
| Postgres (Neon)                | Stores hashed keys, owner records, log entries                                                         |
| Redis (self-hosted)            | Caches key lookups, batches usage/last-used writes                                                     |
| Clerk JWT / session            | Identity assertion for the dashboard                                                                   |

## Trust boundaries and entry points

Dot Logs has **two** external entry points, authenticated differently — see
[authentication.md](./authentication.md):

```mermaid
flowchart TB
    subgraph untrusted["Untrusted — public internet"]
        dashUser(("Dashboard User"))
        logApp(("Log-emitting Application"))
    end

    subgraph clerkZone["External SaaS — trusted third party"]
        clerk["Clerk"]
    end

    subgraph trusted["Dot Logs — trusted zone (docker-compose network)"]
        api["apps/api"]
        redis[("Redis")]
        pepperEnv["Pepper (env, not in DB)"]
    end

    subgraph dataZone["Managed data — trusted, network-isolated"]
        pg[("Postgres — Neon")]
    end

    dashUser -->|"Entry point 1: Clerk JWT"| api
    logApp -->|"Entry point 2: API key"| api
    api -.->|verify JWT, networkless| clerk
    api --> redis
    api --> pg
    api -.-> pepperEnv
```

- **Entry point 1 — human auth:** `apps/dashboard` → `apps/api`, Clerk JWT. Compromise
  path: stolen/forged JWT, XSS in dashboard, Clerk account takeover.
- **Entry point 2 — machine auth:** log-emitting application → `apps/api` ingestion
  route, API key. Compromise path: leaked key (e.g. committed to a public repo, logged in
  cleartext), brute force (mitigated by 256-bit entropy), timing attack on comparison
  (mitigated by constant-time compare — see
  [api-key-and-ingestion.md](../flows/api-key-and-ingestion.md)).
- **Pepper** lives only in server-side env/secret storage, never in the database. A
  Postgres dump alone is insufficient to forge valid API keys — see
  [secrets-management.md](./secrets-management.md).
- **Redis** is co-located and trusted (same docker-compose network, not exposed
  publicly) — see ADR-0003.

## Not yet modeled (revisit as these phases land)

- Rate limiting / abuse on the ingestion endpoint (Phase 7).
- Multi-tenant isolation guarantees at the query layer (Phase 8) — the `tenantId`
  filtering rule is recorded in ADR-0006; this item is about verifying it holds under
  attack, not about the decision itself.
- Supply-chain risk on `packages/sdk` once customers embed it (Phase 7).
- Log data redaction — see [data-classification.md](./data-classification.md).
