# @tinhtute/design

A source-first [shadcn](https://ui.shadcn.com) registry porting the Cloudflare
Kumo component catalog — built on Base UI primitives and Hugeicons icons, with a
design-token theme (Kumo palette with a cyan primary). Components install
directly into your source tree; there is no runtime dependency on `@cloudflare/kumo`.

The registry ships 72 items: 62 UI primitives, 5 blocks, 2 composed patterns
(`data-table`, `filter-bar`), the `theme-default` theme, the
`third-party-licenses` attribution file, and the `utils` helper lib.

## Install

Configure the registry once in `components.json`, then add components with the
shadcn CLI:

```bash
pnpm dlx shadcn add @tinhtute/button
pnpm dlx shadcn add @tinhtute/theme-default
```

Each item's source is copied into your project (e.g. `components/ui/button.tsx`)
— you own the code and can edit it freely.

## Development

This is a pnpm + Turborepo monorepo:

- `packages/registry` — canonical component sources and the registry builder
- `packages/tokens` — theme/token generation
- `app` — Next.js showroom (`mono`) previewing every component with usage
  notes, copyable source, and install commands; it imports the canonical
  registry source directly instead of maintaining a component mirror

Run the showroom:

```bash
pnpm install
pnpm --filter app dev
```

## Validation

Gate commands for changes (full list and project conventions in
[`docs/PROJECT.md`](docs/PROJECT.md)):

Toolchain notes: TanStack Table v9 is used by `data-table`. ESLint 10 and
TypeScript 7 are intentionally not adopted yet: the ESLint plugins used through
`eslint-config-next` still declare ESLint `<=9` peer ranges, and
`typescript-eslint` currently supports TypeScript `<6.1`.

```bash
pnpm --filter @tinhtute/registry validate        # schema-check registry.json
pnpm --filter @tinhtute/registry validate:build  # validate built output
pnpm --filter @tinhtute/registry e2e             # consumer-install smoke test
pnpm --filter app a11y                                  # axe sweep: every demo × light/dark + docs + ⌘K palette
pnpm --filter app typecheck && pnpm lint && pnpm -r build
```

---

- 22.09.2026
