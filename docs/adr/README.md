# Architecture Decision Records

> Status: Accepted
> Last updated: 2026-07-31 · Owner: Danny · Reviewers: — · Related: [docs/README.md](../README.md), [templates/adr.md](../templates/adr.md)

Canonical ADR index. This replaces the ADR list that previously lived in
`docs/PROGRESS.md` — `PROGRESS.md` now links here instead of duplicating the table.

New ADR: copy [`0000-template.md`](./0000-template.md) to `NNNN-short-title.md` (next
number) and add a row below.

| ADR                                                    | Title                                                                | Status   |
| ------------------------------------------------------ | -------------------------------------------------------------------- | -------- |
| [0001](./0001-api-key-hashing.md)                      | API key hashing: HMAC-SHA256, not argon2                             | Accepted |
| [0002](./0002-own-api-keys-vs-clerk-machine-tokens.md) | Own the API-key primitive vs. Clerk machine tokens                   | Accepted |
| [0003](./0003-self-host-redis-vs-upstash.md)           | Self-host Redis in docker-compose vs. Upstash                        | Accepted |
| [0004](./0004-api-contract-openapi.md)                 | API contract is OpenAPI-generated, no shared DTO package             | Accepted |
| [0005](./0005-env-validation-per-app.md)               | Environment variables are validated per app, not in a shared package | Accepted |
| [0006](./0006-tenancy-model.md)                        | Tenancy model — ownership is keyed by `tenantId`, not `userId`       | Accepted |
| [0007](./0007-neon-serverless-driver-ws.md)            | Neon serverless driver over WebSocket (`ws`), not the HTTP driver    | Accepted |
| [0008](./0008-adopt-ddh-pragmatic-standard.md)         | Adopt DDH as a pragmatic (YAGNI) reference standard                  | Accepted |
| [0009](./0009-log-pipeline-clickhouse-nats.md)         | Log storage & ingestion pipeline — ClickHouse + NATS JetStream       | Accepted |
| [0010](./0010-networkless-clerk-jwt-verification.md)   | Networkless Clerk JWT verification via `jwtKey`                      | Accepted |
| [0011](./0011-cache-aside-tenant-resolution.md)        | Cache-aside tenant resolution (`IdentityResolverService`)            | Accepted |

<!-- Add new ADRs here as they are written. -->
