# ADR-0005: Environment variables are validated per app, not in a shared package

- Status: accepted
- Date: 2026-07-28

## Context

`CLAUDE.md`'s original non-negotiables stated "Env is validated with Zod at boot" without
specifying where that validation code lives. Given ADR-0004 also rules out a shared
`packages/contracts`-style package, env validation needs the same answer: does it live in
a shared package, or per app?

`apps/api` (NestJS) and the two Next apps have different idiomatic tools for this already
well-supported by their respective frameworks: NestJS's `@nestjs/config` has a `validate`
hook designed to run a `class-validator` class against `process.env` at module
initialization; Next.js has `@t3-oss/env-nextjs` (t3-env), built specifically around Zod
and Next's server/client env split (`NEXT_PUBLIC_*` vs server-only vars).

## Decision

Environment validation is **per app**, using each framework's idiomatic tool, fail-fast at
boot:

- `apps/api`: `@nestjs/config` registered globally (`ConfigModule.forRoot({ isGlobal: true,
validate })`) with a `validate` function that runs an `EnvironmentVariables` class
  (`class-validator` + `class-transformer`) against `process.env`. Only vars needed by the
  current phase are declared (`NODE_ENV`, `PORT` for Phase 1) — future vars (`CLERK_*`,
  `DATABASE_URL`, `REDIS_*`, …) are added to this class in the phase that introduces them.
- `apps/dashboard`, `apps/landing`: an internal `env.ts` per app using `createEnv()` from
  `@t3-oss/env-nextjs`, with Zod schemas split into `server`/`client` and an explicit
  `runtimeEnv` map (client vars are inlined at build time, so t3-env requires them listed
  explicitly rather than read generically off `process.env`). `apps/landing` currently has
  no real env needs, so its `env.ts` is an empty-schema skeleton — it exists to establish
  the convention, not because landing needs a variable today.

`t3-env` and `zod` are per-app dependencies, not shared code. There is no
`packages/env`/`packages/shared` equivalent for this.

## Consequences

- (+) Each app uses the tool its framework's ecosystem already expects — no bespoke
  abstraction to maintain.
- (+) Fail-fast at boot in all three apps: a missing/malformed var stops startup instead of
  surfacing as a runtime `undefined`.
- (+) No premature shared package before there's a second genuinely shared concern to
  justify one (see "packages/shared" note in `CLAUDE.md`).
- (−) The validation _pattern_ (fail-fast, framework-idiomatic tool) is shared by
  convention/documentation only, not by shared code — a future reviewer must know to check
  three places (one `EnvironmentVariables` class, two `env.ts` files) rather than one.
- (−) `apps/api` uses `class-validator`, not Zod — `CLAUDE.md`'s original single-line "Env
  is validated with Zod at boot" is corrected by this ADR to reflect the per-app split.

## Alternatives considered

- **Zod everywhere, including a hand-rolled validator in `apps/api`** — rejected: NestJS's
  own ecosystem convention for config validation is `class-validator` via
  `@nestjs/config`'s `validate` hook; fighting that convention to force Zod into the Nest
  app buys consistency with the Next apps at the cost of fighting the framework.
- **A shared `packages/env` validation helper** — rejected for the same YAGNI reason
  `packages/contracts` was rejected in ADR-0004: three apps, three different
  frameworks/tools, nothing genuinely shared yet beyond "validate at boot," which isn't
  code, it's a policy.
