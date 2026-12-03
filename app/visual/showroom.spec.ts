import { readdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

// `pnpm --filter app visual` runs with the app package as cwd; deriving the
// page list from the demos keeps the snapshots in step with the showroom.
const demosDir = path.join(process.cwd(), 'demos');
const slugs = readdirSync(demosDir)
  .filter((file) => file.endsWith('.tsx'))
  .map((file) => file.slice(0, -'.tsx'.length))
  .sort();

test.describe('showroom demos', () => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`button press respects ${reducedMotion} motion preference`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.goto('/#button');
      const button = page.getByRole('button', { name: 'Save draft', exact: true });
      await button.focus();
      await expect(button).toBeFocused();
      await expect(button).toHaveCSS('outline-style', 'solid');
      await expect(button).toHaveCSS('outline-width', '2px');
      await page.keyboard.down('Space');
      const scale = () => button.evaluate((element) => getComputedStyle(element).scale);
      try {
        await expect.poll(scale).toBe(reducedMotion === 'reduce' ? 'none' : '0.97');
      } finally {
        await page.keyboard.up('Space');
      }
      await expect.poll(scale).toBe('none');
    });
  }

  for (const slug of slugs) {
    test(`${slug} (light)`, async ({ page }) => {
      await capture(page, `/#${slug}`, `${slug}-light`);
    });

    test(`${slug} (dark)`, async ({ page }) => {
      await capture(page, `/#${slug}`, `${slug}-dark`, { dark: true });
    });
  }

  test('resizes the current chart after switching themes', async ({ page }) => {
    await page.goto('/#timeseries-chart');
    const chart = page.getByRole('img', { name: 'Requests over the last two minutes' });
    const canvas = chart.locator('canvas').first();
    await expect(canvas).toBeVisible();
    const instance = await chart.getAttribute('_echarts_instance_');

    await page.getByRole('button', { name: 'Dark theme' }).click();
    await expect(chart).not.toHaveAttribute('_echarts_instance_', instance!);
    await expect(canvas).toBeVisible();
    await chart.evaluate((element) => (element.style.width = '600px'));
    await expect.poll(() => canvas.evaluate((element) => element.clientWidth)).toBe(600);
  });

  test('uses the shared placeholder color on inputs in both modes', async ({ page }) => {
    await page.goto('/#input');
    const input = page.getByPlaceholder('Ada Lovelace');
    await expect(input).toBeVisible();
    const placeholderColor = () =>
      input.evaluate((element) => getComputedStyle(element, '::placeholder').color);

    await expect.poll(placeholderColor).toBe('rgb(118, 118, 118)');
    await page.getByRole('button', { name: 'Dark theme' }).click();
    await expect.poll(placeholderColor).toBe('rgb(128, 128, 128)');
  });

  test('fits the chart after expanding the sidebar with or without a theme change', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/#timeseries-chart');
    const main = page.getByRole('main');
    const chart = page.getByRole('img', { name: 'Requests over the last two minutes' });
    const canvas = chart.locator('canvas').first();
    await expect(canvas).toBeVisible();
    const openWidth = await chart.evaluate((element) => element.clientWidth);
    const canvasWidth = () => canvas.evaluate((element) => element.clientWidth);

    for (const changeTheme of [false, true]) {
      await page.getByRole('button', { name: 'Collapse sidebar' }).click();
      await expect.poll(canvasWidth).toBeGreaterThan(openWidth);
      if (changeTheme) {
        await page.getByRole('button', { name: 'Dark theme' }).click();
        await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
      }
      await page.getByRole('button', { name: 'Expand sidebar' }).click();

      await expect.poll(() => chart.evaluate((element) => element.clientWidth)).toBe(openWidth);
      await expect.poll(canvasWidth).toBe(openWidth);
      await expect
        .poll(() => main.evaluate((element) => element.scrollWidth - element.clientWidth))
        .toBe(0);
    }
  });

  test('uses dark Switch colors when the theme overrides a light system preference', async ({
    page,
  }) => {
    await page.goto('/#switch');
    const control = page.getByRole('switch', { name: 'Enabled' });
    const usesBackground = (token: string) =>
      control.evaluate((element, token) => {
        const sample = document.createElement('div');
        sample.style.backgroundColor = `var(${token})`;
        element.append(sample);
        const matches =
          getComputedStyle(element).backgroundColor === getComputedStyle(sample).backgroundColor;
        sample.remove();
        return matches;
      }, token);

    await expect.poll(() => usesBackground('--color-cyan-500')).toBe(true);
    await page.getByRole('button', { name: 'Dark theme' }).click();
    await expect.poll(() => usesBackground('--color-cyan-600')).toBe(true);
    await control.click();
    await expect.poll(() => usesBackground('--color-neutral-700')).toBe(true);
  });

  test('uses the Kumo preview canvas and borders with a cyan primary in both modes', async ({
    page,
  }) => {
    await page.goto('/#button');
    const preview = page.getByRole('tabpanel').locator('.border-dashed').first();
    const theme = page.getByRole('button', { name: 'Dark theme' });

    const matchPalette = (expected: string[]) =>
      preview.evaluate((element, colors) => {
        const css = getComputedStyle(element);
        const canvas = document.createElement('canvas').getContext('2d')!;
        const toPixel = (value: string) => {
          canvas.clearRect(0, 0, 1, 1);
          canvas.fillStyle = 'transparent';
          canvas.fillStyle = value;
          canvas.fillRect(0, 0, 1, 1);
          return Array.from(canvas.getImageData(0, 0, 1, 1).data);
        };
        return [
          css.backgroundColor,
          css.borderTopColor,
          css.getPropertyValue('--primary').trim(),
        ].map((actual, i) => [toPixel(actual), toPixel(colors[i])]);
      }, expected);
    const assertPalette = (expected: string[]) =>
      expect
        .poll(async () =>
          (await matchPalette(expected)).map(([actual, target]) =>
            actual.every((channel, i) => Math.abs(channel - target[i]) <= 4),
          ),
        )
        .toEqual([true, true, true]);
    await assertPalette(['oklch(98.75% 0 0)', 'oklch(93.5% 0 0)', 'oklch(52% 0.105 223.128)']);

    await theme.click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await assertPalette([
      'oklch(10% 0 0)',
      'oklch(26.9% 0 0)',
      'color-mix(in oklch, oklch(52% 0.105 223.128), black 10%)',
    ]);
  });

  test('keeps narrow showroom controls and wide demos reachable', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/#date-range-picker');
    await expect(page.getByRole('heading', { name: 'Date range picker' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Dark theme' })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Search' })).toBeInViewport({ ratio: 1 });
    const sidebar = page.getByRole('button', { name: 'Expand sidebar' });
    await expect(sidebar).toHaveAttribute('aria-expanded', 'false');
    await sidebar.click();
    const menu = page.getByRole('navigation', { name: 'Navigation' });
    await expect(menu).toBeVisible();
    await menu.getByRole('button', { name: 'Date range picker' }).click();
    await expect(sidebar).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('heading', { name: 'Date range picker' })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const main = page.getByRole('main');
    expect(await main.evaluate((el) => el.scrollWidth)).toBe(320);
    const nextMonth = page.getByRole('button', { name: 'Next month' });
    await nextMonth.scrollIntoViewIfNeeded();
    await expect(nextMonth).toBeInViewport({ ratio: 1 });
    expect(await main.evaluate((el) => el.scrollLeft)).toBe(0);
    await page.getByRole('link', { name: 'Docs', exact: true }).first().click();
    await expect(page.getByRole('heading', { name: 'Getting started' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Dark theme' })).toBeInViewport({ ratio: 1 });
  });

  test('keeps the same catalog number in the rail and component heading', async ({ page }) => {
    await page.goto('/#input');
    const rail = page.getByRole('complementary');
    const item = rail.getByRole('button', { name: 'Input', exact: true });
    const main = page.getByRole('main');

    await expect(item).toHaveAttribute('aria-current', 'true');
    await expect(item.getByText('09', { exact: true })).toBeVisible();
    await expect(main.getByText('09 / Form', { exact: true })).toBeVisible();
    await expect(main.getByRole('tab', { name: 'Demo', selected: true })).toBeVisible();
  });

  test('restores the selected theme after a refresh and across sections', async ({ page }) => {
    await page.goto('/');
    const theme = page.getByRole('button', { name: 'Dark theme' });
    await expect(theme).toHaveAttribute('aria-pressed', 'false');
    await theme.click();
    await expect(theme).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(theme).toHaveAttribute('aria-pressed', 'true');
    await page
      .getByRole('navigation', { name: 'Site' })
      .getByRole('link', { name: 'Docs' })
      .click();
    await expect(page.getByRole('heading', { name: 'Getting started' })).toBeVisible();
    await expect(theme).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await theme.click();
    await page.reload();
    await expect(theme).toHaveAttribute('aria-pressed', 'false');
  });

  test('applies the saved theme or system preference before client boot', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.route('**/_next/static/**/*.js', (route) => route.abort());
    await page.goto('/docs');
    const root = page.locator('html');
    await expect(root).toHaveCSS('color-scheme', 'dark');
    await page.evaluate(() => localStorage.setItem('theme', 'light'));
    await page.reload();
    await expect(root).toHaveCSS('color-scheme', 'light');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.evaluate(() => localStorage.setItem('theme', 'dark'));
    await page.reload();
    await expect(root).toHaveCSS('color-scheme', 'dark');
  });

  test('names the search dialog and supports its keyboard and empty states', async ({ page }) => {
    await page.goto('/');
    const trigger = page.getByRole('button', { name: 'Search' });
    await trigger.focus();
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Component search' });
    const query = dialog.getByRole('combobox', { name: 'Search components' });
    await expect(query).toBeFocused();
    await query.fill('not-a-component');
    await expect(dialog.getByText('No components found')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('returns focus to the command palette demo trigger', async ({ page }) => {
    await page.goto('/#command-palette');
    const trigger = page.getByRole('button', { name: 'Open palette' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('combobox', { name: 'Search fruits…' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  test('names inline copy controls by their visible text before and after copying', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#inline-copy-text');
    await expect(
      page.getByRole('button', { name: '0c239dd2-5b2a-4e1d-9f7a-3c1e8d2a4b6f Copy to clipboard' }),
    ).toBeVisible();
    const account = page.getByRole('button', { name: 'Production account Copy to clipboard' });
    await account.click();
    await expect(account.getByText('Copied', { exact: true })).toBeAttached();
    await expect(account).toHaveAccessibleName('Production account Copy to clipboard');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('acct_8f2e1c');
  });

  test('includes the displayed day in date picker control names', async ({ page }) => {
    await page.goto('/#date-picker');
    const day = page.getByRole('grid').getByRole('button').filter({ hasText: /^15$/ }).first();
    await expect(day).toHaveAccessibleName(/^15, .+/);
    const unselectedBackground = await day.evaluate((el) => getComputedStyle(el).backgroundColor);
    await day.focus();
    await page.keyboard.press('Enter');
    await expect(day).toHaveAccessibleName(/^15, .+, selected$/);
    await page.getByRole('button', { name: /Dark theme/ }).focus();
    await expect(day).not.toBeFocused();
    await expect(day).not.toHaveCSS('background-color', unselectedBackground);
  });

  test('dashboard demo actions are local and fit a 390px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#dashboard');

    const exportButton = page.getByRole('button', { name: 'Export inventory' });
    await exportButton.scrollIntoViewIfNeeded();
    await exportButton.click();
    await expect(page.getByText('Export ready: worker-fleet-inventory.csv')).toBeVisible();

    await page.getByRole('button', { name: 'New report' }).click();
    await expect(page.getByText('Report draft', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Schedule weekly report' }).click();
    const confirmation = page.getByText('Weekly report scheduled for Monday 09:00 UTC.');
    await expect(confirmation).toBeVisible();
    await expect(confirmation).toHaveAttribute('aria-live', 'polite');

    await page.getByRole('button', { name: 'Discard draft' }).click();
    await expect(page.getByRole('button', { name: 'New report' })).toBeFocused();
    await page.getByRole('button', { name: 'New report' }).click();

    const metrics = page.getByRole('button', { name: 'Metrics' });
    await metrics.click();
    await expect(metrics).toHaveAttribute('aria-current', 'page');
    await expect(
      page.getByText('Error budget and invocation trends across the fleet.'),
    ).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('button examples fit a 390px viewport without horizontal page overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#button');
    await expect(page.getByRole('heading', { name: 'Button' })).toBeVisible();
    await page.getByRole('button', { name: 'Composition' }).click();
    await expect(page.locator('#button-demo-composition')).toBeFocused();
    await page.getByRole('link', { name: 'Configure registry' }).scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('docs pages', async ({ page }) => {
    test.slow();
    await page.goto('/docs', { waitUntil: 'networkidle' });
    const hrefs = await page.$$eval('nav[aria-label="Docs"] a[href^="/docs"]', (links) =>
      links.map((link) => link.getAttribute('href') ?? ''),
    );
    const routes = [...new Set(['/docs', ...hrefs])];
    for (const route of routes) {
      const name = route.replace(/^\//, '').replace(/\//g, '-');
      await capture(page, route, `${name}-light`);
      await capture(page, route, `${name}-dark`, { dark: true });
    }
  });
});

async function capture(
  page: Page,
  url: string,
  name: string,
  { dark = false }: { dark?: boolean } = {},
) {
  if (url === '/#date-picker' || url === '/#date-range-picker') {
    await page.clock.setFixedTime(new Date('2026-11-27T12:00:00Z'));
  }
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  if (dark) {
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-mode', 'dark');
      document.documentElement.classList.add('dark');
    });
    await page.waitForTimeout(800);
  }
  if (url === '/#loader') {
    await page.getByRole('status', { name: 'Loading' }).evaluateAll((loaders: SVGSVGElement[]) => {
      for (const loader of loaders) {
        loader.pauseAnimations();
        loader.setCurrentTime(0.5);
      }
    });
  }
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: false });
}
