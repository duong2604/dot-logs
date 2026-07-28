# Security

> Status: Draft
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [docs/README.md](../README.md)

Threat model and security-relevant design, ahead of implementation.

| Doc                                                | Status   | Purpose                                                   |
| -------------------------------------------------- | -------- | --------------------------------------------------------- |
| [threat-model.md](./threat-model.md)               | Draft    | Assets, trust boundaries, the two entry points            |
| [authentication.md](./authentication.md)           | Designed | Human (Clerk) vs. machine (API key) auth                  |
| [secrets-management.md](./secrets-management.md)   | Designed | Pepper, env vars, GitHub secrets, no `.env` in git        |
| [data-classification.md](./data-classification.md) | Draft    | Log content may carry PII/secrets — future redaction need |
