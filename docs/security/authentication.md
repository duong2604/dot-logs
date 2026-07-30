# Authentication

> Status: Designed
> Last updated: 2026-07-30 · Owner: Danny · Reviewers: — · Related: [flows/human-auth](../flows/human-auth.md), [flows/api-key-and-ingestion](../flows/api-key-and-ingestion.md), ADR-0002, ADR-0006, [threat-model](./threat-model.md)

Dot Logs has two independent authentication mechanisms. They are never mixed — a route
either authenticates a human via Clerk, or a machine via an API key, never both.

## Human authentication (Phase 4)

- Provider: **Clerk**, used for `apps/dashboard` and `apps/landing`.
- The backend (`apps/api`) verifies the Clerk-issued JWT **networklessly** — via a
  pre-loaded `jwtKey` (JWKS/PEM public key), never a per-request call out to Clerk. This
  is a non-negotiable decision in `CLAUDE.md`.
- Enforcement: a global `ClerkAuthGuard` + `Reflector`-driven `@Public()` decorator so
  specific routes (e.g. `/health`) opt out of auth explicitly rather than every guarded
  route opting in.
- The guard also lazy-provisions a personal tenant + membership on first auth (via
  `TenantRepository.createPersonalTenantWithOwner`, implemented in Phase 3) and resolves
  `AuthContext { tenantId, userId, role }` — ownership is keyed by `tenantId`, never
  `userId`. See ADR-0006.
- Full flow: [flows/human-auth.md](../flows/human-auth.md).

## Machine authentication (Phase 6/7)

- We **own the API-key primitive** — issuance and verification — rather than using
  Clerk's machine tokens. See ADR-0002 for the reasoning.
- Keys are 256-bit random secrets; verification uses **HMAC-SHA256 + a server-side
  pepper**, not a slow password hash like argon2 (API keys are already high-entropy, and
  ingestion is a hot path). See ADR-0001.
- A key's plaintext secret is shown to the owner exactly once, at creation. Only its HMAC
  digest is ever stored.
- Full flow: [flows/api-key-and-ingestion.md](../flows/api-key-and-ingestion.md).

## Why they're separate

|              | Human auth                     | Machine auth                                |
| ------------ | ------------------------------ | ------------------------------------------- |
| Actor        | Dashboard User (browser)       | Log-emitting application (server-to-server) |
| Credential   | Clerk session → JWT            | Self-issued API key                         |
| Verification | JWT signature, networkless     | HMAC-SHA256 + pepper, constant-time compare |
| Lifetime     | Session-based, short-lived JWT | Long-lived until revoked                    |
| Owned by     | Clerk (external)               | Dot Logs (ADR-0002)                         |

Mixing these (e.g. accepting a Clerk JWT on the ingestion endpoint, or an API key on
dashboard routes) is out of scope and not a supported pattern.
