# Flow: Human Authentication

> Status: Implemented
> Last updated: 2026-08-05 · Owner: Danny · Reviewers: — · Related: [security/authentication](../security/authentication.md), ADR-0002, ADR-0006, ADR-0010, ADR-0011, Phase 4

How a Dashboard User authenticates, as built in AUTH-1..6. The static UI this flow drives
(sign-in/up pages, dashboard shell) was built in Phase 2 — see
[ui-architecture.md](../architecture/ui-architecture.md).

The guard also lazy-provisions a personal tenant + membership and resolves
`AuthContext { tenantId, userId, role }` — see ADR-0006 for the tenancy model, ADR-0010 for
why verification is networkless. `Tenant`/`Membership` persistence
(`TenantRepository.createPersonalTenantWithOwner`) was built in Phase 3 (see
[data-model.md](../architecture/data-model.md)).

## Business flow

1. A visitor opens `apps/dashboard` and clicks "Sign in" (or "Sign up") — including via
   `apps/landing`'s CTAs, which link to the dashboard's sign-in/up routes over an absolute,
   env-driven URL (`NEXT_PUBLIC_DASHBOARD_URL`, AUTH-3); `apps/landing` never talks to Clerk
   itself.
2. Clerk's embedded `<SignIn>`/`<SignUp>` widgets (`app/(auth)/sign-in`,
   `app/(auth)/sign-up`, catch-all routes) collect credentials. Dot Logs never sees or
   stores raw credentials — Clerk owns that entirely.
3. On success, Clerk issues a session in the browser. `apps/dashboard`'s `proxy.ts`
   (`clerkMiddleware` + `createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)'])`) redirects
   any signed-out visitor hitting a non-auth route to `/sign-in`.
4. Every subsequent request from `apps/dashboard` to `apps/api` attaches a fresh Clerk
   session JWT as `Authorization: Bearer <token>` — via `useApiClient()`
   (`lib/api-client.ts`, Client Components, `useAuth().getToken()`) or `apiFetch()`
   (`lib/api-client.server.ts`, Server Components/Actions, `auth().getToken()`). The token
   is fetched per call, never cached.
5. `apps/api` verifies the JWT **networklessly** (no call out to Clerk per request, see
   ADR-0010) and resolves the caller's identity from its claims.
6. Routes marked `@Public()` (e.g. `/health`) skip authentication entirely. Routes marked
   `@RequiresTenant()` additionally resolve (or lazy-provision) the caller's personal
   tenant. Any other route just resolves a bare `userId`.
7. Any route without a valid JWT is rejected with `401 Unauthorized`.
8. CORS: `apps/api`'s `main.ts` calls `app.enableCors({ origin: DASHBOARD_ORIGIN })` — only
   the dashboard's origin (default `http://localhost:3000`) may call the API from a
   browser.

## Code-execution flow

`ClerkAuthGuard` (`apps/api/src/modules/iam/interface/guards/clerk-auth.guard.ts`) is
registered globally via `APP_GUARD` in `iam.module.ts`, so it runs on every request:

1. `Reflector.getAllAndOverride(IS_PUBLIC_KEY, ...)` checks the handler/class for
   `@Public()` — if set, `canActivate` returns `true` immediately, no token check.
2. Otherwise it extracts the token from `Authorization: Bearer <token>` (regex match); a
   missing header throws `UnauthorizedException`.
3. It verifies the JWT with `@clerk/backend`'s `verifyToken(token, { jwtKey })` — `jwtKey`
   is the **PEM public key** from `CLERK_JWT_KEY` (not JWKS), stored in `.env` as one line
   with literal `\n` escapes and un-escaped at read time
   (`config.get('CLERK_JWT_KEY').replace(/\\n/g, '\n')`). Verification never calls
   `secretKey` and never reaches out to Clerk over the network — see ADR-0010. A failed or
   thrown verify throws `UnauthorizedException`.
4. On success it has a Clerk `userId` (`payload.sub`). It then checks
   `Reflector.getAllAndOverride(REQUIRES_TENANT_KEY, ...)` for `@RequiresTenant()`:
   - **Not set:** attaches `request.auth = { userId }` — no DB lookup.
   - **Set:** calls `IdentityResolverService.resolvePersonalContext(userId)`, which is
     **cache-aside** (ADR-0011): it first calls `CachePort.get('iam:auth:{userId}')`; on a
     hit it rebuilds `{ tenantId, userId, role }` from the cached `{ tenantId, role }`
     payload and returns immediately — no DB call at all. On a miss (including a Redis
     outage, which degrades to the same `null`) it falls through to the existing DB
     resolution: looks up `MembershipRepository.findByUserId`; on a hit, returns the
     existing `{ tenantId, userId, role }`. On a miss, calls
     `TenantRepository.createPersonalTenantWithOwner(userId)` and returns the new
     `{ tenantId, userId, role: 'owner' }`; if that throws (a concurrent first-request
     race), it re-reads the membership and returns the winner, rethrowing only if the
     re-read also comes up empty. Every DB-resolved path then calls
     `CachePort.set('iam:auth:{userId}', { tenantId, role }, 300)` before returning. The
     full `AuthContext` is attached to `request.auth`.
5. `@CurrentAuth()` (a param decorator) reads `request.auth` and injects it into the
   controller method as `AuthContext` — only meaningful paired with `@RequiresTenant()`.

`GET /me` (`interface/controllers/me.controller.ts`) is the only route using this today —
`@RequiresTenant()` + `@CurrentAuth()`, returning `{ tenantId, userId, role }` verbatim.
It exists as a **temporary AUTH-6 debug proof** (surfaced in the dashboard's Overview page
via `components/overview/auth-debug-card.tsx`) that the guard → resolver → repositories →
DB → UI chain works end to end, not a real product feature — expect it to be removed or
relocated before the sprint closes.

## Sequence

```mermaid
sequenceDiagram
    participant U as Dashboard User (browser)
    participant C as Clerk (external)
    participant D as apps/dashboard
    participant A as apps/api (ClerkAuthGuard)
    participant R as IdentityResolverService
    participant Ca as platform.CachePort (Redis)

    U->>D: Open dashboard, click Sign in
    D->>C: Embedded <SignIn> widget
    U->>C: Submit credentials / OAuth
    C-->>D: Session (browser)
    D->>A: API request + Authorization: Bearer <Clerk JWT>
    A->>A: Reflector checks @Public()
    alt route is public
        A-->>D: 200 (auth skipped)
    else route requires auth
        A->>A: verifyToken(token, { jwtKey: CLERK_JWT_KEY PEM }) — networkless
        alt invalid or expired
            A-->>D: 401 Unauthorized
        else valid
            A->>A: Reflector checks @RequiresTenant()
            alt tenant not required
                A->>A: request.auth = { userId }
            else tenant required
                A->>R: resolvePersonalContext(userId)
                R->>Ca: get(iam:auth:{userId})
                alt cache hit (or Redis down — degrades to miss below)
                    Ca-->>R: { tenantId, role }
                else cache miss
                    Ca-->>R: null
                    R->>R: membership lookup, else createPersonalTenantWithOwner (idempotent)
                    R->>Ca: set(iam:auth:{userId}, { tenantId, role }, ttl=300s)
                end
                R-->>A: AuthContext { tenantId, userId, role }
                A->>A: request.auth = AuthContext
            end
            A-->>D: 200 + resource (@CurrentAuth() in the controller)
        end
    end
```

## Out of scope for this flow

Machine-to-machine auth (log-emitting applications) is a separate flow — see
[api-key-and-ingestion.md](./api-key-and-ingestion.md). It deliberately does **not** use
Clerk — see ADR-0002.
