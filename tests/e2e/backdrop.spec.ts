import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** The color painted behind the gallery, and whether the ribbons show over it. */
function painted(page: Page) {
  return page.evaluate(() => {
    const backdrop = document.querySelector('.backdrop')!;
    return {
      color: getComputedStyle(backdrop).backgroundColor,
      ribbons: getComputedStyle(backdrop, '::before').display !== 'none',
      glows: getComputedStyle(backdrop).backgroundImage !== 'none',
    };
  });
}

test('the backdrop menu lists the default backdrop and plain colors, grouped, the default first', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const menu = page.locator('#backdrop');
  await expect(menu).toHaveValue('default');
  await expect(menu.locator('optgroup')).toHaveCount(2);
  expect(await menu.locator('optgroup').evaluateAll((groups) => groups.map((group) => (group as HTMLOptGroupElement).label))).toEqual(['기본', '단색']);
  await expect(menu.locator('option')).toHaveText(['기본 배경', '단색 · 테마 색', '단색 · 남색', '단색 · 보라', '단색 · 숲', '단색 · 장미', '단색 · 먹색']);
  // The default backdrop is as before: glows and ribbons over the theme color.
  const shown = await painted(page);
  expect(shown.ribbons && shown.glows).toBe(true);
});

test('a plain color shows alone, follows the theme, and is remembered on this PC', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#theme').selectOption('dark');
  await page.locator('#backdrop').selectOption('solid-navy');
  await expect(page.locator('html')).toHaveAttribute('data-backdrop-layer', 'none');
  expect(await painted(page)).toEqual({ color: 'rgb(11, 18, 41)', ribbons: false, glows: false });

  // Light theme: the same backdrop in its light paint.
  await page.locator('#theme').selectOption('light');
  await expect.poll(async () => (await painted(page)).color).toBe('rgb(230, 235, 247)');

  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(page.locator('#backdrop')).toHaveValue('solid-navy');
  expect((await painted(page)).color).toBe('rgb(230, 235, 247)');

  // The theme color: the theme's own background, without ribbons.
  await page.locator('#backdrop').selectOption('solid-theme');
  expect(await painted(page)).toEqual({ color: 'rgb(237, 241, 248)', ribbons: false, glows: false });

  // Back to the default backdrop.
  await page.locator('#backdrop').selectOption('default');
  const shown = await painted(page);
  expect(shown.ribbons && shown.glows).toBe(true);
});

test('another gallery tab changing the backdrop is followed, and an unknown kept value shows the default', async ({ context, extensionId }) => {
  const first = await context.newPage();
  await openGallery(first, extensionId);
  const second = await context.newPage();
  await openGallery(second, extensionId);
  await first.locator('#backdrop').selectOption('solid-forest');
  await expect(second.locator('#backdrop')).toHaveValue('solid-forest');
  await expect(second.locator('html')).toHaveAttribute('data-backdrop', 'solid-forest');

  await second.evaluate(() => localStorage.setItem('gallery.backdrop', 'gone'));
  await second.reload();
  await expect(second.locator('body[data-ready="true"]')).toBeVisible();
  await expect(second.locator('#backdrop')).toHaveValue('default');
  await expect(second.locator('html')).toHaveAttribute('data-backdrop', 'default');
});
