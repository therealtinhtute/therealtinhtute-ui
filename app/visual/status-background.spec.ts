import { expect, test } from '@playwright/test';

test('task progress exposes completion without inventing an indeterminate value', async ({
  page,
}) => {
  await page.goto('/#progress-bar');
  const range = page.getByRole('slider', { name: 'Completion' });
  await expect(async () => {
    await range.fill('100');
    await expect(page.getByRole('progressbar', { name: 'Uploading 3 files' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
  }).toPass();
  await expect(page.getByRole('progressbar', { name: 'Preparing files' })).not.toHaveAttribute(
    'aria-valuenow',
  );
});

test('status previews have a local pause and respect reduced motion', async ({ page }) => {
  await page.goto('/#spinner');
  await expect(page.getByRole('heading', { name: 'Spinner' })).toBeVisible();
  const spinner = page.getByRole('tabpanel').getByRole('status', { name: 'Loading', exact: true });
  await expect(spinner).toHaveCSS('animation-play-state', 'paused');
  const animate = page.getByRole('checkbox', { name: 'Animate preview' });
  await expect(async () => {
    await animate.check();
    await expect(spinner).toHaveCSS('animation-play-state', 'running');
  }).toPass();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(spinner).toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await animate.uncheck();
  await expect(spinner).toHaveCSS('animation-play-state', 'paused');
});

test('all background studies paint distinct art, resize and repaint for theme changes', async ({
  page,
}) => {
  await page.goto('/#background');
  const canvas = page.locator('[data-background] canvas').first();
  const image = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  await expect
    .poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.width))
    .toBeGreaterThan(100);
  const light = await image();
  const frames = new Set<string>();
  for (const option of await page
    .getByRole('combobox', { name: 'Background', exact: true })
    .locator('option')
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value))) {
    await page.getByRole('combobox', { name: 'Background', exact: true }).selectOption(option);
    await expect(canvas.locator('..')).toHaveAttribute('data-background', option);
    await expect.poll(image).not.toBe('data:,');
    frames.add(await image());
  }
  expect(frames.size).toBe(17);
  await page.getByRole('combobox', { name: 'Background', exact: true }).selectOption('dither-wave');
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await expect.poll(image).not.toBe(light);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() =>
      canvas.evaluate((element: HTMLCanvasElement) =>
        Math.abs(element.width / Math.min(devicePixelRatio, 1.5) - element.clientWidth),
      ),
    )
    .toBeLessThan(2);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBe(0);
});

test('background motion can be stopped and reduced motion freezes the canvas', async ({ page }) => {
  await page.goto('/#background');
  const canvas = page.locator('[data-background] canvas').first();
  const image = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  const animate = page.getByRole('checkbox', { name: 'Animate', exact: true });
  await expect
    .poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.width))
    .toBeGreaterThan(100);
  const still = await image();
  await animate.check();
  await expect.poll(image).not.toBe(still);
  await animate.uncheck();
  const paused = await image();
  await page.waitForTimeout(200);
  expect(await image()).toBe(paused);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await animate.check();
  const reduced = await image();
  await page.waitForTimeout(200);
  expect(await image()).toBe(reduced);
});
