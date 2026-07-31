# Architecture

> Status: Designed
> Last updated: 2026-07-31 · Owner: Danny · Reviewers: — · Related: [docs/README.md](../README.md)

How the system is shaped, what's real today, and what's designed but not built.

| Doc                                                      | Status      | Purpose                                                                                                            |
| -------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| [overview.md](./overview.md)                             | Designed    | C4 context + container view (Mermaid)                                                                              |
| [project-structure.md](./project-structure.md)           | Implemented | Real current repo tree, updated on every structural change                                                         |
| [context-map.md](./context-map.md)                       | Designed    | The five bounded contexts and how they relate                                                                      |
| [tech-stack.md](./tech-stack.md)                         | Implemented | Canonical stack + pinned versions, links to ADRs                                                                   |
| [ui-architecture.md](./ui-architecture.md)               | Implemented | Design system (`packages/ui`) vs app-specific layers, tokens, mock → generated-types path                          |
| [observability-pipeline.md](./observability-pipeline.md) | Designed    | Log ingestion pipeline design (SDK → ingest → NATS JetStream → Log Workers → ClickHouse → SSE live tail), ADR-0009 |
