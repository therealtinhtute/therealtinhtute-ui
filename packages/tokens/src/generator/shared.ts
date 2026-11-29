import type { KumoCompatToken, Mode, Theme } from './types';

// Resolved colors from kumo-ui.com (Kumo 2.19.1, commit 2217abe).
// Blue brand fill, hover, and links use cyan; status and badge blues stay upstream.
export const KUMO_COMPAT: Record<string, KumoCompatToken> = {
  canvas: { light: 'oklch(98.75% 0 0)', dark: 'oklch(10% 0 0)' },
  elevated: { light: 'oklch(98% 0 0)', dark: 'oklch(12% 0 0)' },
  recessed: { light: 'oklch(96.5% 0 0)', dark: 'oklch(15% 0 0)' },
  base: { mapsTo: 'var(--background)' },
  tint: { mapsTo: 'var(--muted)' },
  contrast: { light: 'oklch(12% 0 0)', dark: 'oklch(98.5% 0 0)' },
  overlay: { light: 'oklch(98.75% 0 0)', dark: 'oklch(26.9% 0 0)' },
  control: { light: '#fff', dark: 'oklch(20.5% 0 0)' },
  interact: { light: 'oklch(87% 0 0)', dark: 'oklch(37.1% 0 0)' },
  fill: { light: 'oklch(92.2% 0 0)', dark: 'oklch(26.9% 0 0)' },
  'fill-hover': { light: 'oklch(96.5% 0 0)', dark: 'oklch(26.9% 0 0)' },
  brand: { mapsTo: 'var(--primary)' },
  'brand-hover': { light: 'oklch(45% 0.085 224.283)', dark: 'oklch(45% 0.085 224.283)' },
  line: { mapsTo: 'var(--border)' },
  hairline: { light: 'oklch(93.5% 0 0)', dark: 'oklch(26.9% 0 0)' },
  focus: { light: 'oklch(15% 0 0)', dark: 'oklch(93.5% 0 0)' },
  'shadow-edge': { light: 'oklch(0% 0 0 / 0.12)', dark: 'oklch(100% 0 0 / 0.1)' },
  'shadow-drop': { light: 'oklch(0% 0 0 / 0.08)', dark: 'oklch(0% 0 0 / 0.3)' },
  'arrow-edge': { light: 'oklch(14.5% 0 0 / 0.1)', dark: 'transparent' },
  'arrow-stroke': { light: 'transparent', dark: 'oklch(32% 0 0)' },
  'info-tint': { light: 'oklch(93.2% 0.032 255.6 / 0.45)', dark: 'oklch(38% 0.145 265.5 / 0.22)' },
  info: { light: 'oklch(62.3% 0.214 259.815)', dark: 'oklch(62.3% 0.214 259.815)' },
  'warning-tint': { light: 'oklch(93.1% 0.107 94.6 / 0.2)', dark: 'oklch(35.3% 0.079 65 / 0.37)' },
  warning: { light: 'oklch(73.9% 0.177 58.2)', dark: 'oklch(64.5% 0.168 50)' },
  'danger-tint': {
    light: 'oklch(93.6% 0.032 17.7 / 0.42)',
    dark: 'oklch(42.9% 0.176 28.7 / 0.17)',
  },
  danger: { mapsTo: 'var(--destructive)' },
  'success-tint': {
    light: 'oklch(96.2% 0.043 156.7 / 0.57)',
    dark: 'oklch(39.3% 0.096 152.3 / 0.2)',
  },
  success: { light: 'oklch(59.6% 0.145 163.225)', dark: 'oklch(76.5% 0.177 163.223)' },
  'banner-info': {
    light: 'oklch(93.2% 0.032 255.585 / 0.7)',
    dark: 'oklch(37.9% 0.146 265.522 / 0.5)',
  },
  'banner-warning': {
    light: 'oklch(97.3% 0.071 103.193)',
    dark: 'oklch(55.4% 0.135 66.442 / 0.5)',
  },
  'badge-secondary': { light: 'oklch(96.5% 0 0)', dark: 'oklch(26.9% 0 0)' },
  'badge-red': { light: 'oklch(57.7% 0.245 27.325)', dark: 'oklch(50.5% 0.213 27.518)' },
  'badge-green': { light: 'oklch(59.6% 0.145 163.225)', dark: 'oklch(50.8% 0.118 165.612)' },
  'badge-orange': { light: 'oklch(81.5% 0.197 76)', dark: 'oklch(81.5% 0.197 76)' },
  'badge-purple': { light: 'oklch(55.8% 0.288 302.321)', dark: 'oklch(49.6% 0.265 301.924)' },
  'badge-teal': { light: 'oklch(54.9% 0.096 184.565)', dark: 'oklch(51.1% 0.096 186.391)' },
  'badge-blue': { light: 'oklch(54.6% 0.245 262.881)', dark: 'oklch(48.8% 0.243 264.376)' },
  'badge-neutral': { light: 'oklch(55.6% 0 0)', dark: 'oklch(43.9% 0 0)' },
  'badge-inverted': { light: 'oklch(14.5% 0 0)', dark: '#fff' },
  link: { light: 'var(--text-color-kumo-link)', dark: 'var(--text-color-kumo-link)' },
  'badge-teal-subtle': {
    light: 'var(--text-color-kumo-badge-teal-subtle)',
    dark: 'var(--text-color-kumo-badge-teal-subtle)',
  },
  'badge-neutral-subtle': {
    light: 'var(--text-color-kumo-badge-neutral-subtle)',
    dark: 'var(--text-color-kumo-badge-neutral-subtle)',
  },
};

export const TEXT_KUMO_COMPAT: Record<string, KumoCompatToken> = {
  default: { mapsTo: 'var(--foreground)' },
  inverse: { light: 'oklch(97% 0 0)', dark: 'oklch(20.5% 0 0)' },
  strong: { light: 'oklch(14.5% 0 0)', dark: 'oklch(98.5% 0 0)' },
  subtle: { mapsTo: 'var(--muted-foreground)' },
  inactive: { light: 'oklch(87% 0 0)', dark: 'oklch(43.9% 0 0)' },
  placeholder: { light: 'oklch(70.8% 0 0)', dark: 'oklch(55.6% 0 0)' },
  'select-placeholder': { light: '#767676', dark: '#808080' },
  brand: { light: '#f6821f', dark: '#f6821f' },
  link: { light: 'oklch(45% 0.085 224.283)', dark: 'oklch(78.9% 0.154 211.53)' },
  info: { light: 'oklch(42.4% 0.199 265.638)', dark: 'oklch(70.7% 0.165 254.624)' },
  success: { light: 'oklch(43.2% 0.095 166.913)', dark: 'oklch(90.5% 0.093 164.15)' },
  danger: { light: 'oklch(50.5% 0.213 27.518)', dark: 'oklch(70.4% 0.191 22.216)' },
  warning: { light: 'oklch(59.7% 0.144 57.5)', dark: 'oklch(75% 0.183 55.934)' },
  'badge-orange-subtle': { light: 'oklch(47% 0.157 37.304)', dark: 'oklch(90.1% 0.076 70.697)' },
  'badge-teal-subtle': { light: 'oklch(43.7% 0.078 188.216)', dark: 'oklch(91% 0.096 180.426)' },
  'badge-neutral-subtle': { light: 'oklch(26.9% 0 0)', dark: 'oklch(92.2% 0 0)' },
  'badge-inverted': { light: '#fff', dark: '#000' },
};

function resolveCompat(table: string, name: string, token: KumoCompatToken, mode: Mode): string {
  const value = token.mapsTo ?? (mode === 'light' ? token.light : token.dark);
  if (value === undefined) {
    throw new Error(`${table} token "${name}" missing ${mode} value`);
  }
  return value;
}

/** `@theme inline` bridges -> `--color-kumo-*` Tailwind v4 utility namespace. */
export function kumoThemeInlineVars(): [string, string][] {
  return Object.keys(KUMO_COMPAT).map((name) => [`--color-kumo-${name}`, `var(--kumo-${name})`]);
}

/** `@theme inline` bridges -> `--text-color-kumo-*` (text-* utilities). */
export function textKumoThemeInlineVars(): [string, string][] {
  return Object.keys(TEXT_KUMO_COMPAT).map((name) => [
    `--text-color-kumo-${name}`,
    `var(--text-color-kumo-${name})`,
  ]);
}

/**
 * `--color-kumo-*` aliases for text-bridge names that lack a surface twin.
 * Tailwind resolves `text-kumo-default` through `--text-color-kumo-default`,
 * but token scanners (e.g. @shadcn/lint) only read `--color-*`; the alias keeps
 * both views consistent. Names shared with KUMO_COMPAT (`brand`, `link`,
 * status, badge tones) keep their separate surface/text values.
 */
export function textKumoColorAliasVars(): [string, string][] {
  return Object.keys(TEXT_KUMO_COMPAT)
    .filter((name) => !(name in KUMO_COMPAT))
    .map((name) => [`--color-kumo-${name}`, `var(--text-color-kumo-${name})`]);
}

/** Structured CSS tree — shadcn registry `css` field shape. */
export type CssTree = { [key: string]: string | CssTree };

/**
 * Kumo utility layer, vendored verbatim from
 * @cloudflare/kumo@2.13.0 dist/styles (kumo-standalone.css). These classes are
 * referenced by ported components; without them they generate no CSS.
 * Deliberate deviations: the toast/clipboard bump animations use ease-out-quart
 * instead of upstream's overshoot curve (DESIGN.md bans bounce/elastic easing),
 * and the reduced-motion guard covers both bump classes and the skeleton shimmer.
 * Kept as a CssTree so it can ship both as theme.css text and as the
 * structured `css` field on the registry theme item.
 */
export const KUMO_UTILITY_CSS: CssTree = {
  '@keyframes refresh': {
    to: { transform: 'rotate(360deg) scale(0.9)' },
  },
  '@keyframes shimmer': {
    '0%': { transform: 'translate(-100%)' },
    to: { transform: 'translate(100%)' },
  },
  '@keyframes toast-bump': {
    '0%': { transform: 'scale(1)' },
    '20%': { transform: 'scale(1.02)' },
    to: { transform: 'scale(1)' },
  },
  '@keyframes clipboard-toast-bump': {
    '0%': { transform: 'scale(1)' },
    '35%': { transform: 'scale(1.04)' },
    to: { transform: 'scale(1)' },
  },
  '.animate-toast-bump': {
    'transform-origin': '50%',
    animation: '0.4s cubic-bezier(0.25, 1, 0.5, 1) toast-bump',
  },
  '.animate-clipboard-toast-bump': {
    'transform-origin': '50%',
    animation: '0.35s cubic-bezier(0.25, 1, 0.5, 1) clipboard-toast-bump',
  },
  '.kumo-chart-shimmer': {
    'transform-box': 'fill-box',
    animation: '1.8s ease-in-out infinite shimmer',
  },
  '.kumo-input-placeholder::placeholder': {
    color: 'var(--text-color-kumo-placeholder)',
  },
  '[data-mode="dark"] .kumo-tooltip-popup,\n[data-mode="dark"] .kumo-popover-popup': {
    'outline-offset': '-1px',
  },
  '.kumo-tabs-list': {
    'overscroll-behavior-x': 'contain',
  },
  '@supports (animation-timeline: scroll())': {
    '.kumo-tabs-list': {
      'scrollbar-width': 'none',
      '-ms-overflow-style': 'none',
    },
    '.kumo-tabs-list::-webkit-scrollbar': {
      display: 'none',
    },
  },
  '.no-scrollbar': {
    '-ms-overflow-style': 'none',
    'scrollbar-width': 'none',
  },
  '.no-scrollbar::-webkit-scrollbar': {
    display: 'none',
  },
  '.skeleton-line': {
    height: '0.5rem',
    width: 'var(--skeleton-width)',
    'background-color': '#f3f4f6',
    'border-radius': '2px',
    position: 'relative',
    overflow: 'hidden',
  },
  '.skeleton-line::after': {
    animation:
      'shimmer var(--shimmer-duration, 1.5s) var(--shimmer-delay, 0s) infinite ease-in-out',
    content: '""',
    background: 'linear-gradient(90deg, #0000 0%, #00000014 50%, #0000 100%)',
    position: 'absolute',
    inset: '0',
  },
  '[data-mode="dark"] .skeleton-line': {
    'background-color': '#ffffff0f',
  },
  '[data-mode="dark"] .skeleton-line::after': {
    background: 'linear-gradient(90deg, #fff0 0%, #ffffff0d 50%, #fff0 100%)',
  },
  '.link-external-icon': {
    'stroke-width': '1.75px',
  },
  '[data-mode="dark"] .link-external-icon': {
    'stroke-width': '2px',
  },
  '@media (prefers-reduced-motion: reduce)': {
    '.kumo-chart-shimmer': {
      animation: 'none',
      transform: 'none',
    },
    '.animate-clipboard-toast-bump': {
      animation: 'none',
    },
    '.animate-toast-bump': {
      animation: 'none',
    },
    '.skeleton-line::after': {
      animation: 'none',
    },
  },
};

/** Serializes a CssTree to a stylesheet string (declarations before nested blocks). */
export function cssTreeToString(tree: CssTree, indent = ''): string {
  const lines: string[] = [];
  for (const [key, value] of Object.entries(tree)) {
    if (typeof value === 'string') {
      lines.push(`${indent}${key}: ${value};`);
    }
  }
  for (const [key, value] of Object.entries(tree)) {
    if (typeof value !== 'string') {
      lines.push(`${indent}${key} {`);
      lines.push(cssTreeToString(value, `${indent}  `));
      lines.push(`${indent}}`);
    }
  }
  return lines.filter((l) => l !== '').join('\n');
}

/** Runtime `--kumo-*` definitions for one mode. */
export function kumoModeVars(mode: Mode): [string, string][] {
  return Object.entries(KUMO_COMPAT).map(
    ([name, token]) =>
      [`--kumo-${name}`, resolveCompat('KUMO_COMPAT', name, token, mode)] as [string, string],
  );
}

/** Runtime `--text-color-kumo-*` definitions for one mode. */
export function textKumoModeVars(mode: Mode): [string, string][] {
  return Object.entries(TEXT_KUMO_COMPAT).map(
    ([name, token]) =>
      [`--text-color-kumo-${name}`, resolveCompat('TEXT_KUMO_COMPAT', name, token, mode)] as [
        string,
        string,
      ],
  );
}

/** Runtime color variable names from both modes, deduped, order-preserving. */
export function colorNames(theme: Theme): string[] {
  const names = new Set<string>();
  for (const mode of ['light', 'dark'] as const) {
    for (const key of Object.keys(theme.colors[mode])) {
      names.add(key);
    }
  }
  return [...names];
}
