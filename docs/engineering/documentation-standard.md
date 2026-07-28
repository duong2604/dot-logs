# Documentation Standard

> Status: Accepted
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [agent-workflow](./agent-workflow.md)

This is the docs-as-code rulebook for Dot Logs. Every doc in `docs/` follows it.

## Standard header

Every doc file starts with this block, right after the H1 title:

```md
> Status: Draft | Proposed | Designed | Accepted | Implemented | Deprecated
> Last updated: YYYY-MM-DD · Owner: Danny · Reviewers: — · Related: <ADR/flows/links>
```

### Status values

| Status      | Meaning                                                                     |
| ----------- | --------------------------------------------------------------------------- |
| Draft       | Being explored, may change shape entirely.                                  |
| Proposed    | A concrete proposal exists, not yet reviewed/agreed.                        |
| Designed    | Agreed and detailed enough to implement, but no code exists yet.            |
| Accepted    | A decision or convention is in force (used for ADRs, standards, templates). |
| Implemented | The thing the doc describes exists in the repo today.                       |
| Deprecated  | No longer current; kept for history, points to its replacement.             |

**Never mark a doc `Implemented` for a feature that has no code behind it.** If a doc
mixes built and unbuilt parts (e.g. `architecture/overview.md`), give the doc itself the
status of its least-built part and annotate individual sections/diagram nodes inline
(e.g. "Implemented: skeleton only" vs "Planned").

## Formatting rules

- English, sentence case for headings (`## Deployment flow`, not `## Deployment Flow`).
- One H1 per file, matching the file's purpose, immediately followed by the standard header.
- **Diagrams: Mermaid only.** No screenshots, no exported images, no draft.io links — they
  rot and don't diff. Use fenced ` ```mermaid ` blocks so GitHub renders them inline.
  (`docs/images/system-design.png` predates this rule and is grandfathered, not a
  precedent — do not add new images.)
- Prefer tables over prose for comparisons (env var matrices, version pins, status lists).
- Link, don't duplicate: if a fact lives in an ADR, `tech-stack.md`, or `CLAUDE.md`, link
  to it instead of restating it. Restated facts drift out of sync.
- Every folder under `docs/` has a `README.md` index listing its docs with their Status,
  including docs that don't exist yet (`Status: Planned`, no stub file created for those).

## Documentation Definition of Done

A change is not done until its docs are updated — **in the same commit** as the code (or,
for docs-only work, in the same commit as the doc change it's paired with):

| Change                                      | Update                                                                |
| ------------------------------------------- | --------------------------------------------------------------------- |
| Directory/module structure changes          | `architecture/project-structure.md`                                   |
| A business or execution flow changes        | the relevant `flows/*.md`                                             |
| A new domain term or concept is introduced  | `domain/glossary.md` or the bounded-context doc                       |
| A significant/irreversible decision is made | a new ADR in `docs/adr/` (see [adr/README.md](../adr/README.md))      |
| A dependency or stack choice changes        | `architecture/tech-stack.md` + `CLAUDE.md` "Pinned versions" + an ADR |
| Auth, secrets, or deploy behavior changes   | the relevant `security/*.md` or `operations/*.md`                     |

If none of the rows apply, say so explicitly in the PR/commit description rather than
skipping the check silently.

## Ownership

`Owner: Danny` on every doc for now (solo project). `Reviewers: —` until a second
contributor exists — do not invent reviewer names.
