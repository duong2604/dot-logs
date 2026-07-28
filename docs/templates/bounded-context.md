# Template: Bounded Context Doc

> Status: Accepted
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [domain/README.md](../domain/README.md), [architecture/context-map](../architecture/context-map.md)

Copy this for a new `docs/domain/<context>.md` **when that context's phase actually
lands** — not before (see CLAUDE.md → "Work one phase at a time").

---

# Context: <name>

> Status: Implemented
> Last updated: YYYY-MM-DD · Owner: Danny · Reviewers: — · Related: [context-map](../architecture/context-map.md), <ADRs>

## Purpose

What this context is responsible for, one paragraph.

## Aggregates & value objects

| Name | Kind                     | Invariants it guards |
| ---- | ------------------------ | -------------------- |
| ...  | Aggregate / Value object | ...                  |

## Ports

| Port | Purpose | Adapter(s) |
| ---- | ------- | ---------- |
| ...  | ...     | ...        |

## Domain events published

| Event | Consumed by | Notes                                                                |
| ----- | ----------- | -------------------------------------------------------------------- |
| ...   | ...         | (note if deliberately _not_ an event — see CLAUDE.md modeling notes) |

## Cross-context dependencies

What this context reads/depends on from other contexts, and how (event vs. contract type
— never a direct domain import).

## Related docs

Flows, ADRs, glossary terms this context introduces.
