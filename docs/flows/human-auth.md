# Flow: Human Authentication

> Status: Designed
> Last updated: 2026-07-30 · Owner: Danny · Reviewers: — · Related: [security/authentication](../security/authentication.md), ADR-0002, ADR-0006, Phase 4

Design for how a Dashboard User authenticates. **The guard itself doesn't exist yet** —
this is the design Phase 4 implements against. The static UI this flow will eventually
drive (sign-in page, dashboard shell) already exists from Phase 2 — see
[ui-architecture.md](../architecture/ui-architecture.md).

The guard described below also lazy-provisions a personal tenant + membership and
resolves `AuthContext { tenantId, userId, role }` — see ADR-0006 for the tenancy model
this flow implements against. The `Tenant`/`Membership` persistence and repositories
(`TenantRepository.createPersonalTenantWithOwner`) already exist as of Phase 3 (see
[data-model.md](../architecture/data-model.md)); only the guard that calls them is not yet
built.

## Business flow

1. A visitor opens `apps/dashboard` and clicks "Sign in" (or "Sign up").
2. Clerk's hosted UI collects credentials (email/password, OAuth, etc.). Dot Logs never
   sees or stores raw credentials — Clerk owns that entirely.
3. On success, Clerk issues a session and a JWT to the browser.
4. Every subsequent request from `apps/dashboard` to `apps/api` carries that JWT.
5. `apps/api` verifies the JWT **networklessly** (no call out to Clerk per request) and
   resolves the caller's identity (the "owner") from its claims.
6. Routes explicitly marked `@Public()` (e.g. `/health`) skip authentication entirely.
7. Any other route without a valid JWT is rejected with `401 Unauthorized`.

## Code-execution flow

1. `ClerkAuthGuard` (global guard, or applied via `APP_GUARD`) implements `CanActivate`.
2. It uses `Reflector` to check the handler/class for `@Public()` metadata — if present,
   `canActivate` returns `true` immediately, no token check.
3. Otherwise, it extracts `Authorization: Bearer <token>` from the request.
4. It verifies the JWT signature using a pre-loaded `jwtKey` (JWKS or PEM public key,
   loaded at boot / from env — never fetched over the network per request). This is the
   non-negotiable decision recorded in `CLAUDE.md`.
5. On success, the resolved claims (Clerk user id, etc.) are attached to the request
   (e.g. `req.owner`) for the controller/use-case to consume.
6. On failure (missing, malformed, expired, bad signature), the guard throws
   `UnauthorizedException` → NestJS returns `401`.

## Sequence

```mermaid
sequenceDiagram
    participant U as Dashboard User (browser)
    participant C as Clerk (external)
    participant D as apps/dashboard
    participant A as apps/api (ClerkAuthGuard)

    U->>D: Open dashboard, click Sign in
    D->>C: Redirect to Clerk-hosted auth UI
    U->>C: Submit credentials / OAuth
    C-->>D: Session + JWT (in browser)
    D->>A: API request + Authorization: Bearer <Clerk JWT>
    A->>A: Reflector checks @Public() metadata
    alt route is public
        A-->>D: 200 (auth skipped)
    else route requires auth
        A->>A: Verify JWT signature via cached JWKS/PEM (networkless)
        alt valid
            A-->>D: 200 + resource (req.owner resolved)
        else invalid or expired
            A-->>D: 401 Unauthorized
        end
    end
```

## Out of scope for this flow

Machine-to-machine auth (log-emitting applications) is a separate flow — see
[api-key-and-ingestion.md](./api-key-and-ingestion.md). It deliberately does **not** use
Clerk — see ADR-0002.
