# UI Architecture

> Status: Implemented
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [tech-stack](./tech-stack.md), [project-structure](./project-structure.md), ADR-0004, CLAUDE.md (Phase 2)

How the two Next.js apps (`landing`, `dashboard`) and the shared design system
(`packages/ui`) fit together. Built in Phase 2, entirely static — no auth, no API calls,
no tenancy logic. See `docs/PROGRESS.md` for what that phase actually shipped.

## Layers

```mermaid
flowchart TB
    subgraph ui["packages/ui — shared design system"]
        tokens["src/styles/globals.css<br/>design tokens (@theme)"]
        primitives["src/components/*<br/>Button, Card, Table, Dialog,<br/>Select, Sheet, Tabs, …"]
    end

    subgraph landingApp["apps/landing"]
        landingComp["components/*<br/>site-header, hero,<br/>features-section, pricing-teaser, …"]
        landingPages["app/page.tsx"]
    end

    subgraph dashboardApp["apps/dashboard"]
        dashComp["components/*<br/>app-shell, api-keys, logs, settings"]
        dashPages["app/(dashboard)/*, app/(auth)/*"]
        mock["lib/mock-data.ts<br/>FE view-model types + mock rows"]
        generated["generated/api-types.ts<br/>(from apps/api/openapi.json, ADR-0004)"]
    end

    tokens --> primitives
    primitives --> landingComp
    primitives --> dashComp
    landingComp --> landingPages
    dashComp --> dashPages
    mock -.->|Phase 2, today| dashPages
    generated -.->|Phase 7–8, later| dashPages
```

## `packages/ui` — shared design system

Tailwind CSS v4 + shadcn/ui-style components (source generated directly into this
package, not an installed CLI dependency) built on Radix UI primitives, `lucide-react`
icons, and `class-variance-authority`/`clsx`/`tailwind-merge` for variant styling.
`next-themes` drives light/dark mode; `sonner` provides toast feedback.

- **Tokens** live in `packages/ui/src/styles/globals.css` as CSS custom properties inside
  a Tailwind v4 `@theme` block (`--color-primary`, `--color-muted`, …, plus
  `--color-log-debug/info/warn/error` for the Logs table/badges) — light values in
  `:root`, dark overrides in `.dark`, toggled by a `.dark` class on `<html>` (`@custom-variant
dark`), not the OS-level media query, so `next-themes`/`ModeToggle` can switch it
  explicitly.
- **Primitives** (`Button`, `Card`, `Table`, `Dialog`, `AlertDialog`, `DropdownMenu`,
  `Select`, `Sheet`, `Tabs`, `Badge`, `EmptyState`, …) live in `packages/ui/src/components`
  and are exported from a single barrel (`packages/ui/src/index.ts` → `@dotlogs/ui`).
  There is no build step: Next apps consume the package's TypeScript source directly via
  `transpilePackages: ['@dotlogs/ui']`, and each app's own Tailwind config scans the
  package's source with an explicit `@source` directive (Tailwind v4 doesn't know to look
  outside the consuming app's own directory otherwise).
- **App-specific** composition — page sections, forms, tables wired to mock data — is
  never added to `packages/ui`. It lives in each app's own `components/` directory. The
  design system only knows about generic UI concepts (a button, a dialog); it has no
  opinion on API keys, logs, or workspaces.

## App-specific layers

| App              | `components/`                                                                                                 | `lib/`                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `apps/landing`   | Marketing sections built from `@dotlogs/ui` (hero, features)                                                  | —                                                                            |
| `apps/dashboard` | App shell (sidebar/topbar), and one folder per page (`api-keys/`, `logs/`, `settings/`, `overview/`, `auth/`) | `mock-data.ts` (view-model types + mock rows), `log-filters.ts`, `format.ts` |

## Mock data → generated types migration path

`apps/dashboard/lib/mock-data.ts` defines the FE-owned view-model types the Phase 2 UI
renders against (`ApiKeyRow`, `LogRow`, `OverviewStats`) — plain TypeScript interfaces,
not derived from anything generated. This is deliberate: Phase 2 has no backend endpoints
for these resources yet.

The contract pipeline these types will eventually sit in front of already exists from
Phase 1 (ADR-0004): `apps/api` → committed `openapi.json` → `openapi-typescript` →
`apps/dashboard/generated/api-types.ts`. When Phases 6–8 land the real `api-keys`/`query`
endpoints, the pattern already proven for `/health` (`lib/health.ts` in the Phase 1
commit) repeats: a small mapper function turns the generated OpenAPI schema type into the
same FE view-model shape the static pages already render, so the UI itself doesn't
change — only where its data comes from does. `mock-data.ts` is deleted once every page
that reads from it has a real data-fetching equivalent; nothing in `packages/ui` needs to
change either way, since it never imports mock data or generated types.

## Accessibility & responsiveness

- All interactive primitives are Radix-based (keyboard nav, focus management, ARIA
  roles/states come from the primitive, not hand-rolled).
- The dashboard sidebar collapses into a `Sheet` (drawer) below the `md` breakpoint,
  triggered from the topbar; the same `NavLinks` component renders in both places.
- Both apps support light/dark mode via `ThemeProvider`/`ModeToggle` from `packages/ui`;
  `next-themes` avoids a flash of unstyled theme on first paint.
