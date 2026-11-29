# PROJECT — identity (answer inline; this is the single forced write step at

# brainstorm lock; keep the whole file at or under 50 lines)

## What is this project?

- `@tinhtute/design` is an open-source, source-first shadcn/ui registry and design system porting the full Kumo component catalog with custom `#124b68` brand tokens.

## Who is it for?

- Frontend engineers and product teams building modern web applications who want enterprise-grade Base UI + Hugeicons components via standard `shadcn add`.

## Non-goals

- Runtime dependency on `@cloudflare/kumo` package in consumer applications.
- Proprietary Cloudflare trademarks or deprecated components.
- Closed npm UI package distribution.

## What are the gate commands?

- run from: repository root, unless noted
- tests: `pnpm --filter @tinhtute/registry validate && pnpm --filter @tinhtute/registry validate:build && pnpm --filter @tinhtute/registry e2e`
- a11y: `pnpm --filter app a11y` (axe sweep over every showroom demo, light + dark, plus the ⌘K palette; starts a dev server when `A11Y_BASE_URL` is unset, runs in CI against `next start`)
- types: `pnpm --filter app typecheck`
- lint: `pnpm lint`
- build: `pnpm -r build`
- format: `pnpm format`

## Architecture in one breath

- runtime shape: Monorepo with Turborepo: Next.js specimen showroom (`app`), static shadcn registry (`packages/registry`), token/theme generator (`packages/tokens`).
- where state lives: Static JSON metadata (`registry.json`, `public/r/*.json`) and design tokens (`theme.json`).
- entrypoints: Showroom at `app/app/page.tsx`, registry distribution endpoint at `packages/registry/public/r/`.

## What are we working on right now?

- plan: docs/plans/active/hugeicons-migration.md — latest completed: docs/plans/completed/props-api-tables.md
