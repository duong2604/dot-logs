# Domain

> Status: Draft
> Last updated: 2026-07-30 · Owner: Danny · Reviewers: — · Related: [architecture/context-map](../architecture/context-map.md)

Ubiquitous language and per-bounded-context detail.

| Doc                          | Status            | Purpose                                                                                                                                                                |
| ---------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [glossary.md](./glossary.md) | Draft             | Seed ubiquitous language, shared across contexts                                                                                                                       |
| `iam.md`                     | Planned — Phase 4 | Human identity + tenancy context detail (not created yet — `Tenant`/`Membership` persistence exists as of Phase 3, see [data-model.md](../architecture/data-model.md)) |
| `api-keys.md`                | Planned — Phase 6 | Flagship context: aggregate, invariants, HMAC hashing detail                                                                                                           |
| `ingestion.md`               | Planned — Phase 7 | Log acceptance, `LogWriter` port, quota interaction                                                                                                                    |
| `quota.md`                   | Planned — Phase 7 | Per-owner limit enforcement                                                                                                                                            |
| `query.md`                   | Planned — Phase 8 | CQRS read side                                                                                                                                                         |

Per-context docs are written using
[templates/bounded-context.md](../templates/bounded-context.md) when each context's phase
lands — not before (see CLAUDE.md → "Work one phase at a time").
