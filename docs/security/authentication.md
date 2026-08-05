# Authentication

> Status: Implemented (human section)
> Last updated: 2026-08-05 · Owner: Danny · Reviewers: — · Related: [flows/human-auth](../flows/human-auth.md), [flows/api-key-and-ingestion](../flows/api-key-and-ingestion.md), ADR-0002, ADR-0006, ADR-0010, ADR-0011, [threat-model](./threat-model.md)

Dot Logs has two independent authentication mechanisms. They are never mixed — a route
either authenticates a human via Clerk, or a machine via an API key, never both.

## Human authentication (Phase 4)

- Provider: **Clerk**, used for `apps/dashboard` only. `apps/landing` is marketing-only
  and has zero Clerk runtime dependency — its "Sign in"/"Get started" CTAs link out to the
  dashboard's sign-in/up routes via an absolute, env-validated URL
  (`NEXT_PUBLIC_DASHBOARD_URL`, AUTH-3), never a Clerk import.
- The backend (`apps/api`) verifies the Clerk-issued session JWT **networklessly** — via
  `@clerk/backend`'s `verifyToken(token, { jwtKey })`, where `jwtKey` is the **PEM public
  key** from `CLERK_JWT_KEY` (not JWKS), never `secretKey` and never a per-request call out
  to Clerk. This is a non-negotiable decision in `CLAUDE.md` — see ADR-0010 for the full
  rationale and trade-offs (notably: no instant revocation).
- Enforcement: a global `ClerkAuthGuard` (`APP_GUARD`) + `Reflector`-driven `@Public()`
  decorator so specific routes (e.g. `/health`) opt out of auth explicitly rather than
  every guarded route opting in.
- Tenant resolution is opt-in per route via `@RequiresTenant()` — only those routes pay
  for the DB lookup. On success the guard lazy-provisions a personal tenant + membership on
  first auth (via `TenantRepository.createPersonalTenantWithOwner`, implemented in
  Phase 3, idempotent under a concurrent-first-request race) and resolves the full
  `AuthContext { tenantId, userId, role }`; other routes get a bare `{ userId }`.
  Ownership is keyed by `tenantId`, never `userId` — see ADR-0006. `@CurrentAuth()`
  injects the resolved context into the controller.
- The resolved `AuthContext` is cache-aside cached (`platform.CachePort` → Redis, key
  `iam:auth:{userId}`, TTL 300s — see ADR-0011). A role change or tenant reassignment for
  an already-cached user takes effect within at most one TTL, not instantly — the same
  bounded-staleness trust model as the JWT `exp`-bound revocation above (ADR-0010).
- CORS: `apps/api` only accepts browser requests from `DASHBOARD_ORIGIN` (env var,
  defaults to `http://localhost:3000`).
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
