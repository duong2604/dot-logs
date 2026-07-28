# Data Classification

> Status: Draft
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [threat-model](./threat-model.md), [flows/api-key-and-ingestion](../flows/api-key-and-ingestion.md)

## Categories

| Data                                  | Classification                         | Notes                                                                                         |
| ------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------- |
| Owner identity (email, Clerk profile) | Personal data                          | Held by Clerk; Dot Logs stores only what's needed to reference the owner (e.g. Clerk user id) |
| API key secrets                       | Highly sensitive                       | Never stored in plaintext — only HMAC digest (ADR-0001)                                       |
| HMAC pepper                           | Highly sensitive                       | Server-side only, see [secrets-management.md](./secrets-management.md)                        |
| Log entries (message, metadata)       | **Unclassified / customer-controlled** | See below — this is the open risk                                                             |

## The log-content risk

Log entries are free-text/structured data written by the **customer's own application**,
not by Dot Logs. Dot Logs has no visibility or control over what a customer chooses to
log — a customer's app could log:

- End-user PII (emails, names, IP addresses) in a log message.
- Secrets accidentally logged (API keys, tokens, connection strings) by the customer's
  own code.

**As of this doc, Dot Logs performs no redaction, scrubbing, or classification of log
content.** This is a known, accepted gap at MVP scale, not an oversight — flagging it
here so it isn't silently forgotten.

## Future requirement (not yet scoped to a phase)

Before this project could reasonably claim to handle customer data responsibly at
beyond-portfolio scale, it needs:

- A documented data-retention policy for log entries.
- Optional client-side or ingestion-time redaction rules (e.g. regex-based scrubbing of
  common secret/PII patterns), configurable per owner.
- Clear customer-facing documentation that logs are stored as-is unless redaction is
  configured.

This is **not** scheduled against a roadmap phase yet. Before committing it to a phase,
write an ADR — this is exactly the kind of "add out-of-scope signal" CLAUDE.md requires a
decision record for.

## Access control (as designed)

Query access is scoped to the authenticated tenant only — the `query` context (Phase 8)
resolves `tenantId` from `AuthContext` (ADR-0006) and filters all reads by it. Reading
another tenant's logs is not a supported query path.
