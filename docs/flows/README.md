# Flows

> Status: Designed
> Last updated: 2026-07-31 · Owner: Danny · Reviewers: — · Related: [architecture/context-map](../architecture/context-map.md)

Business-flow + code-execution descriptions with a Mermaid sequence diagram, for flows
whose design is settled enough to build against.

| Doc                                                    | Status            | Purpose                                                                                  |
| ------------------------------------------------------ | ----------------- | ---------------------------------------------------------------------------------------- |
| [human-auth.md](./human-auth.md)                       | Designed          | Dashboard User sign-in → networkless Clerk JWT verification                              |
| [api-key-and-ingestion.md](./api-key-and-ingestion.md) | Designed          | API key issuance, then log ingestion authenticated by that key                           |
| `quota-enforcement.md`                                 | Planned — Phase 7 | Not created yet; quota check detail currently lives inside `api-key-and-ingestion.md`    |
| `log-query-and-search.md`                              | Planned — Phase 8 | Not created yet — CQS read-side flow                                                     |
| `live-log-streaming.md`                                | Planned — Phase 8 | Not created yet — SSE Gateway push-based live tail, separate from query/search, ADR-0009 |

New flow docs use [templates/data-flow.md](../templates/data-flow.md).
