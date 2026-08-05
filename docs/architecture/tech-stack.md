# Tech Stack

> Status: Implemented
> Last updated: 2026-08-05 · Owner: Danny · Reviewers: — · Related: CLAUDE.md (Pinned versions & runtime), ADR-0001, ADR-0002, ADR-0003, ADR-0004, ADR-0005, ADR-0007, ADR-0009, ADR-0011

Canonical version table. **This file, `CLAUDE.md` → "Pinned versions & runtime", and the
lockfile must never disagree** — when the stack changes, update all relevant places in the
same change (see [agent-workflow.md](../engineering/agent-workflow.md#6-tech-stack-accuracy)).

Rule: no major version bumps without an ADR.

## Installed today (Phase 0–3)

| Layer              | Package                                 | Version            | Where                                                                                                                                                                 |
| ------------------ | --------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime            | Node.js                                 | 22 LTS             | root `engines` (`>=20`), CI/deploy target                                                                                                                             |
| Package manager    | pnpm                                    | 11.10.0            | `packageManager` field, `pnpm-workspace.yaml`                                                                                                                         |
| Monorepo           | Turborepo                               | 2.10.7             | `turbo.json`, root `package.json`                                                                                                                                     |
| Language           | TypeScript                              | 6.0.3 (pinned)     | all packages/apps, via shared tsconfig                                                                                                                                |
| Lint               | ESLint                                  | 10.8.0             | `@dotlogs/eslint-config`                                                                                                                                              |
| Lint               | typescript-eslint                       | 8.65.0             | `@dotlogs/eslint-config`                                                                                                                                              |
| Format             | Prettier                                | ^3.9.6             | root `prettier.config.mjs`                                                                                                                                            |
| Frontend framework | Next.js                                 | 16.2.12            | `apps/landing`, `apps/dashboard`                                                                                                                                      |
| Frontend           | React / React DOM                       | 19.2.8             | `apps/landing`, `apps/dashboard`                                                                                                                                      |
| Backend framework  | NestJS (`@nestjs/*`)                    | 11.1.28            | `apps/api`                                                                                                                                                            |
| Backend            | Nest CLI                                | 11.0.24            | `apps/api` (devDependency)                                                                                                                                            |
| Backend            | rxjs                                    | 7.8.2              | `apps/api`                                                                                                                                                            |
| Backend            | reflect-metadata                        | 0.2.2              | `apps/api`                                                                                                                                                            |
| API contract       | `@nestjs/swagger`                       | 11.4.6             | `apps/api` — DTO metadata, `/docs`, `openapi:generate` (ADR-0004)                                                                                                     |
| Env validation     | `@nestjs/config`                        | 4.0.4              | `apps/api` — global `ConfigModule` (ADR-0005)                                                                                                                         |
| Env validation     | `class-validator` / `class-transformer` | 0.15.1 / 0.5.1     | `apps/api` — `EnvironmentVariables` class + DTO validation                                                                                                            |
| Codegen tooling    | `tsx`                                   | 4.23.1             | `apps/api` (devDependency) — runs `generate-openapi.ts`                                                                                                               |
| Env validation     | `@t3-oss/env-nextjs` (t3-env)           | 0.13.11            | `apps/dashboard`, `apps/landing` — `env.ts` (ADR-0005)                                                                                                                |
| Schema/validation  | `zod`                                   | 4.4.3              | `apps/dashboard`, `apps/landing` — t3-env's validator                                                                                                                 |
| Codegen tooling    | `openapi-typescript`                    | 7.13.0             | `apps/dashboard` (devDependency) — `codegen` script                                                                                                                   |
| Design system      | `tailwindcss` / `@tailwindcss/postcss`  | 4.3.3 / 4.3.3      | `packages/ui`, `apps/dashboard`, `apps/landing`                                                                                                                       |
| Design system      | `tw-animate-css`                        | 1.4.0              | `packages/ui` — Tailwind v4 enter/exit animation utilities                                                                                                            |
| Design system      | shadcn/ui                               | — (code gen)       | Component source generated into `packages/ui/src/components`, not an installed npm dependency                                                                         |
| Design system      | `@radix-ui/react-*` primitives          | see below          | `packages/ui` — dialog/alert-dialog 1.1.23, dropdown-menu 2.1.24, select 2.3.7, tabs 1.1.21, tooltip 1.2.16, label 2.1.15, separator 1.1.15, avatar 1.2.6, slot 1.3.3 |
| Design system      | `class-variance-authority`              | 0.7.1              | `packages/ui` — variant styling (`buttonVariants`, `badgeVariants`, …)                                                                                                |
| Design system      | `clsx` / `tailwind-merge`               | 2.1.1 / 3.6.0      | `packages/ui` — `cn()` helper                                                                                                                                         |
| Design system      | `lucide-react`                          | 1.27.0             | `packages/ui`, `apps/dashboard`, `apps/landing` — icons                                                                                                               |
| Design system      | `next-themes`                           | 0.4.6              | `packages/ui` — light/dark mode (`ThemeProvider`, `ModeToggle`)                                                                                                       |
| Design system      | `sonner`                                | 2.0.7              | `packages/ui`, `apps/dashboard` — toast notifications                                                                                                                 |
| ORM                | `drizzle-orm`                           | 0.45.2             | `apps/api` — `neon-serverless` driver, versioned migrations only (ADR-0007)                                                                                           |
| ORM tooling        | `drizzle-kit`                           | 0.31.10            | `apps/api` (devDependency) — `db:generate` / `db:migrate` scripts                                                                                                     |
| Database           | `@neondatabase/serverless`              | 1.1.0              | `apps/api` — Neon `Pool` driver over WebSocket (ADR-0007)                                                                                                             |
| Database           | `ws`                                    | 8.21.1             | `apps/api` — WebSocket constructor for the neon-serverless `Pool` (ADR-0007)                                                                                          |
| Tooling            | `dotenv`                                | 17.4.2             | `apps/api` (devDependency) — loads `.env` for `drizzle.config.ts` only (Nest's `ConfigModule` loads it independently at app boot)                                     |
| Cache infra        | Redis                                   | `redis:7.4-alpine` | repo-root `docker-compose.yml` — self-hosted, co-located with the API (ADR-0003)                                                                                      |
| Cache client       | `ioredis`                               | 5.11.1             | `apps/api` — raw client behind `redis/redis.module.ts`; consumers use `platform.CachePort`, never this directly (ADR-0003, ADR-0011)                                  |
| Testing            | `vitest`                                | 4.1.10             | `apps/api` (devDependency) — `*.spec.ts` unit tests, run via `vitest run`                                                                                             |
| Architecture lint  | `dependency-cruiser`                    | 18.1.0             | `apps/api` (devDependency) — enforces the DDD layering rule + no-cross-context-imports, run via `depcruise` (wired into `lint`, ADR-0008)                             |
| Git hooks          | husky                                   | ^9.1.7             | root                                                                                                                                                                  |
| Git hooks          | lint-staged                             | ^17.2.0            | root                                                                                                                                                                  |
| Commit lint        | commitlint + config-conventional        | ^21.x              | root                                                                                                                                                                  |

**Why TypeScript is pinned to 6.0.3, not the newly-released 7.x line:**
`typescript-eslint@8.65.0` (latest stable) only supports `typescript <6.1.0`. Revisit the
pin once `typescript-eslint` publishes support for TS 7 — tracked in
`docs/PROGRESS.md` → "Open questions".

## Planned — recorded here when actually added (with an ADR if the choice is significant)

| Layer         | Package                                    | Lands in | Decision recorded in                                         |
| ------------- | ------------------------------------------ | -------- | ------------------------------------------------------------ |
| Human auth    | `@clerk/nextjs`, `@clerk/backend`          | Phase 4  | networkless JWT verification — see CLAUDE.md non-negotiables |
| API keys      | HMAC-SHA256 + server-side pepper           | Phase 6  | ADR-0001 (vs argon2)                                         |
| API keys      | Own primitive, not Clerk machine tokens    | Phase 6  | ADR-0002                                                     |
| Log storage   | ClickHouse client + self-hosted ClickHouse | Phase 7a | ADR-0009                                                     |
| Async ingest  | NATS client + self-hosted NATS JetStream   | Phase 7a | ADR-0009                                                     |
| Client SDK    | `packages/sdk` (`@dotlogs/sdk`)            | Phase 7a | ADR-0009                                                     |
| Frontend data | `@tanstack/react-query`                    | Phase 8  | —                                                            |

## Deliberate deviations from convention/reference material

- Full TypeScript `strict`/`strictNullChecks` kept everywhere (not relaxed for the Nest
  app) — CLAUDE.md bans `any` in `domain/`/`application/`; no reason to relax project-wide.
- Nest builds with the plain `tsc` builder, no SWC — keeps Phase 0 dependencies minimal;
  revisit if build times become a problem.
- No pre-push branch-naming hook — see
  [git-workflow.md](../engineering/git-workflow.md).
- `openapi-typescript@7.13.0`'s peer dependency wants `typescript ^5.x`; we're pinned to
  `6.0.3` (see above). pnpm reports this as an unmet-peer warning, not an install failure —
  `codegen` runs correctly against the pinned version. Revisit alongside the TS 7 pin.
- `packages/ui` has no build step of its own — Next apps consume its TypeScript source
  directly via `transpilePackages: ['@dotlogs/ui']`, consistent with the repo's existing
  minimal-tooling bias (no SWC for `apps/api` either). shadcn/ui components are generated
  as source directly into the package, not installed as an npm dependency.
- `apps/api/drizzle.config.ts` lives at the app root (drizzle-kit's convention, next to
  `package.json`), not under `src/` — excluded from `tsconfig.build.json`'s `rootDir`
  check and outside the `eslint "src/**/*.ts"` glob, since it's a tooling script consumed
  by drizzle-kit's own esbuild loader, not compiled by `nest build`.
- No `db:push` script — `drizzle-kit push` is dev-only per CLAUDE.md, deliberately left as
  a manual `pnpm --filter api exec drizzle-kit push` rather than a script, so it's never
  something CI or muscle memory reaches for over `db:generate`/`db:migrate`.
