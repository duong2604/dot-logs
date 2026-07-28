# Template: Flow Doc

> Status: Accepted
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [flows/README.md](../flows/README.md)

Copy this for a new `docs/flows/<name>.md`. See
[human-auth.md](../flows/human-auth.md) or
[api-key-and-ingestion.md](../flows/api-key-and-ingestion.md) for filled-in examples.

---

# Flow: <Name>

> Status: Designed
> Last updated: YYYY-MM-DD · Owner: Danny · Reviewers: — · Related: <security/context/ADR links>

## Business flow

Numbered steps, plain language, actor-by-actor. What happens and why, not how it's coded.

1. ...

## Code-execution flow

Numbered steps naming the real classes/handlers/ports involved (guard, command handler,
repository, etc.) — this is the "how it's coded" version of the business flow above.

1. ...

## Sequence

```mermaid
sequenceDiagram
    participant A as ...
    participant B as ...

    A->>B: ...
```
