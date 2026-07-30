# ADR-0006: Tenancy model — ownership is keyed by `tenantId`, not `userId`

- Status: accepted
- Date: 2026-07-28

## Context

Dot Logs's MVP has one human per account. It would be simplest to key every resource
(API keys, log entries, quota) directly off the Clerk `userId`. But the product's obvious
next step — letting a small team share a workspace — means multiple humans need to see
the same API keys and logs. If ownership is keyed by `userId` from the start, adding
multi-member workspaces later requires a data migration: re-keying every `api_keys` and
`logs` row from a user id to a new workspace id, on live data, in a system whose whole
point is being a trustworthy record of what happened.

This decision has to be made before Phase 3 (DB schema) and Phase 6 (`api-keys`,
tenant-scoped) are implemented, because it determines the foreign key every resource
table carries from day one.

## Decision

Every resource belongs to a **tenant** (a workspace), identified by `tenantId` —
**never** `userId`. Concretely:

- At MVP, each human user is auto-provisioned a **personal** tenant (`kind: 'personal'`,
  single member) the first time they authenticate. There is no "create a workspace" flow
  yet — it happens implicitly.
- The Phase 4 `iam` guard **lazy-provisions** this tenant + an owner `membership` row on
  first auth, and resolves an `AuthContext { tenantId, userId, role }` for the rest of the
  request. `tenantId` is the ownership/filtering key everywhere; `userId` is retained only
  for audit ("who acted"), never as a filter key.
- Future organization support = allow a tenant to have more than one `membership` row and
  give `membership` a `role` column, mapping Clerk Organizations onto that table. Because
  `api_keys`/`logs` reference `tenant_id` from day one, turning a personal tenant into a
  multi-member one needs **no data migration** — it's an `INSERT` into `memberships`, not
  a backfill.
- Principle, consistent with ADR-0002 ("own the API-key primitive, don't outsource it to
  Clerk machine tokens"): we **own** the tenancy seam (`tenantId`, `memberships`) because
  it's load-bearing for every other bounded context; we **rent** RBAC (Clerk
  Organizations, roles, invitations) once orgs actually launch, instead of building an
  invitation/roles system speculatively now.

This ADR records the decision; as of Phase 3 the `tenants`/`memberships` schema and
repositories exist (see [data-model.md](../architecture/data-model.md)), but no guard or
`AuthContext` yet. Phase 4 (Auth) implements the guard and lazy-provisioning on top of
that schema.

## Consequences

- (+) Adding multi-member organizations later requires no migration of `api_keys` or
  `logs` — both already carry `tenant_id`.
- (+) One consistent filtering key across every bounded context (`api-keys`, `ingestion`,
  `query`, `quota`) instead of a per-context judgment call between "user" and "workspace".
- (+) Keeps the vendor boundary from ADR-0002 consistent: Clerk owns human identity, we
  own the concepts (tenant, membership) that our domain actually reasons about.
- (−) `iam` must model `tenants` and `memberships` from Phase 3 onward even though only
  the trivial "personal, single-member" case exists at MVP — more schema than the current
  feature set strictly needs.
- (−) Every future query/command handler must remember to filter by `tenantId`, not
  `userId` — enforced by convention (see CLAUDE.md non-negotiables) and code review, not
  by a compiler check.

## Alternatives considered

- **Key everything by `userId`** — rejected: the obvious "add a team" feature would need a
  migration on `api_keys`/`logs`, which is exactly the kind of change that's expensive and
  risky to make safely on a system that stores customers' log data.
- **Build full organization/RBAC support now** — rejected: YAGNI at MVP scope (single-user
  accounts only); Clerk Organizations already solves this well, so building a bespoke
  roles/invitations system ahead of need duplicates a vendor capability we'll rent later.
- **Model "workspace" as a property on the user record instead of a separate tenant
  entity** — rejected: doesn't generalize to multi-member workspaces without introducing
  the same entity later anyway; a first-class `tenants` table costs nothing extra now.
