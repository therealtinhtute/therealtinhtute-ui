import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import type { CatalogItem, DemoCodePayload } from '../lib/agent-catalog-model';

const pilots = [
  'button',
  'badge',
  'field',
  'select',
  'dialog',
  'tabs',
  'toasty',
  'resource-list-page',
];

function validateExamples(items: CatalogItem[]) {
  const cwd = process.cwd();
  const config = ts.readConfigFile(path.join(cwd, 'tsconfig.json'), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, cwd);
  const sources = new Map(
    items.flatMap(({ slug, example }) =>
      example === null ? [] : [[path.join(cwd, 'catalog-' + slug + '.tsx'), example] as const],
    ),
  );
  const host = ts.createCompilerHost(options);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (file, ...args) => {
    const source = sources.get(file);
    return source === undefined
      ? getSourceFile(file, ...args)
      : ts.createSourceFile(file, source, args[0]);
  };
  const program = ts.createProgram([...sources.keys()], { ...options, incremental: false }, host);
  const errors = ts.getPreEmitDiagnostics(program);
  expect(ts.formatDiagnosticsWithColorAndContext(errors, host)).toBe('');
}

test('keeps highlighted demo source out of the initial showroom HTML', async ({ request }) => {
  const [pageResponse, codeResponse] = await Promise.all([
    request.get('/'),
    request.get('/demo-code/button'),
  ]);
  expect(pageResponse.ok()).toBeTruthy();
  expect(codeResponse.ok()).toBeTruthy();

  const html = await pageResponse.text();
  expect(html).not.toContain("import { Button, LinkButton } from '@/components/ui/button';");
  expect(html).not.toContain('class=\\"shiki');

  const payload = (await codeResponse.json()) as DemoCodePayload;
  expect(payload.source).toContain("import { Button, LinkButton } from '@/components/ui/button';");
  expect(payload.html).toContain('shiki');
  expect(payload.item.example).toContain('export default function Demo');
});

test('only offers agent copy for curated examples', async ({ page }) => {
  await page.goto('/#grid');
  await page.getByRole('tab', { name: 'Code' }).click();
  const gridPanel = page.getByRole('tabpanel', { name: 'Code' });
  await expect(gridPanel.getByText('grid.tsx')).toBeVisible();
  await expect(gridPanel.getByRole('button', { name: 'Copy for agent' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Button', exact: true }).click();
  await page.getByRole('tab', { name: 'Code' }).click();
  await expect(
    page.getByRole('tabpanel', { name: 'Code' }).getByRole('button', { name: 'Copy for agent' }),
  ).toBeVisible();
});

test('catalog matches registry items and links to executable pilot demos', async ({
  request,
  page,
}) => {
  const response = await request.get('/agent-catalog.json');
  expect(response.ok()).toBeTruthy();
  const { schemaVersion, items }: { schemaVersion: number; items: CatalogItem[] } =
    await response.json();
  expect(schemaVersion).toBe(1);
  expect(items).toHaveLength(new Set(items.map(({ slug }) => slug)).size);
  expect(
    items
      .filter(({ example }) => example)
      .map(({ slug }) => slug)
      .sort(),
  ).toEqual([...pilots].sort());

  const registry = await request.get('/r/registry.json');
  expect(registry.ok()).toBeTruthy();
  const published: { items: { name: string; type: string; description?: string }[] } =
    await registry.json();
  for (const item of items) {
    const entry = published.items.find(({ name }) => name === item.slug);
    expect(item.type).toBe(entry?.type);
    expect(item.description).toBe(entry?.description ?? '');
  }
  validateExamples(items);

  const buttonProp = items
    .find(({ slug }) => slug === 'button')
    ?.props.find(({ displayName }) => displayName === 'Button')
    ?.props.find(({ name }) => name === 'variant');
  expect(buttonProp?.defaultValue).toBe('secondary');

  const resource = items.find(({ slug }) => slug === 'resource-list-page')!;
  expect(resource.props.flatMap(({ props }) => props)).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: 'title', required: false }),
      expect.objectContaining({ name: 'children', required: true }),
    ]),
  );
  expect(resource.install).toContain('@tinhtute/filter-bar');
  const registryItem = await request.get(new URL(resource.links.registry).pathname);
  expect(registryItem.ok()).toBeTruthy();
  await page.goto('/' + new URL(resource.links.demo).hash);
  await expect(page.getByRole('heading', { name: 'Resource list page' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'api-gateway' })).toBeVisible();
});

test('serves a plain-text agent index and full component reference', async ({ request }) => {
  const [index, full, catalog, indexAlias, fullAlias] = await Promise.all([
    request.get('/llms.txt'),
    request.get('/llms-full.txt'),
    request.get('/agent-catalog.json'),
    request.get('/llm.txt'),
    request.get('/llm-full.txt'),
  ]);
  for (const response of [index, full, catalog, indexAlias, fullAlias]) {
    expect(response.ok()).toBeTruthy();
  }
  for (const response of [index, full, indexAlias, fullAlias]) {
    expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8');
  }

  const { items }: { items: CatalogItem[] } = await catalog.json();
  const indexText = await index.text();
  const fullText = await full.text();
  expect(await indexAlias.text()).toBe(indexText);
  expect(await fullAlias.text()).toBe(fullText);
  expect(indexText).toMatch(/^# mono UI\n\n> .+/);
  expect(indexText).toContain('[Getting started](https://design.tinhtute.me/docs)');
  expect(indexText).toContain('(https://design.tinhtute.me/llms-full.txt)');
  expect(indexText).toContain('(https://design.tinhtute.me/agent-catalog.json)');
  for (const item of items) {
    expect(indexText).toContain(`- [${item.title}](${item.links.demo})`);
  }

  const sections = fullText.trimEnd().split('\n\n---\n\n');
  expect(sections).toHaveLength(items.length);
  for (const [i, item] of items.entries()) {
    const section = sections[i];
    expect(section.startsWith(`# ${item.title}\n\n`)).toBe(true);
    expect(section).toContain(`Install: ${item.install}`);
    if (item.description) expect(section).toContain(item.description);
    if (item.props.length) expect(section).toContain('## Props');
    if (item.example) expect(section).toContain(`\`\`\`tsx\n${item.example}\n\`\`\``);
  }
  expect(fullText).toContain('Default: secondary.');
});

test('reveals and copies complete prop types without mobile page overflow', async ({
  page,
  context,
  request,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });

  const response = await request.get('/agent-catalog.json');
  expect(response.ok()).toBeTruthy();
  const { items }: { items: CatalogItem[] } = await response.json();
  const variantType =
    '"primary" | "secondary" | "destructive" | "outline" | "ghost" | "secondary-destructive"';
  const variantProp = items
    .find(({ slug }) => slug === 'button')
    ?.props.find(({ displayName }) => displayName === 'Button')
    ?.props.find(({ name }) => name === 'variant');
  expect(variantProp?.type).toBe(variantType);
  expect(variantProp?.type).not.toContain('…');
  const toastManagerType = items
    .find(({ slug }) => slug === 'toasty')
    ?.props.flatMap(({ props }) => props)
    .find(({ name }) => name === 'toastManager')?.type;
  expect(toastManagerType).toContain('promise: <T>(promise: Promise<T>');
  expect(toastManagerType).not.toContain('Promise<...>');
  const popoverAlignType = items
    .find(({ slug }) => slug === 'popover')
    ?.props.find(({ displayName }) => displayName === 'PopoverContent')
    ?.props.find(({ name }) => name === 'align')?.type;
  expect(popoverAlignType).toBe("'start' | 'center' | 'end'");
  const itemHighlightedType = items
    .find(({ slug }) => slug === 'command-palette')
    ?.props.flatMap(({ props }) => props)
    .find(({ name }) => name === 'onItemHighlighted')?.type;
  expect(itemHighlightedType).toContain('item: TGroup | undefined');

  await page.goto('/#button');
  await page.getByRole('tab', { name: 'Props' }).click();
  const panel = page.getByRole('tabpanel', { name: 'Props' });
  const row = panel
    .getByRole('row')
    .filter({ has: page.getByRole('cell', { name: 'variant', exact: true }) })
    .first();

  const shapeRow = panel
    .getByRole('row')
    .filter({ has: page.getByRole('cell', { name: 'shape', exact: true }) })
    .first();
  await expect(shapeRow.getByRole('button', { name: 'Full type for shape' })).toBeVisible();

  const disclosure = row.getByRole('button', { name: 'Full type for variant' });
  await expect(disclosure).toHaveAttribute('aria-expanded', 'false');
  await disclosure.click();
  await expect(row.getByRole('button', { name: 'Hide type for variant' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );

  await row.getByRole('button', { name: 'Copy complete type for variant' }).click();
  await expect(row.getByText('Copied', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(variantType);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('preserves constant, array and object defaults in the catalog and Props tab', async ({
  page,
  request,
}) => {
  const response = await request.get('/agent-catalog.json');
  expect(response.ok()).toBeTruthy();
  const { items }: { items: CatalogItem[] } = await response.json();
  for (const [slug, name, defaultValue] of [
    ['sidebar', 'defaultWidth', '256'],
    ['tag-input', 'defaultValue', '[]'],
    ['clipboard-text', 'labels', '{}'],
  ]) {
    const item = items.find((entry) => entry.slug === slug);
    expect(item?.props.flatMap(({ props }) => props)).toEqual(
      expect.arrayContaining([expect.objectContaining({ name, defaultValue })]),
    );

    await page.goto('/#' + slug);
    await page.getByRole('tab', { name: 'Props' }).click();
    const panel = page.getByRole('tabpanel', { name: 'Props' });
    const row = panel
      .getByRole('row')
      .filter({ has: page.getByRole('cell', { name, exact: true }) });
    await expect(row.getByRole('cell', { name: defaultValue, exact: true })).toBeVisible();
  }
});

test('finds a pilot by alias and copies the catalog example and documented props', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Search' }).click();
  const search = page.getByRole('dialog', { name: 'Component search' });
  await search.getByRole('combobox').fill('cta');
  await search.getByRole('option', { name: /Button/ }).click();

  await page.getByRole('tab', { name: 'Code' }).click();
  const panel = page.getByRole('tabpanel', { name: 'Code' });
  await expect(panel.getByRole('link', { name: 'Agent catalog (JSON)' })).toHaveAttribute(
    'href',
    '/agent-catalog.json',
  );
  await panel.getByRole('button', { name: 'Copy for agent' }).click();
  await expect(panel.getByText('Copied agent context.')).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('pnpm dlx shadcn add @tinhtute/button');
  expect(copied).toContain('Default: secondary.');
  expect(copied).toContain('Default: ghost.');
  expect(copied).toContain("import { Button, LinkButton } from '@/components/ui/button';");
  expect(copied).toContain('Use when:');
});

test('offers selectable agent context if clipboard access is denied', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) },
    });
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/#toasty');
  await page.getByRole('tab', { name: 'Code' }).click();
  await page.getByRole('button', { name: 'Copy for agent' }).click();
  await expect(page.getByText('Could not copy.', { exact: false })).toBeVisible();
  const manual = page.getByRole('textbox', { name: 'Agent context' });
  await expect(manual).toHaveJSProperty('readOnly', true);
  await expect(manual).toHaveValue(/<Toasty><Demo \/><\/Toasty>/);
  expect(await page.getByRole('main').evaluate((el) => el.scrollWidth)).toBe(320);
});
