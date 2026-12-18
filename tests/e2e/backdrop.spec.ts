import type { Page } from '@playwright/test';
import { checkedBackdrop, chooseBackdrop, chooseTheme, expect, test } from './fixtures';

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** The color painted behind the gallery, the picture over it (its file name, or none), and its veil. */
function painted(page: Page) {
  return page.evaluate(() => {
    const backdrop = document.querySelector('.backdrop')!;
    const image = getComputedStyle(backdrop, '::before').backgroundImage;
    return {
      color: getComputedStyle(backdrop).backgroundColor,
      picture: /backdrops\/([a-z]+)\.svg/.exec(image)?.[1] ?? null,
      veil: getComputedStyle(backdrop, '::after').backgroundImage.startsWith('linear-gradient'),
    };
  });
}

const PICTURES = ['aurora', 'ocean', 'dusk', 'nebula', 'mist'];

test('the palette lists five pictures and the plain colors, grouped, 오로라 first and chosen at first', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#palette-button').click();
  await expect(checkedBackdrop(page)).toHaveAttribute('data-backdrop', 'picture-aurora');
  await expect(page.locator('#palette-backdrops .palette-group')).toHaveText(['기본', '단색']);
  expect(await page.locator('.palette-backdrop').evaluateAll((options) => options.map((option) => option.getAttribute('aria-label')))).toEqual([
    '오로라',
    '밤바다',
    '노을',
    '성운',
    '안개 숲',
    '단색 · 테마 색',
    '단색 · 남색',
    '단색 · 보라',
    '단색 · 숲',
    '단색 · 장미',
    '단색 · 먹색',
  ]);
  // Over 다크, the theme at first.
  expect(await painted(page)).toEqual({ color: 'rgb(6, 9, 20)', picture: 'aurora', veil: true });
});

test('every picture is a file of the extension that loads, and shows when chosen', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  for (const name of PICTURES) {
    const loaded = await page.evaluate(async (name) => {
      const response = await fetch(`backdrops/${name}.svg`);
      const image = new Image();
      image.src = URL.createObjectURL(await response.blob());
      await image.decode();
      return [response.status, image.naturalWidth > 0];
    }, name);
    expect(loaded).toEqual([200, true]);
    await chooseBackdrop(page, `picture-${name}`);
    await expect.poll(async () => (await painted(page)).picture).toBe(name);
    await expect(page.locator('html')).toHaveAttribute('data-backdrop-layer', 'picture');
  }
});

test('a picture keeps its veil in each theme: light in the light theme, dark in the dark one', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const veil = () => page.evaluate(() => getComputedStyle(document.querySelector('.backdrop')!, '::after').backgroundImage);
  await chooseTheme(page, 'light');
  await expect.poll(veil).toContain('rgba(237, 241, 248');
  await chooseTheme(page, 'dark');
  await expect.poll(veil).toContain('rgba(6, 9, 20');
});

test('a plain color shows alone, follows the theme, and is remembered on this PC', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseTheme(page, 'dark');
  await chooseBackdrop(page, 'solid-navy');
  await expect(page.locator('html')).toHaveAttribute('data-backdrop-layer', 'none');
  expect(await painted(page)).toEqual({ color: 'rgb(11, 18, 41)', picture: null, veil: false });

  // Light theme: the same backdrop in its light paint.
  await chooseTheme(page, 'light');
  await expect.poll(async () => (await painted(page)).color).toBe('rgb(230, 235, 247)');

  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(checkedBackdrop(page)).toHaveAttribute('data-backdrop', 'solid-navy');
  expect((await painted(page)).color).toBe('rgb(230, 235, 247)');

  // The theme color: the theme's own background, nothing over it.
  await chooseBackdrop(page, 'solid-theme');
  expect(await painted(page)).toEqual({ color: 'rgb(237, 241, 248)', picture: null, veil: false });

  // Back to a picture.
  await chooseBackdrop(page, 'picture-dusk');
  expect((await painted(page)).picture).toBe('dusk');
});

test('another gallery tab changing the backdrop is followed; an unknown or old kept value shows 오로라', async ({ context, extensionId }) => {
  const first = await context.newPage();
  await openGallery(first, extensionId);
  const second = await context.newPage();
  await openGallery(second, extensionId);
  await chooseBackdrop(first, 'solid-forest');
  await expect(checkedBackdrop(second)).toHaveAttribute('data-backdrop', 'solid-forest');
  await expect(second.locator('html')).toHaveAttribute('data-backdrop', 'solid-forest');

  // 034's light ribbons (`default`) are gone: shown as the first picture.
  for (const kept of ['gone', 'default']) {
    await second.evaluate((kept) => localStorage.setItem('gallery.backdrop', kept), kept);
    await second.reload();
    await expect(second.locator('body[data-ready="true"]')).toBeVisible();
    await expect(checkedBackdrop(second)).toHaveAttribute('data-backdrop', 'picture-aurora');
    await expect(second.locator('html')).toHaveAttribute('data-backdrop', 'picture-aurora');
  }
});

test('with reduced motion the picture stays still; else it stops while nobody is at the page, and goes on', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const animation = () => page.evaluate(() => getComputedStyle(document.querySelector('.backdrop')!, '::before').animationName);
  expect(await animation()).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(animation).toBe('backdrop-drift');

  // At rest (079): the window behind another, or a window of ours over the page (10 s without a sign: the unit test).
  const playing = () => page.evaluate(() => getComputedStyle(document.querySelector('.backdrop')!, '::before').animationPlayState);
  await page.mouse.move(400, 300);
  await expect.poll(playing).toBe('running');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect.poll(playing).toBe('paused');
  expect(await animation()).toBe('backdrop-drift');
  await page.mouse.move(420, 320);
  await expect.poll(playing).toBe('running');
  await page.keyboard.press('?');
  await expect(page.locator('#shortcuts-dialog')).toBeVisible();
  await expect.poll(playing).toBe('paused');
  await page.keyboard.press('Escape');
  await expect(page.locator('#shortcuts-dialog')).toBeHidden();
  await expect.poll(playing).toBe('running');
});
