# CI/CD

> Status: Designed
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [deployment](./deployment.md), Phase 8

Target pipeline design. **No `.github/workflows/` exists yet** — this is what Phase 8
implements.

## Pipeline stages

```mermaid
flowchart LR
    push(["push to develop/main"]) --> ci["CI: pnpm install, turbo lint, turbo build, turbo test"]
    ci -->|main only| image["Build Docker images<br/>(turbo prune per app)"]
    image --> ghcr["Push to GHCR"]
    ghcr --> deploy["SSH into VPS,<br/>pull images, recreate Compose services"]
```

- **Every push** (any branch): install, lint, build, test (turbo, affected-aware — only
  re-runs what changed).
- **`main` only**: build and push images, then deploy. `develop` gets CI checks but does
  not deploy.
- Secrets (registry credentials, SSH deploy key) come from GitHub repo/environment
  secrets — see [secrets-management.md](../security/secrets-management.md).

## Not yet decided

- Whether `develop` → `main` promotion is a PR merge or a manual step — depends on
  whether this stays solo or gains contributors (see
  [git-workflow.md](../engineering/git-workflow.md)).
- Rollback mechanism — tracked as a Planned runbook, see
  [runbooks/README.md](./runbooks/README.md).

## Planned (not yet implemented)

- **`openapi.json` staleness check** — CI step that runs `pnpm --filter api
openapi:generate` and fails the build if it produces a diff against the committed
  `apps/api/openapi.json`. This is what actually enforces the "DTOs are the source of
  truth" rule in ADR-0004; today it's enforced by convention/review only. Deferred to
  Phase 8 (no `.github/workflows/` exists yet).
