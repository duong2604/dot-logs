# Git Workflow

> Status: Accepted
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [coding-conventions](./coding-conventions.md)

## Branching

- `main` — stable, deployable. Used for PRs when this becomes a multi-branch workflow.
- `develop` — the working branch for solo development right now. Day-to-day commits land
  here directly until there's a second contributor or a release process that needs `main`
  to stay ahead.
- No branch-naming convention is enforced yet (no pre-push hook for it — a deliberate
  Phase 0 deviation from the reference repo, since this isn't a multi-branch workflow
  yet). Revisit if/when feature branches are introduced.

## Commits

- **Conventional Commits**, enforced by commitlint (`commitlint.config.mjs`,
  `@commitlint/config-conventional`) via the `commit-msg` git hook.
- Format: `<type>(<scope>): <subject>`, e.g. `feat(api-keys): add HMAC key hasher`,
  `docs(architecture): update tech-stack pins`, `fix(ingestion): reject oversized batches`.
- Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`.
- Small, phase-scoped commits — one logical change per commit, not a squash of an entire
  phase. Makes `git log`/`git blame` useful as project history, which matters for a
  portfolio repo.
- Never commit secrets or `.env` files. `.gitignore` covers `.env*` (except
  `.env.example`); double-check `git status` before staging broad globs.

## Pre-commit / pre-push hooks

- `pre-commit` → `lint-staged` (Prettier on staged files only; see
  [coding-conventions.md](./coding-conventions.md) for why full ESLint isn't here).
- `commit-msg` → `commitlint --edit` (enforces Conventional Commits format).
- No pre-push hook currently (see Branching above).

## Review

- Solo project today: no PR review gate exists yet — the **review gate is the agent
  workflow's plan-approval step** (see
  [agent-workflow.md](./agent-workflow.md#3-review-gate)), which stands in for code review
  until there's a second contributor.
- When PRs are introduced (multi-contributor or `main`/`develop` split), this doc gets a
  "Pull requests" section — until then, don't invent a PR template or reviewer list that
  doesn't reflect reality.
