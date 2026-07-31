# Deployment

> Status: Designed
> Last updated: 2026-07-31 · Owner: Danny · Reviewers: — · Related: [ci-cd](./ci-cd.md), [environments](./environments.md), ADR-0009, Phase 9

Target deployment design. **Nothing here is built yet** — no Dockerfiles, no compose
file, no workflow exists as of Phase 0. This is what Phase 9 implements against.

## Topology

Single VPS, Docker Compose, no orchestrator (Kubernetes is explicitly out of scope at
this stage — the project is small enough that a single host is the right call).

```mermaid
flowchart TB
    internet(("Internet"))

    subgraph vps["VPS — Docker Compose"]
        proxy["Reverse proxy<br/>(TLS termination, routing)"]
        landing["landing container"]
        dashboard["dashboard container"]
        api["api container"]
        redis[("Redis container")]
        nats[("NATS JetStream container<br/>Planned — Phase 7, ADR-0009")]
        workers["Log Workers container<br/>Planned — Phase 7, ADR-0009"]
        ch[("ClickHouse container<br/>Planned — Phase 7, ADR-0009")]
    end

    neon[("Postgres — Neon<br/>(external, managed)")]
    clerk["Clerk (external)"]

    internet --> proxy
    proxy --> landing
    proxy --> dashboard
    proxy --> api
    api --> redis
    api --> neon
    api --> nats
    nats --> workers
    workers --> ch
    api -.-> clerk
    dashboard -.-> clerk
```

## Build & release path

1. GitHub Actions builds each app's image (`turbo prune` per app to keep images small),
   tags it, and pushes to **GHCR** (GitHub Container Registry).
2. Deploy step SSHes into the VPS, pulls the new images, and recreates the affected
   Compose services.
3. No blue/green or rolling deploy at this scale — brief downtime on deploy is accepted
   for a portfolio-scale project. Revisit with an ADR if that stops being acceptable.

Full pipeline detail: [ci-cd.md](./ci-cd.md).

## Open questions

- Frontend hosting: self-host on the VPS (assumed here) vs. Vercel for `landing`/
  `dashboard`. Tracked in `docs/PROGRESS.md` → "Open questions" — decide before Phase 9.
