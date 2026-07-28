# ADR-0004: API contract is OpenAPI-generated, no shared DTO package

- Status: accepted
- Date: 2026-07-28

## Context

The original Phase 1 plan (see `CLAUDE.md` pre-Phase-1 non-negotiables) was
`packages/contracts` — a Zod schema package imported by both `apps/api` and the two Next
apps, acting as the single source of truth for shared DTOs/types.

In practice this creates a third artifact (the Zod schema) that has to stay in sync with
both the NestJS DTOs (which already need `class-validator` decorators for request
validation) and the frontend's actual data needs. NestJS's ecosystem already has a
first-class way to derive an API contract directly from the DTOs it validates with:
`@nestjs/swagger`'s `@ApiProperty()` + the CLI plugin for auto-metadata, producing a
standard OpenAPI document. That document can then drive type generation for any consumer
— there is no need for a hand-maintained shared schema package.

## Decision

`apps/api` owns the contract. Request/response DTOs are decorated with `class-validator`
(runtime validation) and `@nestjs/swagger`'s `@ApiProperty()` (schema metadata, via the
`@nestjs/swagger` CLI plugin for auto-inferred metadata). `SwaggerModule` serves interactive
docs at `/docs` in non-production environments, and a `pnpm openapi:generate` script builds
the same document and writes a **committed** `apps/api/openapi.json` — without starting the
HTTP server (it creates a Nest application context, builds the document, writes the file,
and closes the app).

Each Next app generates its own TypeScript types from that committed `openapi.json` via
`openapi-typescript`, wired into `predev`/`prebuild` so the generated file can't silently
go stale relative to what's actually committed. Frontend code does not consume the
generated `paths`/`components` types directly in UI code — each app maps them into its own
internal view models (e.g. `apps/dashboard/lib/health.ts`), keeping the OpenAPI shape as an
implementation detail of the data-fetching layer.

There is **no shared DTO package**. `apps/api` owns backend DTOs; each Next app owns its
own frontend interfaces/view-models. `packages/contracts` is not created — see ADR
"Alternatives considered" below.

Client/hook generation (e.g. `orval` or `openapi-fetch` + TanStack Query) is deferred to
Phase 7 (`query` context) — this phase only proves the types loop compiles and renders.

## Consequences

- (+) One source of truth (the DTOs) instead of three artifacts staying in sync by hand.
- (+) Standard tooling (`@nestjs/swagger`, `openapi-typescript`) instead of a bespoke
  shared package to build and version inside the monorepo.
- (+) Frontend apps are free to shape their own view models instead of being coupled to
  whatever shape the backend DTO happens to be.
- (−) The generated `openapi.json` is a build artifact that must be regenerated and
  committed whenever a DTO changes — there is no automatic sync. A CI staleness check
  (fail the build if `openapi:generate` produces a diff) is **planned for Phase 8**, not
  implemented yet (see `docs/operations/ci-cd.md`).
- (−) Two Next apps means two separate `codegen` steps instead of one shared import —
  acceptable at this scale (2 FE apps), would need revisiting if the number of consuming
  apps grew significantly.

## Alternatives considered

- **`packages/contracts` (Zod), the original plan** — rejected: a third artifact
  duplicating information already present in the NestJS DTOs, with no tooling forcing it
  to stay in sync with either side.
- **tRPC** — end-to-end type safety without any codegen step at all, but requires the
  frontend and backend to share a runtime/framework boundary in a way that doesn't fit
  "NestJS backend + two independent Next apps" as cleanly as a plain HTTP + OpenAPI
  contract does.
- **Hand-written frontend types** — no codegen dependency, but no compiler-enforced link
  to the actual backend shape; drift would only be caught at runtime.
