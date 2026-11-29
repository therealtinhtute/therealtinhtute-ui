# Design System

<!-- impeccable:design-schema 1 -->

## Brand Identity

- Project: `mono` / `@therealtinhtute/design`
- Primary Brand: cyan-700 (`oklch(52% 0.105 223.128)`) light, mixed with 10% black in dark (`--primary` / `--kumo-brand`); hover and light links use cyan-800, dark links use cyan-400
- Focus Ring: `oklch(15% 0 0)` light, `oklch(93.5% 0 0)` dark (`--kumo-focus`)
- Border & Line: `oklch(14.5% 0 0 / 0.1)` light, `oklch(32% 0 0)` dark (`--border` / `--kumo-line`)
- Hairline: `oklch(93.5% 0 0)` light, `oklch(26.9% 0 0)` dark (`--kumo-hairline`)

## Typography

- Sans: Archivo, ui-sans-serif, system-ui, sans-serif (`--font-sans`)
- Mono: Google Sans Code, ui-monospace, monospace (`--font-mono`)
- Serif / heading: Xanh Mono, ui-monospace, monospace (`--font-serif`, `--font-heading`)
- Headings: Semibold, default tracking (Kumo `font-tracking`), fluid scale
- Body: 14px base (`text-sm`), 1.5 line height

## Color Tokens

Resolved from the [Kumo UI 2.19.1 theme](https://github.com/cloudflare/kumo/blob/2217abe5963665947dcdb4836148bee6a7d6f4d8/packages/kumo/src/styles/theme-kumo.css)
and its deployed Tailwind primitives. Only blue used for primary actions and links becomes cyan; the orange brand text, status, badge, and chart hues are separate roles.

The old theme used the same value for line and hairline and paired muted,
warm dark surfaces with dimmer body text. Kumo separates the borders and
stacks neutral canvas, elevated, recessed, base, and control surfaces.
Dark default text on base goes from 8.33:1 to 17.58:1, and white on the
dark primary button goes from 2.45:1 to 6.61:1.

| Role                       | Light               | Dark               |
| -------------------------- | ------------------- | ------------------ |
| Canvas (showroom and demo) | `oklch(98.75% 0 0)` | `oklch(10% 0 0)`   |
| Elevated                   | `oklch(98% 0 0)`    | `oklch(12% 0 0)`   |
| Recessed                   | `oklch(96.5% 0 0)`  | `oklch(15% 0 0)`   |
| Base (`--background`)      | `#fff`              | `oklch(17% 0 0)`   |
| Control                    | `#fff`              | `oklch(20.5% 0 0)` |
| Default text               | `oklch(20.5% 0 0)`  | `oklch(97% 0 0)`   |
| Subtle text                | `oklch(55.6% 0 0)`  | `oklch(70.8% 0 0)` |
| Placeholder text           | `oklch(70.8% 0 0)`  | `oklch(55.6% 0 0)` |

- Status Hues: Success (green), Warning (amber), Danger (crimson), Info (sky blue)

### Contrast exceptions

| Pair | Kumo value | Local value | Contrast on the actual background |
| --- | --- | --- | --- |
| Select placeholder, light (`--text-color-kumo-select-placeholder`) | `oklch(70.8% 0 0)` | `#767676` | 4.54:1 on `#fff` |
| Select placeholder, dark (`--text-color-kumo-select-placeholder`) | `oklch(55.6% 0 0)` | `#808080` | 4.54:1 on `#171717` |
| Vesper comment, dark | `#8b8b8b94` | `#8b8b8bdf` | 4.53:1 on `#101010` in docs; 4.56:1 on `#0f0f0f` in the Code demo |
| Showroom search shortcut, light | Kumo subtle text (`oklch(55.6% 0 0)`) | `#666666` | 4.56:1 on `#e5e5e5` |

The Select adjustment does not change the shared placeholder token. Docs code
blocks use the upstream Shiki backgrounds (`#fff` and `#101010`), so the
light syntax colors do not need an override.

## Layout & Rhythm

- Spacing unit: 4px (`0.25rem`) base increment
- Radius: Default `0.625rem` (`10px`), scaled proportionally
- Elevation: Multi-layer subtle box shadows (`shadow-sm`, `shadow-md`)

## Motion & Transitions

- Durations: `fast` 100ms (hover, toggles), `base` 200ms (overlays, indicators), `slow` 400ms (one-off value changes) — utilities `duration-fast|base|slow`
- Easing: `standard` `cubic-bezier(0.2, 0, 0, 1)` by default, `emphasized` `cubic-bezier(0.4, 0, 0.2, 1)` for rest-to-rest movement — utilities `ease-standard|emphasized`
- Bumps (toast, copy) use ease-out-quart `cubic-bezier(0.25, 1, 0.5, 1)`; strict ban on bounce/elastic animations
- Name transitioned properties (no `transition-all`); every transition or animation has a `prefers-reduced-motion` fallback. Inventory and exceptions: `app/content/docs/motion.md`

## Kumo Rules (audit baseline)

Components port Cloudflare Kumo; audits apply the 15 Kumo design rules in
`.claude/skills/kumo-design/SKILL.md` (ids: content-text-size, heading-case,
font-tracking, font-weight, related-text-spacing, text-spacing,
hover-color-transitions, shadow-borders, concentric-border-radius,
icon-alignment, inline-monospace-size, sticky-borders, collapse-content-size,
layer-card-nesting, dialog-rendering). Report findings by rule id.

- Headings no longer use `tracking-tight` (Kumo `font-tracking` wins, 2026-10-20).
- Upstream drift (pin 2.13.0 → latest) is checked via the kumo-design skill.
