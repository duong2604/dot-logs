# PROGRESS — Dot Logs

> The agent reads this at the **start** of every session and updates it at the **end**.
> This is the source of truth for "what is done". If it is not checked here, assume it is
> NOT done — do not trust memory of previous sessions.

## Current phase

**Phase 5 — Cache: Redis + LRU behind a port** — status: IN PROGRESS.
Phase 4 (Auth) code/docs are all merged (AUTH-1..7); ticking its checklist box is still
deferred to AUTH-8's bookkeeping-only closure, but Phase 5 work has started ahead of that
per owner direction. CACHE-1 (infra + config only: docker-compose Redis service,
`REDIS_URL` env validation, `/health/redis` readiness) is done. CACHE-2 (`CachePort` +
`RedisCacheAdapter` in `platform/cache/`, `RedisModule` narrowed off `@Global`) is done.
CACHE-3 (`IdentityResolverService` is read-through cached) is done — TTL-only invalidation,
no explicit cache bust wired yet. CACHE-5 (cache-aside ADR + reference docs reconciled) is
done. CACHE-4 (LRU) is still deferred; ticking the Phase 5 checklist box is deferred to
CACHE-6's bookkeeping-only closure (mirrors how AUTH-8, not AUTH-7, closed Phase 4).

## Last session summary

- Built `packages/ui` — Tailwind v4 + shadcn-style components on Radix primitives
  (dialog, alert-dialog, dropdown-menu, select, tabs, tooltip, label, separator, avatar),
  `class-variance-authority`/`clsx`/`tailwind-merge`, `lucide-react`, `next-themes`,
  `sonner`. No build step — both Next apps consume it via `transpilePackages`. Design
  tokens ("terminal-calm": dark-first, zinc neutrals, violet accent, semantic log-level
  colors) live in `packages/ui/src/styles/globals.css`.
- `apps/landing`: full marketing page (header, hero with a live-tail preview, features,
  pricing teaser, CTA banner, footer) built from `packages/ui`.
- `apps/dashboard`: app shell (sidebar/topbar/mobile `Sheet`), static `/sign-in`+`/sign-up`,
  and four real pages — Overview (mock stat cards + a genuine mount-gated loading
  skeleton), API keys (flagship — table, generate/reveal/revoke against in-memory client
  state, no persistence), Logs (client-side level/search/time-range filtering with a real
  empty state), Settings (static `Tabs` placeholder sections). Removed the Phase 1
  `/health`-fetch demo (`lib/health.ts`, old `app/page.tsx`) — the codegen plumbing itself
  is untouched and ready for Phase 8.
- **ADR-0006** (tenancy model, accepted): ownership is keyed by `tenantId`, never
  `userId`; personal tenants are auto-provisioned on first auth; org support later needs
  no data migration because `api_keys`/`logs` carry `tenant_id` from day one. CLAUDE.md
  updated with the tenancy non-negotiables and the re-sequenced roadmap (P2 UI foundation
  → P3 Auth → P4 DB → P5 Cache → P6 api-keys → P7 ingestion → P8 query → P9 infra → P10
  portfolio docs). Every "Phase N" reference repo-wide (~20 docs) was shifted to match;
  new `docs/architecture/ui-architecture.md` records the design-system approach.
- **Verified in a live browser** (not just build/lint): the full generate → reveal →
  copy → revoke flow, Logs filtering down to the empty state, Settings tabs, light/dark
  toggle, and sign-in/sign-up. Two real bugs found and fixed this way: (1) a flexbox
  whitespace-collapse bug ate the space in "Don't have an account? Sign up" — fixed by
  wrapping the footer text in a single `<p>` instead of a bare Fragment; (2) a hydration
  mismatch on time-formatted table cells (mock data's `Date.now()` snapshot differs
  between the server render and client hydration) — fixed with a `useMounted()` guard
  that renders a placeholder until after mount, same pattern already used by `ModeToggle`.
- `pnpm build` and `pnpm lint` verified green from a clean checkout (`.env.local` moved
  aside, `SKIP_ENV_VALIDATION`/`NEXT_PUBLIC_SERVER_URI` unset) both before and after the
  bug fixes above.
- Small follow-up refactor on `feat/adr0006` (still within Phase 3, no phase-status change):
  namespaced the `iam` DI tokens (`TENANT_REPOSITORY`/`MEMBERSHIP_REPOSITORY` →
  `'iam.TenantRepository'`/`'iam.MembershipRepository'`) so they won't collide once other
  contexts add their own repositories, and migrated `apps/api`'s tests from Node's
  built-in `node:test` runner to Vitest to standardize tooling. No behavior change;
  `pnpm build`/`lint`/`test` green. Phase 3 itself stays unchecked below — the live-Neon
  migration + `/health/db` verification are still outstanding, blocked on `apps/api/.env`.
- Fix on `feat/adr0006`: `database.module.ts` had silently drifted from ADR-0007 — the
  `neonConfig.webSocketConstructor = ws` wiring was missing, so `ws` was an unused
  dependency and the driver only worked by accident via Node 22's global `WebSocket`.
  Restored the explicit wiring (module-level, one-time), and split the single provider
  into a `DATABASE_POOL` → `DATABASE_CONNECTION` pair so the raw `Pool` can be injected
  into `DatabaseModule.onModuleDestroy()` for a graceful `pool.end()` on shutdown. No
  behavior change to query/transaction semantics; ADR-0007 needed no edit since the code
  now matches what it already documented. `pnpm build`/`lint`/`test` green.
- DDD standard alignment on `chore/ddd-standard`: adopted domain-driven-hexagon (DDH) as a
  pragmatic (YAGNI) reference standard, replacing CLAUDE.md's old blanket "tactical DDD +
  CQRS" mandate. New `docs/engineering/architecture-standard.md` records adopt /
  adopt-when-needed (VOs/aggregate/domain-service, deferred to `api-keys` Sprint 6) / skip
  (CQRS bus, domain events, persistence mappers, Result/Either — each with a named
  reactivation trigger) buckets; **ADR-0008** (accepted) is the decision record. CLAUDE.md's
  "DDD rules" section now points at that doc instead of duplicating/contradicting it, and
  the Phase 6/8 roadmap lines were reworded to match (no `@nestjs/cqrs` bus mandate; Phase 8
  is CQS, not CQRS). Added `dependency-cruiser` (`apps/api` devDependency, 18.1.0) with
  `.dependency-cruiser.cjs` forbidding `domain/` → `infrastructure/`/`@nestjs/*`/
  `drizzle-orm` and any cross-context deep import; wired into `pnpm --filter api lint` via a
  new `depcruise` script — passes clean on current code (22 modules, 33 deps, 0 violations).
  Renamed `iam`'s files to DDH suffixes (`tenant.ts`→`tenant.entity.ts`,
  `membership.ts`→`membership.entity.ts`, `*.drizzle-repository.ts`→`*.repository.ts`,
  specs renamed to match) and updated every import; adapter **classes** kept their
  `*DrizzleRepository` names (only files renamed) to avoid colliding with the port
  interfaces' capability names. Docs + tooling only, no runtime behavior change.
  `pnpm build`/`lint`/`test` green from a clean checkout (`.env` moved aside/restored).
- Docs-only, on `docs/adr0009-log-pipeline` (still Phase 3 in progress — this is
  planning-level, same as ADR-0006/0008 landing ahead of their implementation phases):
  **ADR-0009** (accepted) decides the Phase 7 log pipeline shape — log events live in
  **ClickHouse** (not the originally-planned "Postgres now, ClickHouse later"), ingestion
  is async via **NATS JetStream** → **Log Workers** (batch ~5s, idempotent) →
  `LogWriter` port → ClickHouse, and live tail (Phase 8) is a push-based **SSE Gateway**
  fed by the workers, separate from the CQS query/search read path. New
  `docs/architecture/observability-pipeline.md` records the fuller design. Roadmap Phase 7
  split into **7a** (ClickHouse/NATS infra + `packages/sdk`) and **7b** (the actual
  pipeline); Phase 8 made explicit about the SSE Gateway. Updated in the same pass, all at
  "Planned" status only: CLAUDE.md (Stack/Data, Pinned versions, Roadmap, per-phase Docs
  DoD), `overview.md`, `data-model.md`, `tech-stack.md`, `flows/api-key-and-ingestion.md`
  (async pipeline sequence), `secrets-management.md`, `environments.md`, `deployment.md`,
  and the `adr`/`architecture`/`flows` README indexes. Notion `Dot Logs — Delivery` board
  updated to match (Sprint 7 → 7a/7b, Sprint 8 goal refined, Part-2 backlog note added for
  alerting/webhooks + analytics-dashboard epics — backlog awareness only, not added to the
  roadmap, per CLAUDE.md's logs-only MVP scope). No code changes.
- Docs-only fix on `develop`: `domain/glossary.md`'s `LogWriter` entry still described the
  pre-ADR-0009 "implemented first against Postgres, later swap to ClickHouse" plan —
  reworded to match ADR-0009 (writes to ClickHouse at Phase 7b; Postgres/Neon is metadata
  only). Grepped the rest of `docs/` + CLAUDE.md for the same stale phrasing — no other
  stragglers found (ADR-0009's own Context/Alternatives sections correctly describe the
  rejected Postgres-first option and were left as-is).
- 2026-08-01, **AUTH-1** (Sprint 4 - Auth, config-only): wired the three Clerk env vars —
  `apps/dashboard/env.ts` (t3-env) now validates `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
  (client) and `CLERK_SECRET_KEY` (server), both `.min(1)`; `apps/api/src/config/
environment-variables.ts` validates `CLERK_SECRET_KEY` and `CLERK_JWT_KEY` (PEM) via
  `@IsString() @IsNotEmpty()` — runs at Nest boot (`ConfigModule.forRoot`), not at
  `nest build`. Both apps' `.env.example` updated; `CLERK_JWT_KEY` documented as one line
  with literal `\n` escapes (`.replace(/\\n/g, '\n')` at the AUTH-4 call site). No auth
  logic added, per the ticket. `pnpm build`/`lint`/`--filter api test` green from a clean
  checkout (no `.env` present). Note: the working tree also carries AUTH-2 work
  (`ClerkProvider`, `proxy.ts` middleware, Clerk-based sign-in/up pages, `@clerk/nextjs`
  dependency) committed alongside by request — that ticket's own DoD/docs are still
  outstanding and not covered by this entry.
- 2026-08-01, **AUTH-2** (Sprint 4 - Auth, dashboard-only): completed the dashboard auth
  wiring that AUTH-1's commit had scaffolded but left non-functional (`ClerkProvider` was
  already in `app/layout.tsx`). Replaced the disabled `<AuthCard>` mock on both auth pages
  with Clerk's embedded `<SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" />` /
  `<SignUp .../>` and deleted the now-dead `components/auth/auth-card.tsx`. `proxy.ts` now
  uses `createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)'])` + `await auth.protect()` so a
  signed-out user hitting any other dashboard route is redirected. Live-browser check caught
  a real gap: without `NEXT_PUBLIC_CLERK_SIGN_IN_URL`/`NEXT_PUBLIC_CLERK_SIGN_UP_URL`,
  `auth.protect()` redirects to Clerk's hosted Account Portal instead of our own `/sign-in` —
  added both (documented in `.env.example`; read directly by the Clerk SDK, not `env.ts`,
  since our own code never touches them) and re-verified the redirect lands on our route.
  Replaced the inert placeholder dropdown in `user-menu.tsx` with Clerk's `<UserButton />`.
  Added `apps/dashboard/lib/api-client.ts` (client, `useApiClient()` hook via
  `useAuth().getToken()`) and `lib/api-client.server.ts` (server, `apiFetch()` via
  `auth().getToken()`) — both fetch a fresh token per call (never cached) against
  `NEXT_PUBLIC_SERVER_URI`; split into two files because `@clerk/nextjs/server` (pulls in
  `next/headers`) can't share a module with a `'use client'` hook without risking the server
  import leaking into the client bundle. Not wired to a real call site — no dashboard→api
  endpoint exists yet; exported ready for AUTH-6. Cleaned up stale "Phase 3" comments in
  every file touched (unrelated stale "Phase 3" copy remains in `settings/page.tsx` — out of
  this ticket's blast radius, left as-is). `pnpm build`/`lint` green from a clean checkout
  (`.env` moved aside, `SKIP_ENV_VALIDATION=1`). Verified live in a browser: signed-out
  redirect to `/sign-in`, both embedded SignIn/SignUp widgets render and cross-link
  correctly. Did NOT verify a full signed-in session (real `<UserButton/>` state, a Bearer
  token on a request) — that needs an actual Clerk sign-in, which requires real credentials
  an agent shouldn't enter; worth a manual spot-check. `security/authentication.md` /
  `flows/human-auth.md` intentionally left at their current status per the ticket — that's
  AUTH-7's job.
- 2026-08-01, **Phase 3 close-out**: `apps/api/.env` filled in with real
  `CLERK_SECRET_KEY`/`CLERK_JWT_KEY`, unblocking the boot check that stalled last session.
  `db:migrate` had already applied `0000_cuddly_spitfire.sql` against live Neon; booted the
  API and confirmed `GET /health` and `GET /health/db` both return `{"status":"ok"}` (200).
  Root `pnpm build`/`pnpm lint`/`pnpm --filter api test` all green. Phase 3 checked off
  below.
- 2026-08-01, **AUTH-4** (Sprint 4 - Auth, `apps/api` iam only): added the networkless
  `ClerkAuthGuard` + `@Public()` decorator — iam's first `interface/` layer code
  (`interface/guards/clerk-auth.guard.ts`, `interface/decorators/public.decorator.ts`),
  registered globally via `APP_GUARD` in `iam.module.ts`. Verifies with `@clerk/backend`'s
  `verifyToken(token, { jwtKey })` — `jwtKey` only, never `secretKey`, so verification stays
  offline (no per-request network call); `jwtKey` is `CLERK_JWT_KEY` with the AUTH-1
  `\n`-escape convention un-escaped. Missing/malformed Authorization header or a failed
  verify both throw `UnauthorizedException`; on success attaches
  `request.auth = { userId: payload.sub }` — full `AuthContext { tenantId, userId, role }`
  and tenant lazy-provisioning are AUTH-5, not this ticket. `@Public()` applied at the class
  level on `HealthController` so `/health`/`/health/db` stay open (confirmed live above).
  4 new unit tests (`clerk-auth.guard.spec.ts`, `@clerk/backend` mocked via `vi.mock`) cover
  the `@Public()` bypass, missing token, `verifyToken` throwing, and the happy path.
  `depcruise` clean (25 modules, 0 violations) — guard imports only `../decorators/*` and
  root `config/`, no cross-context reach. Live 401/200 against a real protected route is
  AUTH-6 (no non-health routes exist yet to test against). `pnpm build`/`lint`/
  `--filter api test` green from a clean checkout (no `.env`).

- 2026-08-02, **AUTH-5** (Sprint 4 - Auth, `apps/api` iam only): lazy tenant provisioning +
  `AuthContext`. Two decisions confirmed with the owner before writing code: (1) added a
  `@RequiresTenant()` metadata decorator (`interface/decorators/requires-tenant.decorator.ts`,
  mirrors `@Public()`) so the guard only pays the DB lookup on routes that declare they need
  it — userId-only routes stay untouched; (2) idempotency for the concurrent-first-request
  race stays app-level for now (lookup-first + re-read-on-failure), no DB constraint — the
  scoped-uniqueness index remains a named follow-up, not implemented this ticket.
  `application/auth-context.ts` exports `AuthContext { tenantId, userId, role }` (reuses
  `MembershipRole`). `application/identity-resolver.service.ts`
  (`IdentityResolverService.resolvePersonalContext`) checks `MembershipRepository` first;
  on miss, calls `TenantRepository.createPersonalTenantWithOwner` (already lookup-first per
  its Phase 3 TODO) and re-reads the membership if that throws, returning the winner of the
  race instead of erroring — rethrows only if the re-read also comes up empty.
  `interface/decorators/current-auth.decorator.ts` adds `@CurrentAuth()` (returns
  `request.auth` cast to `AuthContext` — only valid paired with `@RequiresTenant()`).
  `clerk-auth.guard.ts` now takes `IdentityResolverService` in its constructor; after
  verifying the JWT it reads `REQUIRES_TENANT_KEY` via `getAllAndOverride` and either attaches
  the full `AuthContext` or the previous userId-only stub. `iam.module.ts` registers
  `IdentityResolverService` as a provider (not exported — only the guard uses it so far).
  6 new unit tests (4 for `IdentityResolverService`: membership-hit, create-on-miss,
  re-read-wins-the-race, rethrow-when-re-read-also-empty; 2 added to
  `clerk-auth.guard.spec.ts` for the `@RequiresTenant()` branch). No schema change, no FE
  change, per the ticket's blast radius. Root `pnpm build`/`pnpm lint` (depcruise clean, 0
  violations) and `pnpm --filter api test` (12/12) all green from the working tree. Mid-session
  found and the owner deleted an unrelated untracked/non-compiling stray file
  (`interface/guards/test.guard.ts`, not created by this session's agent) that was blocking
  the build — flagged before touching it, owner handled it directly. No controller in the
  repo uses `@RequiresTenant()`/`@CurrentAuth()` yet — first real call site is AUTH-6.

- 2026-08-03, **AUTH-6** (Sprint 4 - Auth, `apps/api` iam + `apps/dashboard`, E2E proof):
  first real call site for AUTH-5's `@RequiresTenant()`/`@CurrentAuth()`. `apps/api`:
  `interface/dto/me-response.dto.ts` (`MeResponseDto { tenantId, userId, role }`,
  Swagger-annotated) and `interface/controllers/me.controller.ts`
  (`GET /me`, `@RequiresTenant()`, `me(@CurrentAuth() auth: AuthContext): MeResponseDto`) —
  no new auth logic, purely consumes what AUTH-4/5 built. `iam.module.ts` registers
  `MeController`. Added `app.enableCors()` in `main.ts`, scoped to a new
  `DASHBOARD_ORIGIN` env var (`EnvironmentVariables`, defaults to
  `http://localhost:3000`) — previously missing entirely, so any browser→api fetch would
  have failed. Found and fixed a real bug while regenerating the contract: `tsx` (esbuild)
  doesn't emit TypeScript's `design:type` decorator metadata the way `nest build`'s
  compiler does, so `@ApiProperty()` fields with no explicit `type`/`enum` (relying purely
  on inferred type) crash `openapi:generate` with a misleading "circular dependency
  detected" error — fixed by adding `type: String` explicitly on `tenantId`/`userId`
  (`role` was already safe via its `enum`). Regenerated and committed `openapi.json`,
  which also caught pre-existing drift (`/health/db` and the `status: 'error'` enum value
  were both missing from the last committed contract — first time `openapi:generate` had
  been re-run since Phase 3).
  `apps/dashboard`: `components/overview/auth-debug-card.tsx` ('use client', explicitly
  commented as a temporary AUTH-6 debug card to remove/relocate before sprint close) calls
  `useApiClient()` to `GET /me` and renders `{ tenantId, userId, role }` with loading/error
  states, using a small inline type (not the generated OpenAPI types, per the ticket —
  this card is throwaway). Mounted below the stat grid on the Overview page.
  Root `pnpm build`/`pnpm lint` (depcruise clean) and `pnpm --filter api test` (12/12) all
  green. Credential-free sanity check against a running API instance: unauthenticated
  `GET /me` → 401, an `OPTIONS /me` preflight from `http://localhost:3000` returns the
  expected `Access-Control-Allow-Origin`/`-Methods` headers, `GET /health` → 200 — confirms
  the route, guard, and CORS wiring are all correct at the transport level. Did **not**
  attempt the ticket's steps 8–9 (real Clerk sign-in in a browser, confirming a new
  tenant/membership row in Neon for a brand-new account) — same call as AUTH-2: that needs
  real Clerk credentials an agent shouldn't enter unattended. Owner to run that spot-check
  and confirm the `{ tenantId, userId, role }` values render live and a fresh account
  provisions a new tenant row.

- 2026-08-04, **AUTH-3** (Sprint 4 - Auth, `apps/landing` only): fixed the landing CTAs —
  "Sign in"/"Get started" were plain relative `/sign-in`/`/sign-up` hrefs, which resolve
  against landing's own origin even though those routes live in `apps/dashboard` (a
  different origin). `env.ts` gets landing's first real schema entry,
  `NEXT_PUBLIC_DASHBOARD_URL: z.string().url()` (client), forcing an absolute URL at
  validation time. New `lib/dashboard-links.ts` builds `signInUrl`/`signUpUrl` off it once;
  `site-header.tsx`, `hero.tsx`, `pricing-teaser.tsx`, and `cta-banner.tsx` all point at
  those instead of the relative paths. Removed the stale "Phase 9 decision" comment in
  `site-header.tsx` this ticket resolves. New `.env.example`
  (`NEXT_PUBLIC_DASHBOARD_URL=http://localhost:3000`), matching the dashboard's dev origin
  and `apps/api`'s `DASHBOARD_ORIGIN` default. Landing stays Clerk-free — no
  `@clerk/nextjs`, no `<ClerkProvider>`; confirmed via `grep -rni clerk apps/landing`
  (excluding `node_modules`) returning empty. `pnpm build`/`lint --filter=@dotlogs/landing`
  green from a clean checkout (`.env` moved aside, `SKIP_ENV_VALIDATION=1`).

- 2026-08-04, **AUTH-7** (Sprint 4 - Auth, `docs/` only): brought the human-auth reference
  docs from "Designed" to "Implemented", reconciled against the merged AUTH-1..6 code
  rather than the original design prose. `flows/human-auth.md`: rewrote the
  code-execution flow and mermaid sequence to match the real `ClerkAuthGuard` — `@Public()`
  short-circuit, `Authorization: Bearer` extraction, offline `verifyToken(token, { jwtKey
})` against the PEM `CLERK_JWT_KEY` (un-escaped via `.replace(/\\n/g, '\n')`, never
  JWKS, never `secretKey`), then the `@RequiresTenant()`-gated branch into
  `IdentityResolverService.resolvePersonalContext` (membership lookup → lazy-provision →
  idempotent re-read on race) attaching the full `AuthContext { tenantId, userId, role }`
  to `request.auth` (not `req.owner`, which the old draft had). Added the transport
  reality (dashboard's `useApiClient()`/`apiFetch()` attach a fresh Bearer token per call;
  `apps/api` CORS-scopes to `DASHBOARD_ORIGIN`) and noted `GET /me` is a temporary AUTH-6
  debug proof, not a real endpoint. `security/authentication.md`: fixed a false claim —
  Clerk is `apps/dashboard`-only, **not** `apps/landing` (landing has zero Clerk runtime,
  its CTAs link out via `NEXT_PUBLIC_DASHBOARD_URL`, AUTH-3); rewrote the guard/verify/
  `@Public()`/`AuthContext`/CORS bullets to match code. Both docs bumped to
  **Status: Implemented** and linked to the new **ADR-0010** (accepted): networkless Clerk
  JWT verification via the PEM `jwtKey`, never a per-request Clerk API call — rationale is
  latency/availability decoupling from Clerk on the hot dashboard-request path, explicitly
  distinguished from ADR-0002 (machine/API-key auth, unrelated); consequence called out is
  no instant revocation (tokens trusted until `exp`), with a named reactivation trigger
  (JWKS cache or per-route Clerk introspection) if that's ever required. Added to the
  `adr/README.md` index. `architecture/project-structure.md`: `iam`'s tree now shows the
  real `application/`+`interface/` layers (guard, 3 decorators, `me.controller.ts`,
  `me-response.dto.ts`) instead of "persistence only, guard lands Phase 4"; `apps/api/
.env.example` line corrected to list `CLERK_SECRET_KEY`/`CLERK_JWT_KEY`/
  `DASHBOARD_ORIGIN`, not just `DATABASE_URL`. `apps/dashboard`'s tree: sign-in/up are now
  the real Clerk catch-all routes (not static placeholders), added `proxy.ts`,
  `lib/api-client(.server).ts`, the `AuthDebugCard`; removed the stale `components/auth/`
  (`AuthCard`) entry — AUTH-2 already deleted that file, the doc just hadn't caught up.
  `apps/landing`'s tree: added `lib/dashboard-links.ts` + `NEXT_PUBLIC_DASHBOARD_URL`
  (AUTH-3) and an explicit note that landing has no Clerk runtime. Removed the now-stale
  "Phase 4"/"not yet built" row for `iam/interface/` from the "Not yet created" table.
  No code changes, no `security/authentication.md` machine-auth section changes (out of
  this ticket's scope). All internal doc links checked and resolve.

- 2026-08-05, **CACHE-1** (Sprint 5 - Cache, `apps/api` + infra only): Redis service +
  env validation + readiness signal, no cache abstraction (CachePort/RedisCacheAdapter
  are CACHE-2/3, deliberately not built here). New repo-root `docker-compose.yml`
  (`redis:7.4-alpine`, `redis-cli ping` healthcheck, port 6379). `EnvironmentVariables`
  gets `REDIS_URL` (`@IsUrl`, protocols `redis`/`rediss`); new `RedisModule`
  (`apps/api/src/redis/`, mirrors `DatabaseModule`'s shape) provides a raw, lazy-connect
  `REDIS_CONNECTION` ioredis client (`ioredis@5.11.1`). `HealthController` gets
  `GET /health/redis`; `HealthResponseDto.status` gains `'degraded'`. Two decisions
  confirmed with the owner before writing code: (a) fail fast only on missing/malformed
  `REDIS_URL`, boot-and-degrade on Redis merely being unreachable (no boot-time SPOF,
  consistent with ADR-0003); (b) lazy connection — the `/health/redis` ping _is_ the
  live readiness check, so it self-heals the moment Redis comes back instead of trusting
  a stale boot-time flag.
  Two real bugs found and fixed during DoD verification, not just written-then-assumed-
  correct: (1) ioredis's default `maxRetriesPerRequest: 20` made `/health/redis` take
  **14s** to respond while Redis was down (each ping retried through the reconnect
  backoff) — set `maxRetriesPerRequest: 1` on the client so both the health check and,
  later, real cache reads fail fast instead of stalling the request path; (2) validator.js's
  `isURL` with `require_tld: false` (needed so `redis://localhost:6379` validates) also
  silently accepts _any bare word with no scheme_ (`isURL('not-a-valid-url')` → `true`),
  so the "fail fast on malformed config" guarantee didn't actually hold — fixed by adding
  `require_protocol: true`, verified directly against the installed `validator` package
  before and after. Also fixed an unrelated logging gap: Node's dual-stack connect
  surfaces an `AggregateError` with an empty top-level `.message` on `ECONNREFUSED`, so
  the module's warning log was firing with no diagnostic content — now unpacks `.errors`.
  Verified live: `docker compose up` → healthy Redis; valid `REDIS_URL` → boots, all three
  `/health*` routes `ok`; missing/malformed `REDIS_URL` → boot throws `isUrl`
  validation error (exit 1); Redis stopped → app stays up, `/health/redis` → `degraded`
  (200) in ~140ms with a real warning logged; Redis restarted → self-heals to `ok` on the
  next poll, no restart needed. Regenerated `openapi.json` (new route + DTO enum value).
  `pnpm build`/`lint`/`--filter api test` all green from a clean checkout (no `.env`).
  ADR and the full docs pass (tech-stack.md, CLAUDE.md pinned versions, security/
  operations docs) are deliberately deferred to CACHE-5 per the ticket's own scope.

- 2026-08-05, **CACHE-2** (Sprint 5 - Cache, `apps/api` only): cache abstraction on top of
  CACHE-1's raw `REDIS_CONNECTION` — a `CachePort` (`get`/`set`/`del`) and a
  `RedisCacheAdapter`, in a new `platform/cache/` module (mirrors `redis/` vs. a consumer,
  the same split as `database/` vs. a bounded-context repository). Not wired into tenant
  resolution or the auth guard — that's CACHE-3. Three decisions confirmed with the owner
  before writing code: (a) `platform/cache/` stays separate from `redis/` — the latter
  stays a dumb connection provider; (b) `get` degrades to `null` on any failure (Redis
  error or malformed JSON) so a cache miss and a cache outage look identical to callers;
  `set`/`del` are best-effort (swallow + `logger.warn`), never throw; (c) `RedisModule`
  dropped `@Global()` — confirmed via grep that only `HealthController` consumed the raw
  client, so `platform.CachePort` is now the only sanctioned route to Redis for everything
  else. Token follows the existing namespaced convention: `'platform.CachePort'`.
  Added a `dependency-cruiser` rule restricting `ioredis` imports to `redis/redis.module.ts`
  and `platform/cache/redis-cache.adapter.ts` only.
  One real, repo-wide bug found while verifying that rule actually fires, not just
  written-then-assumed-correct: `.dependency-cruiser.cjs`'s `exclude: { path: 'node_modules' }`
  pruned `node_modules` out of the dependency graph entirely, silently making **every**
  `to: node_modules/...` rule a no-op — including the two pre-existing ones
  (`domain-no-nest`, `domain-no-drizzle`), not just the new one. Fixed by switching to
  `doNotFollow: { path: 'node_modules' }` (keeps the package as a visible leaf node without
  recursing into its own transitive deps). That surfaced a second, related bug: pnpm
  resolves packages through a nested `.pnpm` virtual store
  (`../../node_modules/.pnpm/ioredis@5.11.1/node_modules/ioredis/built/index.js`), so a
  `^node_modules/...`-anchored pattern never matches — dropped the `^` anchor on all four
  `to.path` patterns (`node_modules/@nestjs/`, `node_modules/drizzle-orm/`,
  `node_modules/ioredis/`). Verified with throwaway probe files that both the new rule and
  the two previously-dead rules now actually block a violation, and that the real
  (unmodified) tree still cruises clean. This also exposed a legitimate violator:
  `health.controller.ts` imported `ioredis` directly just for the `Redis` constructor-param
  type — fixed the same way `database.module.ts` already handles this (an exported
  `RedisClient` type alias from `redis.module.ts`; `HealthController` and the adapter's spec
  file both type against that instead of importing `ioredis` directly), keeping the ioredis
  import boundary at exactly two files with zero rule exceptions needed.
  Verified live: `pnpm build`/`lint`/`test` green both with and without `apps/api/.env`
  (moved aside and restored); depcruise clean on the real tree, and confirmed-firing on
  probe violations of both the new and the two previously-dead rules; booted the app
  against live Redis (`docker compose up`) and resolved `platform.CachePort` via
  `NestFactory.createApplicationContext` — `set`→`get` round-tripped a JSON object, a miss
  returned `null`, and `del` turned a hit back into a miss.
  ADR (cache-aside pattern) still deferred to CACHE-5 per the ticket's scope.
- 2026-08-05, **CACHE-3** (Sprint 5 - Cache, `apps/api` only): `IdentityResolverService`
  (`modules/iam/application/identity-resolver.service.ts`) is now read-through cached via
  CACHE-2's `platform.CachePort`, injected alongside the existing repo ports — no new
  module, `CachePort` was already `@Global`. Cache-aside is inline in
  `resolvePersonalContext` (method is small enough that a separate decorator class would
  be more code than it saves); key is `iam:auth:${userId}`; value is `{ tenantId, role }`
  only (`userId` is already the cache key, rebuilt into the returned `AuthContext` on a
  hit); TTL is a colocated `AUTH_CONTEXT_CACHE_TTL_SECONDS = 300` constant (env var
  deferred to CACHE-5 if a real need for per-environment tuning shows up). `set` runs on
  all three success paths (existing membership, first-auth provisioning, and the
  provisioning-race re-read) via a small private `cacheAndReturn` helper — not just the
  first two — so a caller who wins the provisioning race also gets cached on their first
  request. No `try/catch` added around the cache calls: `CachePort.get` already degrades
  to `null` (a Redis outage reads identically to a cache miss) and `set`/`del` are already
  best-effort per CACHE-2's contract — wrapping them again would duplicate the port's own
  guarantee. The cache key is `userId` (the identity-resolution input), not `tenantId` —
  this does not violate ADR-0006's "ownership key is tenantId" rule, which governs
  resource ownership/filtering, not this cache's lookup key; the cached value still carries
  `tenantId`. Tests extended in `identity-resolver.service.spec.ts` (mocked `CachePort`):
  cache hit returns the rebuilt context and never calls `membershipRepo.findByUserId`
  (proves the DB is skipped); miss-then-existing-membership calls `cache.set` with the key/
  payload/TTL; miss-then-first-auth-provisioning also calls `cache.set`; a degraded
  (`null`) cache read still resolves correctly via the DB. Not in scope and not touched:
  the Clerk guard, LRU (CACHE-4), any explicit cache-bust on role change (revocation/role-
  change latency is now bounded by the 300s TTL only — no explicit invalidation path
  exists yet).
  Verified: `pnpm --filter api build`/`lint` (incl. depcruise — no new violations, the
  service already depended only on `CachePort`, never `ioredis`)/`test` (24/24 passing,
  including the 4 new cases) all green; full workspace `pnpm build`/`lint`/`test` green
  both with and without `apps/api/.env` present (moved aside, restored after).
- 2026-08-05, **CACHE-5** (Sprint 5 - Cache, `docs/` only): wrote the cache-aside ADR and
  reconciled the reference docs deferred from CACHE-1/2/3. New **ADR-0011** (accepted):
  `IdentityResolverService`'s cache-aside design (key `iam:auth:{userId}` →
  `{ tenantId, role }`, TTL 300s, behind `platform.CachePort`, degrade-to-DB on Redis
  outage, TTL-only invalidation), with the ADR-0006 clarification that the cache key being
  `userId` doesn't conflict with "ownership is keyed by `tenantId`" (that rule governs
  resource ownership, not a cache lookup key), and alternatives considered (write-through/
  explicit bust — YAGNI, no role-mutation feature exists yet; L1 LRU — deferred to CACHE-4,
  orthogonal; caching in the guard — rejected, keeps caching transparent to the resolver's
  callers). Added to `adr/README.md`. `tech-stack.md`: moved `redis:7.4-alpine` and
  `ioredis 5.11.1` from "Planned" into "Installed", removed the now-shipped Cache row from
  Planned. `project-structure.md`: added `src/redis/redis.module.ts` and
  `src/platform/cache/{cache.port.ts,redis-cache.adapter.ts}` to the `apps/api` tree; noted
  the cache-aside behavior on `identity-resolver.service.ts`'s existing line. `CLAUDE.md`:
  extended the Redis non-negotiable bullet with the `ioredis-boundary` depcruise guardrail
  and "always go through `platform.CachePort`, never the raw client"; moved `ioredis` out
  of "to be recorded when added" into a real pinned line (5.11.1). `flows/human-auth.md`:
  the code-execution flow's step 4 "Set:" bullet and the mermaid sequence diagram both now
  show the cache GET → hit-shortcut / miss → DB resolve → cache SET path (new `Ca`
  participant in the diagram). `security/authentication.md`: added a bullet paralleling the
  existing ADR-0010 "no instant revocation" note — cached `AuthContext` staleness is bounded
  by the 300s TTL. No `src/` changes. All new internal doc links (ADR-0011, and the
  cross-references to it from the five other files) checked and resolve. Phase 5 checklist
  box intentionally left unticked — that's CACHE-6's job, same pattern as AUTH-7/AUTH-8 on
  Phase 4.

## Open questions / decisions pending

- Personal-tenant uniqueness is still enforced app-level only (lookup-first + re-read on the
  identity-resolver's create path, AUTH-5) — the true fix is a scoped unique constraint on
  `memberships` (personal-kind tenants only), deferred because it touches the future-org
  membership model. Revisit if the race is ever actually observed, or before organizations
  are designed.

- Frontend hosting: self-host on the VPS via Docker (assumed default) vs Vercel.
  Decide before Phase 9. Owner to confirm. Landing's CTAs are env-driven as of AUTH-3
  (`NEXT_PUBLIC_DASHBOARD_URL`), so this decision only needs setting the prod value, not a
  code change.
- Exact log schema fields (level, message, source, timestamp, metadata, …): confirm
  before Phase 7. The Phase 2 mock `LogRow` shape (level, source, message, timestamp) is
  a reasonable starting guess, not a locked contract.
- Pepper rotation strategy for API-key HMAC: design when implementing Phase 6.
- AUTH-2's full signed-in flow (real `<UserButton/>` session state, a Bearer token actually
  reaching a request) wasn't verified live — that needs a real Clerk account/sign-in, which
  wasn't done unattended. Only the signed-out redirect and the embedded SignIn/SignUp widgets
  were confirmed in a browser. Worth a manual spot-check with a real account next session.
- AUTH-6's actual E2E proof (ticket steps 8–9: sign in on the dashboard and see the Overview
  debug card render live `{ tenantId, userId, role }`; sign up with a brand-new Clerk account
  and confirm a new `tenants`/`memberships` row appears in Neon) still needs the owner to run
  it — same reason as the AUTH-2 item above. Everything below the browser (guard → resolver →
  repositories → DB) is unit-tested and the route/CORS wiring was sanity-checked without
  credentials; only the actual signed-in browser round trip is unverified.
- `observability-pipeline.md`'s "tutorial mapping" section was requested as a real
  phase-by-chapter table against an external reference tutorial, but the source wasn't
  available when ADR-0009 was written — the doc currently has a generic note instead
  ("follows a common SDK → ingest → broker → workers → columnar store → live tail shape,
  no specific source cited"). If a specific tutorial is the intended reference, replace
  that section with the real mapping table next session.
- `typescript-eslint@8.65.0` (latest stable) only supports `typescript <6.1.0`, so
  `typescript` is pinned to `6.0.3` repo-wide rather than the newly-published `7.x`
  line. Revisit the pin once `typescript-eslint` publishes support for TS 7.
  `openapi-typescript@7.13.0`'s peer dep wants `typescript ^5.x` — same pin, unmet-peer
  warning only, `codegen` runs fine; revisit together.
- lint-staged only runs Prettier on staged files (not `eslint --fix`): ESLint 9+ flat
  config resolves a single config by searching upward from the process's CWD, and git
  hooks run from the repo root where there is no root-level `eslint.config.mjs` — real
  linting is enforced via the separate `pnpm lint` (turbo, per-workspace) gate instead.
- `openapi.json` staleness is enforced by convention/review only until the Phase 9 CI
  check (see `docs/operations/ci-cd.md` → "Planned") lands — regenerate manually via
  `pnpm --filter api openapi:generate` whenever a DTO changes.
- Business DTOs (beyond `/health`) start flowing once Phase 8 introduces real endpoints;
  the contract pipeline itself is considered proven, not the business surface.
- The mobile `Sheet` sidebar drawer (dashboard, `md:hidden`/`hidden md:flex` breakpoint)
  wasn't visually confirmed in a live browser this session — the browser automation
  tool's window-resize didn't take effect in this environment. The interaction was
  confirmed to work for every other flow (theme toggle, API-key generate/reveal/revoke,
  log filtering, Settings tabs); the mobile breakpoint itself is standard Tailwind
  responsive utility classes, not custom logic. Worth a manual spot-check next session.

## Phase checklist

- [x] Phase 0 — scaffold (pnpm, turbo, eslint/tsconfig pkgs, husky/commitlint; apps green)
- [x] Phase 1 — API contract pipeline (OpenAPI, ADR-0004) + per-app env validation
      (ADR-0005)
- [x] Phase 2 — UI foundation (`packages/ui`, landing, dashboard shell + pages, ADR-0006)
- [x] Phase 3 — DB: Neon + Drizzle (global DatabaseModule, `tenants`/`memberships` schema,
      migrations, `TenantRepository`/`MembershipRepository` ports + adapters, ADR-0006/0007)
- [ ] Phase 4 — Auth: Clerk (2 FE apps) + tenant-aware backend guard (networkless) +
      `@Public()` + `AuthContext` (ADR-0006)
- [ ] Phase 5 — Cache (Redis + LRU) behind a port
- [ ] Phase 6 — api-keys context (flagship, tenant-scoped, HMAC hashing)
- [ ] Phase 7 — ingestion + LogWriter port + quota
- [ ] Phase 8 — query (CQRS) + wire live data into the Logs/API-keys UI
- [ ] Phase 9 — infra (docker, compose, reverse proxy, CI/CD)
- [ ] Phase 10 — portfolio docs

## Decision log (ADR index)

See [docs/adr/README.md](./adr/README.md) — canonical ADR index, not duplicated here.
