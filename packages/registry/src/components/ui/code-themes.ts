import { bundledThemes } from 'shiki/themes';

export const KUMO_SYNTAX_THEMES = { light: 'github-light', dark: 'vesper' } as const;

export function loadKumoSyntaxThemes() {
  return [
    bundledThemes[KUMO_SYNTAX_THEMES.light](),
    bundledThemes[KUMO_SYNTAX_THEMES.dark]().then(({ default: theme }) => ({
      ...theme,
      colorReplacements: { '#8b8b8b94': '#8b8b8bdf' },
    })),
  ];
}
