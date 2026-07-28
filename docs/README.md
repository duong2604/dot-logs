# Dot Logs — Documentation

> Status: Accepted
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: CLAUDE.md

Docs-as-code for Dot Logs: every doc lives next to the code it describes, in Markdown,
reviewed the same way code is. Full rules: [engineering/documentation-standard.md](./engineering/documentation-standard.md).

**Start here if you're new to the repo:** read `CLAUDE.md` (agent operating manual),
then [PROGRESS.md](./PROGRESS.md) (what's actually done), then
[architecture/overview.md](./architecture/overview.md) (the system, honestly labeled by
what's built vs. designed).

## Map

| Folder                                    | Purpose                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------ |
| [adr/](./adr/README.md)                   | Architecture Decision Records — significant, irreversible decisions      |
| [engineering/](./engineering/README.md)   | Documentation standard, agent workflow, coding conventions, git workflow |
| [architecture/](./architecture/README.md) | System overview, real project structure, bounded-context map, tech stack |
| [domain/](./domain/README.md)             | Ubiquitous language glossary + per-bounded-context docs                  |
| [flows/](./flows/README.md)               | Business + code-execution flow docs with sequence diagrams               |
| [security/](./security/README.md)         | Threat model, authentication, secrets management, data classification    |
| [operations/](./operations/README.md)     | Deployment, environments, CI/CD, runbooks                                |
| [templates/](./templates/README.md)       | Copy-paste starting points for every doc type above                      |
| [PROGRESS.md](./PROGRESS.md)              | Living state tracker — the only source of truth for "what is done"       |

## The one rule that matters most

**Never document a not-yet-built feature as "Implemented."** Every doc carries a
`Status` in its header (Draft / Proposed / Designed / Accepted / Implemented /
Deprecated) — read it before trusting anything the doc describes as real. See
[engineering/documentation-standard.md](./engineering/documentation-standard.md#status-values)
for exact definitions.
