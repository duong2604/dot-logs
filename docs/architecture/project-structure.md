# Project Structure

> Status: Implemented
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [overview](./overview.md), CLAUDE.md

This is the **real, current** repository tree, not the aspirational target — that's the
"Monorepo layout (target)" section in `CLAUDE.md`. **Update this file in the same commit
as any structural change** (new app, new package, new top-level directory) — see the
Documentation DoD in
[documentation-standard.md](../engineering/documentation-standard.md).

```
dot-logs/
├── apps/
│   ├── api/                      NestJS backend, port 4000 (default)
│   │   ├── src/
│   │   │   ├── health/            GET /health — liveness check, no business logic
│   │   │   ├── app.module.ts      Root module, registers HealthController
│   │   │   └── main.ts            Bootstrap: Express adapter, PORT env
│   │   ├── nest-cli.json
│   │   ├── tsconfig.json          extends @dotlogs/typescript-config/nestjs.json
│   │   ├── tsconfig.build.json
│   │   ├── eslint.config.mjs      extends @dotlogs/eslint-config/eslint-nest.config.mjs
│   │   └── package.json
│   ├── dashboard/                 Next.js 16 App Router, admin dashboard, port 3001
│   │   ├── app/                   layout.tsx + page.tsx — placeholder content only
│   │   ├── next.config.mjs
│   │   ├── tsconfig.json          extends @dotlogs/typescript-config/nextjs.json
│   │   ├── eslint.config.mjs      extends @dotlogs/eslint-config/eslint-next.config.mjs
│   │   └── package.json
│   └── landing/                   Next.js 16 App Router, marketing site, port 3000
│                                   (same shape as dashboard/)
├── packages/
│   ├── eslint-config/              @dotlogs/eslint-config — shared flat ESLint configs
│   │   ├── eslint-base.config.mjs   eslint:recommended + typescript-eslint + prettier
│   │   ├── eslint-nest.config.mjs   Nest-specific rule relaxations
│   │   ├── eslint-next.config.mjs   Next.js plugin (core-web-vitals) + strict TS
│   │   └── prettier-base.config.mjs Shared Prettier config
│   └── typescript-config/          @dotlogs/typescript-config — shared tsconfig bases
│       ├── base.json                Strict TS 2022 base
│       ├── nestjs.json              extends base, Nest-specific compiler options
│       └── nextjs.json              extends base, Next.js-specific compiler options
├── docs/                           This documentation system — see docs/README.md
│   ├── adr/                        Architecture Decision Records
│   ├── engineering/                Documentation standard, agent workflow, conventions
│   ├── architecture/               This file, overview, context map, tech stack
│   ├── domain/                     Glossary + per-bounded-context docs (as they land)
│   ├── flows/                      Business + code-execution flow docs
│   ├── security/                   Threat model, auth, secrets, data classification
│   ├── operations/                 Deployment, environments, CI/CD, runbooks
│   ├── templates/                  Templates for new ADRs/flows/contexts/runbooks
│   ├── images/                     Legacy image assets (pre-dates the Mermaid-only rule)
│   └── PROGRESS.md                 Living state tracker — source of truth for "what is done"
├── .husky/                         Git hooks: pre-commit → lint-staged, commit-msg → commitlint
├── .editorconfig
├── .npmrc
├── .gitignore
├── commitlint.config.mjs
├── .lintstagedrc.json
├── prettier.config.mjs             Re-exports @dotlogs/eslint-config/prettier-base.config.mjs
├── pnpm-workspace.yaml             Workspace globs (apps/*, packages/*) + allowBuilds
├── turbo.json                      Task graph: build / dev / lint / test / clean
├── package.json                    Root scripts, shared devDependencies, packageManager pin
└── CLAUDE.md                       Agent operating manual + project memory
```

## Not yet created

These exist in the target layout (`CLAUDE.md` → "Monorepo layout (target)") but have no
files yet — do not create them ahead of their phase:

| Path                                                         | Lands in                                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `packages/contracts/`                                        | Phase 1                                                                    |
| `packages/sdk/`                                              | Phase 6 (client SDK for sending logs)                                      |
| `packages/ui/`                                               | Whenever shared components are extracted (Phase 7+)                        |
| `packages/nest-common/`                                      | As shared Nest building blocks emerge (Phase 3+)                           |
| `.docker/`, `.github/workflows/`                             | Phase 8                                                                    |
| `apps/api/src/modules/{iam,api-keys,ingestion,query,quota}/` | Phases 2, 5, 6, 7, 6 respectively — see [context-map.md](./context-map.md) |
