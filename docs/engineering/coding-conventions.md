# Coding Conventions

> Status: Accepted
> Last updated: 2026-07-30 · Owner: Danny · Reviewers: — · Related: CLAUDE.md, [git-workflow](./git-workflow.md)

## TypeScript

- Strict mode everywhere (`strict: true`, plus `noUncheckedIndexedAccess`) — see
  `packages/typescript-config/base.json`. No relaxing per-package.
- No `any` in `domain/` or `application/` layers of any bounded context. `unknown` +
  narrowing, or a proper type, instead.
- Apps extend the shared base: Next.js apps use
  `@dotlogs/typescript-config/nextjs.json`, the API uses
  `@dotlogs/typescript-config/nestjs.json`. Don't fork a tsconfig per-app unless the
  divergence is real and documented.

## DDD / architecture rules

Full rules live in `CLAUDE.md` → "DDD rules (tactical DDD + CQRS)". Summary for day-to-day
coding:

- One module per bounded context: `iam`, `api-keys`, `ingestion`, `query`, `quota`.
- Four layers, dependencies point inward only: `domain/` → `application/` →
  `infrastructure/` / `interface/`. `domain/` imports nothing framework-specific (no
  Nest, no Drizzle, no crypto libs) — it's plain TypeScript + ports.
- No anemic models — behaviour and invariants live on aggregates/value objects, not
  scattered across services.
- Cross-context communication only via domain events — never a deep import into another
  context's `domain/`. There is no shared cross-context DTO package (ADR-0004); event
  payload types are owned and exported by the publishing context.

## Linting & formatting

- ESLint 9+ flat config from `@dotlogs/eslint-config` (`eslint-base`, `eslint-nest`,
  `eslint-next` variants). Don't add per-app rule overrides without a reason recorded in
  a commit message or ADR.
- Prettier (`prettier.config.mjs`, `singleQuote: true`, `trailingComma: 'all'`,
  `prettier-plugin-organize-imports`) is the only formatter. Don't hand-format against it.
- `pnpm lint` (turbo, per-workspace) is the enforced gate. The pre-commit hook only runs
  Prettier on staged files — see [documentation-standard.md](./documentation-standard.md)
  and `docs/PROGRESS.md` open questions for why ESLint isn't in the git hook.

## Naming

- Files: kebab-case (`health.controller.ts`, `api-key.aggregate.ts`).
- Classes/types: PascalCase. Value objects and aggregates named after the domain concept,
  not the technical pattern (`ApiKey`, not `ApiKeyEntity`).
- Ports (interfaces implemented by `infrastructure/`) live in `domain/` and are named for
  the capability, not the tech (`LogWriter`, not `PostgresLogWriter`).

## Tests

- Domain and application logic are unit-tested. The flagship `api-keys` context (Phase 6)
  should carry the strongest coverage in the repo — it's the primary portfolio signal.
- `apps/api` uses **Vitest** — `*.spec.ts` files colocated next to the code they test, run
  via `vitest run` (`pnpm --filter api test`). Wired up in Phase 3 (`iam`'s
  `Tenant`/`Membership` domain classes are the first real logic in the repo — Phases 0–2
  had none, Phase 2 was a static UI shell only); switched from Node's built-in test runner
  to Vitest shortly after, to standardize on one test runner as more contexts add coverage.
