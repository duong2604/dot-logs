# Architecture Standard (DDH-lite)

> Status: Accepted
> Last updated: 2026-07-30 · Owner: Danny · Reviewers: — · Related: [ADR-0008](../adr/0008-adopt-ddh-pragmatic-standard.md), CLAUDE.md, [coding-conventions](./coding-conventions.md)

## Why this exists

We reference [domain-driven-hexagon](https://github.com/Sairyss/domain-driven-hexagon)
(DDH) as this project's citable architecture standard, applied pragmatically under
YAGNI/KISS. This document replaces the informal "tactical DDD + CQRS" bullet list that
used to live directly in `CLAUDE.md` — that list mandated a CQRS bus, domain events, and
blanket value objects/aggregates for every context from day one, which is more than the
one context that exists (`iam`) actually needs. See [ADR-0008](../adr/0008-adopt-ddh-pragmatic-standard.md)
for the decision record.

## How to read this doc

Every pattern below falls into one of three buckets:

- **Adopt** — baseline for every bounded context, starting now.
- **Adopt when needed** — a real, named context has earned this pattern's complexity.
- **Skip** — not used today, with an explicit reactivation trigger. Reactivating one of
  these without that trigger (or a superseding ADR) is a rule violation, not a judgment
  call — same standard `CLAUDE.md` applies to its other non-negotiables.

## Adopt — baseline for every bounded context

1. **Module per bounded context**: `iam`, `api-keys`, `ingestion`, `query`, `quota`.
2. **Four layers, dependency rule points inward**: `domain/` depends on nothing;
   `application/` depends on `domain/` (via ports); `infrastructure/` implements
   `domain/`'s ports; `interface/` depends on `application/`. Mechanically enforced by
   `dependency-cruiser` (below) for the `domain/` boundary and cross-context imports —
   not left to review alone.
3. **Rich entities**: factory methods (`static create...`, `static reconstitute`),
   invariants enforced in constructors/methods, no public setters, no anemic
   getter/setter bags. This is already how `Tenant`/`Membership` are written — this
   section makes it the documented baseline, not an accident.
4. **Repository PORT + adapter**: an interface in `domain/ports/`, named for the
   capability (not the tech — `TenantRepository`, not `PostgresTenantRepository`),
   implemented by an adapter in `infrastructure/persistence/`, bound via a DI token.
5. **One application service per use case** — a class per command/query, not a fat
   "TenantService" god class. `iam` has no `application/` layer yet because it has no
   use case yet (persistence only, per Phase 3); the guard/provisioning use case lands
   Phase 4 and is the first real application service in the repo.
6. **Request/response DTOs**: `class-validator` + `@ApiProperty`, `whitelist: true` on
   the global `ValidationPipe` so responses never leak fields the DTO didn't declare.
7. **Thin controllers**: parse/validate input, call one application service, map the
   result to a DTO. No business logic in controllers.
8. **DDH file-naming suffixes**: `.entity.ts` (domain entities), `.value-object.ts` (VOs,
   when adopted), `.aggregate.ts` (aggregate roots, when adopted), `.repository.port.ts`
   (ports), `.repository.ts` (adapters), `.service.ts` (application/domain services),
   `.controller.ts`, `.dto.ts`, `.module.ts`. `*.spec.ts` colocated next to what it tests.

## Adopt when needed — `api-keys` context, Sprint 6 (Phase 6)

- **Value Objects** (`KeyPrefix`, `HashedSecret`) — self-validating, immutable. Adopted
  here because `api-keys` has real parsing/validation invariants (prefix format, secret
  shape) that `iam`'s plain string ids don't have.
- **`AggregateRoot` + a minimal `libs/ddd` base class** — `ApiKey` is explicitly the
  flagship aggregate (CLAUDE.md) and needs a base class for identity/equality.
- **Domain Service** for the set-based invariant "max 5 API keys per owner" — a single
  `ApiKey` instance cannot enforce a cross-instance invariant; DDH recommends a domain
  service (backed by `repository.countActiveByOwner()`) for exactly this shape of rule.

No other context adopts VOs/aggregates/domain services until it has the same shape of
complexity `api-keys` has.

## Skip until a real trigger exists

Each item: what it is, why it's skipped now, and the exact trigger that reactivates it.

1. **CQRS command/query BUS (`@nestjs/cqrs`)** — skip the bus machinery. Keep the CQS
   _principle_: commands go through the domain via a plain application service; queries
   read the DB directly and bypass the domain (DDH's own "CQRS on the read side" pattern
   for simpler apps). Controllers call application services directly —
   `CommandBus.execute()`/`QueryBus.execute()` add a layer of indirection with nothing to
   decouple yet. **Reactivate when**: a genuine need for cross-context decoupling
   appears (two contexts need to react to the same command without depending on each
   other) — not because a framework happens to offer it.
2. **Domain Events + dispatcher** — skip. Nothing publishes or would consume an event
   today; `iam` has no event to publish, and `ApiKeyUsed` is explicitly documented as
   _not_ a domain event (too high-frequency — CLAUDE.md's existing modeling note).
   **Reactivate when**: a real cross-aggregate reaction appears — "when X happens on
   aggregate A, aggregate B (in another context) must react." First plausible candidate:
   "when a tenant is deleted, `api-keys` must revoke all its keys."
3. **Separate persistence models + mappers** — skip. `tenants`/`memberships` tables are
   ~1:1 with their entities; an inline `reconstitute()` static factory in the repository
   adapter is enough to rebuild a domain object from a DB row. DDH itself calls a
   separate persistence-model + mapper layer overkill for smaller apps. **Reactivate
   when**: a table's shape genuinely diverges from its entity's (normalization,
   denormalized read columns) enough that inline `reconstitute()` becomes lossy.
4. **`Result<T,E>`/Either monad + guard library** — skip. Use thrown exceptions (domain
   exceptions where useful) + `class-validator` at the boundary. **Reactivate when**: a
   specific flow needs to distinguish "expected business failure" from "bug" in a way
   exceptions genuinely can't express — not anticipated today.

## Accepted deviations from DDH (documented, not "fixed")

- **Repositories live in `infrastructure/persistence/`**, not DDH's own-example
  `<module>/database/` — more explicit about intent, and already the established
  convention in this repo since Phase 3.
- **Drizzle ORM instead of Slonik/raw SQL** — DDH explicitly allows an ORM for smaller
  apps; Drizzle's typed schema + versioned migrations already satisfies the typed
  persistence boundary DDH is protecting against.

## Enforcement

`dependency-cruiser` mechanically enforces the dependency-rule and no-cross-context-import
parts of "Adopt" — run via `pnpm --filter api depcruise`, wired into `pnpm --filter api
lint`. Wiring it into CI is Phase 9 (see `docs/operations/ci-cd.md`). Everything else in
this document (rich entities, thin controllers, DDH suffixes) is enforced by code review,
the same way the rest of `CLAUDE.md`'s non-negotiables are.

## Changing this standard

Any future deviation from an "Adopt" item, or any reactivation of a "Skip" item, must cite
either a DDH section/guidance or evidence recorded in this document, inside a new or
amended ADR. Reaching for `@nestjs/cqrs` or an event bus because a tutorial uses it is not
a valid reactivation trigger.
