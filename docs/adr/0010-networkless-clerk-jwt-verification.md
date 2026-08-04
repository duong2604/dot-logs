# ADR-0010: Networkless Clerk JWT verification via jwtKey

- Status: accepted
- Date: 2026-08-04

## Context

`apps/dashboard` authenticates humans via Clerk; every request it makes to `apps/api`
carries the resulting session JWT. `apps/api` needs to verify that JWT on (almost) every
request — it sits on the hot path of every dashboard interaction, not just login.

Clerk offers two ways to verify a session JWT server-side:

- A per-request call to Clerk's backend API (`authenticateRequest` / session
  introspection), which confirms the session is still valid _right now_.
- Offline signature verification against Clerk's public key, using only data available
  locally.

A per-request network call couples every authenticated request's latency and success to
Clerk's API being reachable and fast. For a JWT-based session (already a self-contained,
signed, short-lived credential), that coupling buys real-time revocation but costs
availability and latency on every single request — the wrong trade for this product's hot
path.

This is a separate concern from ADR-0002: that ADR is about **machine** authentication
(API keys embedded in customer services on the ingest path) and deliberately avoids Clerk
entirely. This ADR is about **human** authentication (Clerk is already the chosen
provider) and is only about _how_ the JWT it issues gets verified.

## Decision

Verify the Clerk session JWT **offline** using `@clerk/backend`'s
`verifyToken(token, { jwtKey })`, never a per-request call to Clerk and never `secretKey`.

- `jwtKey` is the **PEM public key** (Clerk dashboard → Configure → API keys → "Show JWT
  public key"), not a JWKS URL — Clerk's session JWTs are verifiable against a single
  static key, so there is no rotation/multi-key problem that would justify a JWKS fetch.
- The key is stored in `.env` as `CLERK_JWT_KEY`, one line with literal `\n` escapes
  (`.env` files can't hold real newlines cleanly), and un-escaped at the call site
  (`.replace(/\\n/g, '\n')`) before being passed to `verifyToken`. Validated present at
  Nest boot via `EnvironmentVariables` (class-validator), fail-fast per ADR-0005.
- `ClerkAuthGuard` reads it via `ConfigService` per request (cheap — no I/O, just a
  validated in-memory value) and calls `verifyToken` synchronously against local CPU only.

## Consequences

- (+) Auth verification has no latency or availability dependency on Clerk's API being up
  — a Clerk outage doesn't take down every authenticated route in the product.
- (+) Simpler mental model: pure signature + expiry verification, no session-store lookup.
- (−) **No instant revocation.** A session Clerk considers revoked (user banned, forced
  sign-out, session explicitly invalidated) is still accepted by `apps/api` until the JWT's
  own `exp` claim passes, because we never ask Clerk whether the session is still live.
  Clerk session JWTs are short-lived by default, which bounds the blast radius but doesn't
  eliminate it.
- **Reactivation trigger:** if a real requirement for immediate session kill emerges
  (compliance, incident response), revisit. Options at that point: a periodically
  refreshed JWKS cache (still avoids a network call _per request_, just moves the network
  cost off the request path) or, for the specific routes that need it, a direct Clerk
  backend introspection call accepted as a deliberate latency/availability trade for that
  route only.

## Alternatives considered

- **JWKS endpoint, fetched and cached** — avoids a per-request network call once warm, but
  adds a moving part (cache TTL, rotation handling) that buys nothing while Clerk exposes a
  single static PEM key for this use case. Revisit if Clerk's session-JWT signing key
  rotation model changes.
- **Clerk backend API call per request** (`authenticateRequest` / session introspection) —
  gives real-time revocation but makes every authenticated request in the product depend
  on Clerk's API latency and uptime. Rejected: the guard runs on effectively every
  dashboard request, so this is not an occasional cost, it's the hot path.
