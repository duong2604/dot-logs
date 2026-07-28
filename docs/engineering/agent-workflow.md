# Agent Workflow

> Status: Accepted
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [documentation-standard](./documentation-standard.md), CLAUDE.md

Full agent operating rules. The critical subset is mirrored into `CLAUDE.md` under
"How you (the agent) must work — rituals" so it's read every session; this doc is the
detailed version those bullets point back to.

## 1. Session start

Read `CLAUDE.md` in full, then `docs/PROGRESS.md`. `PROGRESS.md` is the only source of
truth for "what is done" — never trust memory of a previous session over it.

## 2. Work one phase/task at a time

Do not scaffold future phases, install dependencies for later work, or create bounded
contexts ahead of the roadmap in `CLAUDE.md`. Going off-track without an ADR is a rule
violation, not a judgment call.

## 3. Review gate

For **every** phase or task — not just large ones — propose a plan before writing any
code or docs, and stop for owner approval. The plan states:

- **Scope** — what will and will not be done.
- **Files touched** — real paths, not "the api module".
- **Docs impacted** — which docs from the Documentation DoD table will change.
- **Blast radius** — what could break, what's irreversible (installs, migrations,
  deploys, force-pushes), what's easy to undo.

Only start implementing after the owner approves. If the owner asks for changes to the
plan, re-propose — don't quietly absorb the feedback and keep going past the gate.

## 4. PROGRESS.md is mandatory, not optional

- **At the start of a task:** mark it in-progress in `docs/PROGRESS.md` (the "Current
  phase" line, or a task-specific note if it's not a numbered phase).
- **At the end of a task:** update `docs/PROGRESS.md` — tick done items, write a 3–5 line
  session summary, list open questions. A task without this update is not finished, even
  if the code/docs are done.

## 5. Documentation Definition of Done

See [documentation-standard.md](./documentation-standard.md#documentation-definition-of-done)
for the full table. Summary: structure → `project-structure.md`, flow → `flows/*.md`, new
domain concept → `glossary.md`/bounded-context doc, significant decision → ADR, dependency
change → `tech-stack.md` + `CLAUDE.md`, auth/secrets/deploy → `security/*.md` or
`operations/*.md`.

**Clean-checkout verification is part of Done, not optional polish.** Before marking a
phase/task done, `pnpm build` and `pnpm lint` must be verified from a clean checkout with
no local `.env`/`.env.local` present — not just with the developer's own local env files
already in place. A build that only passes because of the developer's pre-existing local
setup is not reproducible on a fresh clone or in CI, and is not actually done (see
`docs/operations/environments.md` → "Local dev vs. build/CI" for the pattern this
produced: env-validating apps need a build-time escape hatch that never weakens runtime
validation).

This applies whether the change came from our discussion in-session, or from reviewing an
external source (e.g. the author's own tutorial transcript/notes) — if the stack or a
decision changed, the docs change with it, regardless of where the change originated.

## 6. Tech-stack accuracy

Whenever the stack changes for any reason:

1. Update `docs/architecture/tech-stack.md` (the canonical version table).
2. Update `CLAUDE.md` → "Pinned versions & runtime".
3. Write a new ADR (or link an existing one) explaining why, if the change is a
   significant/irreversible decision (new major dependency, swapped provider, etc.) —
   minor patch/version bumps within the same major don't need an ADR, but do need both
   docs above updated.

## 7. Commits

Small, phase-scoped Conventional Commits on `develop`. Never commit secrets or `.env`
files. See [git-workflow.md](./git-workflow.md).

## 8. Conflicts

If a request conflicts with `CLAUDE.md`'s non-negotiable decisions, the DDD rules, or
this workflow, stop and ask — do not silently deviate or "fix" a documented decision
without a superseding ADR.
