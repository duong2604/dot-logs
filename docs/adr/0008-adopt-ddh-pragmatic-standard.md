# ADR-0008: Adopt DDH as a pragmatic (YAGNI) reference standard

- Status: accepted
- Date: 2026-07-30

## Context

`CLAUDE.md`'s "DDD rules (tactical DDD + CQRS)" section mandated full tactical DDD (value
objects and aggregates, blanket) and a CQRS command/query bus (`@nestjs/cqrs`) plus domain
events for all cross-context communication — for every bounded context, from day one. Only
`iam` exists today, and it has no use cases beyond persistence, no value objects, no
cross-context calls, and no event to publish. The mandate was already unmet by the only
context that exists, and it contradicts the project's own stated YAGNI bias — `CLAUDE.md`
already treats `packages/shared` as "does not exist yet (YAGNI)", but that same instinct
had not been applied to the DDD/CQRS tooling itself. We want a citable reference standard
instead of ad hoc tactical-DDD folklore, but applied pragmatically: domain-driven-hexagon
(DDH) is that reference.

## Decision

Adopt DDH as the project's reference architecture standard, filtered through YAGNI. Full
breakdown lives in `docs/engineering/architecture-standard.md`:

- **Baseline (every context, now)**: module-per-context; 4 layers with dependencies
  pointing inward; rich entities (factory methods, no anemic models); repository ports +
  adapters; one application service per use case; validated, whitelisted DTOs; thin
  controllers; DDH file-naming suffixes. The layering/no-cross-context-import parts are
  mechanically enforced via `dependency-cruiser`.
- **Deferred, with named reactivation triggers**: CQRS command/query bus (until a genuine
  cross-context decoupling need), domain events + dispatcher (until a real
  cross-aggregate reaction exists), separate persistence models/mappers (until a table
  genuinely diverges from its entity), `Result`/`Either` + guards (until exceptions
  demonstrably don't fit a flow).
- **Deferred to a specific context**: value objects, an `AggregateRoot` base class, and a
  domain service are adopted in `api-keys` specifically (Phase 6 / Sprint 6), where
  `ApiKey` is already documented as the flagship aggregate with real invariants (HMAC
  hashing, the "max 5 keys/owner" set invariant).

## Consequences

- **Positive**: `CLAUDE.md`'s DDD section stops being a blanket mandate the one existing
  context already fails to meet. Every current "gap" (no `@nestjs/cqrs` usage, no domain
  events, `iam` using bare `Tenant`/`Membership` entities instead of VOs) becomes
  documented-and-intentional instead of implicitly "not done yet."
- **Positive**: reactivation triggers are named up front, so adding the bus or events
  later is a recognized decision point, not scope creep introduced mid-task.
- **Negative / trade-off**: two documents must now stay in sync — `CLAUDE.md` keeps only a
  short pointer plus the non-negotiable baseline, `architecture-standard.md` owns the full
  adopt/adopt-when-needed/skip table, so the policy isn't duplicated in both places.
- **Follow-up**: `dependency-cruiser` only mechanically enforces the dependency-rule and
  cross-context-import parts of "Adopt" — rich-entity/thin-controller/naming rules stay
  review-enforced, same as the rest of `CLAUDE.md`.

## Alternatives considered

- **Keep tactical-DDD-as-written and start using `@nestjs/cqrs`/domain events now**, "to be
  consistent with the doc" — rejected: this is exactly the over-engineering DDH itself
  warns against for an app at this scale, and `CLAUDE.md`'s own top-level framing values
  architecture _decision records_ over maximal pattern usage.
- **Drop the DDD/hexagonal structure entirely** and use plain Nest modules/services —
  rejected: the layered/ports structure is cheap to keep (folder discipline plus a couple
  of interfaces) and is itself a portfolio signal; only the heavyweight CQRS/event
  machinery is being deferred, not the architecture.
