# Tech Stack

> Status: Implemented
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: CLAUDE.md (Pinned versions & runtime), ADR-0001, ADR-0002, ADR-0003

Canonical version table. **This file, `CLAUDE.md` → "Pinned versions & runtime", and the
lockfile must never disagree** — when the stack changes, update all relevant places in the
same change (see [agent-workflow.md](../engineering/agent-workflow.md#6-tech-stack-accuracy)).

Rule: no major version bumps without an ADR.

## Installed today (Phase 0)

| Layer              | Package                          | Version        | Where                                         |
| ------------------ | -------------------------------- | -------------- | --------------------------------------------- |
| Runtime            | Node.js                          | 22 LTS         | root `engines` (`>=20`), CI/deploy target     |
| Package manager    | pnpm                             | 11.10.0        | `packageManager` field, `pnpm-workspace.yaml` |
| Monorepo           | Turborepo                        | 2.10.7         | `turbo.json`, root `package.json`             |
| Language           | TypeScript                       | 6.0.3 (pinned) | all packages/apps, via shared tsconfig        |
| Lint               | ESLint                           | 10.8.0         | `@dotlogs/eslint-config`                      |
| Lint               | typescript-eslint                | 8.65.0         | `@dotlogs/eslint-config`                      |
| Format             | Prettier                         | ^3.9.6         | root `prettier.config.mjs`                    |
| Frontend framework | Next.js                          | 16.2.12        | `apps/landing`, `apps/dashboard`              |
| Frontend           | React / React DOM                | 19.2.8         | `apps/landing`, `apps/dashboard`              |
| Backend framework  | NestJS (`@nestjs/*`)             | 11.1.28        | `apps/api`                                    |
| Backend            | Nest CLI                         | 11.0.24        | `apps/api` (devDependency)                    |
| Backend            | rxjs                             | 7.8.2          | `apps/api`                                    |
| Backend            | reflect-metadata                 | 0.2.2          | `apps/api`                                    |
| Git hooks          | husky                            | ^9.1.7         | root                                          |
| Git hooks          | lint-staged                      | ^17.2.0        | root                                          |
| Commit lint        | commitlint + config-conventional | ^21.x          | root                                          |

**Why TypeScript is pinned to 6.0.3, not the newly-released 7.x line:**
`typescript-eslint@8.65.0` (latest stable) only supports `typescript <6.1.0`. Revisit the
pin once `typescript-eslint` publishes support for TS 7 — tracked in
`docs/PROGRESS.md` → "Open questions".

## Planned — recorded here when actually added (with an ADR if the choice is significant)

| Layer         | Package                                 | Lands in | Decision recorded in                                         |
| ------------- | --------------------------------------- | -------- | ------------------------------------------------------------ |
| Human auth    | `@clerk/nextjs`, `@clerk/backend`       | Phase 2  | networkless JWT verification — see CLAUDE.md non-negotiables |
| Contracts     | Zod                                     | Phase 1  | `packages/contracts` is the single source of truth for DTOs  |
| ORM           | `drizzle-orm`, `drizzle-kit`            | Phase 3  | versioned migrations only, `push` is dev-only                |
| Database      | Postgres (Neon, managed)                | Phase 3  | —                                                            |
| Cache         | `ioredis` + self-hosted Redis           | Phase 4  | ADR-0003 (self-host vs Upstash)                              |
| API keys      | HMAC-SHA256 + server-side pepper        | Phase 5  | ADR-0001 (vs argon2)                                         |
| API keys      | Own primitive, not Clerk machine tokens | Phase 5  | ADR-0002                                                     |
| Frontend data | `@tanstack/react-query`                 | Phase 7  | —                                                            |

## Deliberate deviations from convention/reference material

- Full TypeScript `strict`/`strictNullChecks` kept everywhere (not relaxed for the Nest
  app) — CLAUDE.md bans `any` in `domain/`/`application/`; no reason to relax project-wide.
- Nest builds with the plain `tsc` builder, no SWC — keeps Phase 0 dependencies minimal;
  revisit if build times become a problem.
- No pre-push branch-naming hook — see
  [git-workflow.md](../engineering/git-workflow.md).
