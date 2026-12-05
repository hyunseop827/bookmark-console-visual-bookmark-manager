import type { Page } from '@playwright/test';
import { checkedBackdrop, chooseBackdrop, chooseTheme, expect, test } from './fixtures';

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

test('the palette lists the default backdrop and plain colors, grouped, the default first', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#palette-button').click();
  await expect(checkedBackdrop(page)).toHaveAttribute('data-backdrop', 'default');
  await expect(page.locator('#palette-backdrops .palette-group')).toHaveText(['기본', '단색']);
  expect(await page.locator('.palette-backdrop').evaluateAll((options) => options.map((option) => option.getAttribute('aria-label')))).toEqual([
    '기본 배경',
    '단색 · 테마 색',
    '단색 · 남색',
    '단색 · 보라',
    '단색 · 숲',
    '단색 · 장미',
    '단색 · 먹색',
  ]);
  // The default backdrop is as before: glows and ribbons over the theme color.
  const shown = await painted(page);
  expect(shown.ribbons && shown.glows).toBe(true);
});

test('a plain color shows alone, follows the theme, and is remembered on this PC', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseTheme(page, 'dark');
  await chooseBackdrop(page, 'solid-navy');
  await expect(page.locator('html')).toHaveAttribute('data-backdrop-layer', 'none');
  expect(await painted(page)).toEqual({ color: 'rgb(11, 18, 41)', ribbons: false, glows: false });

  // Light theme: the same backdrop in its light paint.
  await chooseTheme(page, 'light');
  await expect.poll(async () => (await painted(page)).color).toBe('rgb(230, 235, 247)');

  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(checkedBackdrop(page)).toHaveAttribute('data-backdrop', 'solid-navy');
  expect((await painted(page)).color).toBe('rgb(230, 235, 247)');

  // The theme color: the theme's own background, without ribbons.
  await chooseBackdrop(page, 'solid-theme');
  expect(await painted(page)).toEqual({ color: 'rgb(237, 241, 248)', ribbons: false, glows: false });

  // Back to the default backdrop.
  await chooseBackdrop(page, 'default');
  const shown = await painted(page);
  expect(shown.ribbons && shown.glows).toBe(true);
});

test('another gallery tab changing the backdrop is followed, and an unknown kept value shows the default', async ({ context, extensionId }) => {
  const first = await context.newPage();
  await openGallery(first, extensionId);
  const second = await context.newPage();
  await openGallery(second, extensionId);
  await chooseBackdrop(first, 'solid-forest');
  await expect(checkedBackdrop(second)).toHaveAttribute('data-backdrop', 'solid-forest');
  await expect(second.locator('html')).toHaveAttribute('data-backdrop', 'solid-forest');

  await second.evaluate(() => localStorage.setItem('gallery.backdrop', 'gone'));
  await second.reload();
  await expect(second.locator('body[data-ready="true"]')).toBeVisible();
  await expect(checkedBackdrop(second)).toHaveAttribute('data-backdrop', 'default');
  await expect(second.locator('html')).toHaveAttribute('data-backdrop', 'default');
});
