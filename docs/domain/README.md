# Domain

> Status: Draft
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [architecture/context-map](../architecture/context-map.md)

Ubiquitous language and per-bounded-context detail.

| Doc                          | Status            | Purpose                                                      |
| ---------------------------- | ----------------- | ------------------------------------------------------------ |
| [glossary.md](./glossary.md) | Draft             | Seed ubiquitous language, shared across contexts             |
| `iam.md`                     | Planned — Phase 2 | Human identity context detail (not created yet)              |
| `api-keys.md`                | Planned — Phase 5 | Flagship context: aggregate, invariants, HMAC hashing detail |
| `ingestion.md`               | Planned — Phase 6 | Log acceptance, `LogWriter` port, quota interaction          |
| `quota.md`                   | Planned — Phase 6 | Per-owner limit enforcement                                  |
| `query.md`                   | Planned — Phase 7 | CQRS read side                                               |

Per-context docs are written using
[templates/bounded-context.md](../templates/bounded-context.md) when each context's phase
lands — not before (see CLAUDE.md → "Work one phase at a time").
