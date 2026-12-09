import type { Page } from '@playwright/test';
import { checkedBackdrop, checkedTheme, chooseTheme, expect, test } from './fixtures';

async function openGallery(page: Page, extensionId: string) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const color = (page: Page, selector: string) => page.locator(selector).first().evaluate((element) => getComputedStyle(element).backgroundColor);

test('the palette button opens a panel and closes it again; a press outside or Escape closes it too', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const button = page.locator('#palette-button');
  const panel = page.locator('#palette');
  await expect(panel).toBeHidden();
  await expect(button).toHaveAttribute('aria-expanded', 'false');

  await button.click();
  await expect(panel).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  // Focus starts on the chosen theme.
  await expect(checkedTheme(page)).toBeFocused();
  await button.click();
  await expect(panel).toBeHidden();

  await button.click();
  await page.mouse.click(200, 600);
  await expect(panel).toBeHidden();

  await button.click();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();
});

test('each theme shows a preview and dots in its own colors, whatever theme the page shows', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await page.emulateMedia({ colorScheme: 'dark' });
  await openGallery(page, extensionId);
  await page.locator('#palette-button').click();
  // The light preview is light although the page is dark; one preview each.
  expect(await color(page, '.palette-theme[data-choice="light"] .palette-preview')).toBe('rgb(237, 241, 248)');
  expect(await color(page, '.palette-theme[data-choice="dark"] .palette-preview')).toBe('rgb(6, 9, 20)');
  await expect(page.locator('.palette-theme .palette-preview')).toHaveCount(2);
  // Dots: 바탕, 카드, 강조, 글자, 보조 글자 of that theme.
  const dots = await page
    .locator('.palette-theme[data-choice="light"] .palette-dot')
    .evaluateAll((all) => all.map((dot) => [dot.getAttribute('title'), getComputedStyle(dot).backgroundColor]));
  expect(dots).toEqual([
    ['바탕', 'rgb(237, 241, 248)'],
    ['카드', 'rgb(255, 255, 255)'],
    ['강조', 'rgb(47, 111, 228)'],
    ['글자', 'rgb(22, 29, 54)'],
    ['보조 글자', 'rgb(88, 97, 128)'],
  ]);
});

test('backdrop swatches show how each backdrop looks in the theme shown now', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await page.emulateMedia({ colorScheme: 'light' });
  await openGallery(page, extensionId);
  await chooseTheme(page, 'dark');
  const navy = '.palette-backdrop[data-backdrop="solid-navy"] .palette-swatch';
  await expect.poll(() => color(page, navy)).toBe('rgb(11, 18, 41)');
  await chooseTheme(page, 'light');
  await expect.poll(() => color(page, navy)).toBe('rgb(230, 235, 247)');
  // A picture's swatch shows its picture under the veil.
  const swatch = await page
    .locator('.palette-backdrop[data-backdrop="picture-ocean"] .palette-swatch')
    .evaluate((swatch) => getComputedStyle(swatch).backgroundImage);
  expect(swatch).toContain('linear-gradient');
  expect(swatch).toContain('backdrops/ocean.svg');
});

test('the arrow keys move along the themes and backdrops, choosing as they go', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await page.emulateMedia({ colorScheme: 'light' });
  await openGallery(page, extensionId);
  await page.locator('#palette-button').click();
  await expect(checkedTheme(page)).toHaveAttribute('data-choice', 'dark');
  // Round, as in a radio group: from 다크 (the last) to 라이트.
  await page.keyboard.press('ArrowRight');
  await expect(checkedTheme(page)).toHaveAttribute('data-choice', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.keyboard.press('ArrowRight');
  await expect(checkedTheme(page)).toHaveAttribute('data-choice', 'dark');
  await expect(checkedTheme(page)).toBeFocused();

  // Tab goes to the chosen backdrop (one stop per group), the arrows choose there.
  await page.keyboard.press('Tab');
  await expect(checkedBackdrop(page)).toBeFocused();
  await page.keyboard.press('End');
  await expect(checkedBackdrop(page)).toHaveAttribute('data-backdrop', 'solid-graphite');
  await expect(page.locator('html')).toHaveAttribute('data-backdrop', 'solid-graphite');
  await page.keyboard.press('ArrowLeft');
  await expect(checkedBackdrop(page)).toHaveAttribute('data-backdrop', 'solid-rose');
});

test('Escape in the palette does not close the folder panel', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '모음' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'X', url: 'https://x.example/' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#cards .folder-open').dblclick();
  await expect(page.locator('#folder-window')).toBeVisible();
  await page.locator('#palette-button').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#palette')).toBeHidden();
  await expect(page.locator('#folder-window')).toBeVisible();
});

test('the palette fits a narrow window without sideways scrolling', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  for (const width of [600, 360]) {
    await page.setViewportSize({ width, height: 800 });
    // Opened at this width, and kept inside the window when it narrows while open.
    await page.locator('#palette-button').click();
    if (await page.locator('#palette').isHidden()) await page.locator('#palette-button').click();
    const box = (await page.locator('#palette').boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('Escape closes the palette wherever focus is, even after a press on its empty part, and leaves the folder panel open', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '모음' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'X', url: 'https://x.example/' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#cards .folder-open').dblclick();
  await page.locator('#palette-button').click();
  // A press on the heading leaves focus nowhere in particular.
  await page.locator('#palette-themes-label').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#palette')).toBeHidden();
  await expect(page.locator('#palette-button')).toBeFocused();
  await expect(page.locator('#folder-window')).toBeVisible();
});

test('the palette stays open while choosing, and closes when Tab leaves it', async ({ context, extensionId, serviceWorker }) => {
  // A tile after the header, for Tab to go to.
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseTheme(page, 'dark');
  await expect(page.locator('#palette')).toBeVisible();
  await checkedTheme(page).focus();
  await page.keyboard.press('Tab');
  await expect(checkedBackdrop(page)).toBeFocused();
  // Then the folder shape (064), the language menu (053), the shortcuts row (051), the maker's link at
  // the bottom (061), then out.
  await page.keyboard.press('Tab');
  await expect(page.locator('.palette-shape[aria-checked="true"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#palette-language')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#shortcuts-button')).toBeFocused();
  await expect(page.locator('#palette')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#reset-button')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#palette-credit-link')).toBeFocused();
  await expect(page.locator('#palette')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#palette')).toBeHidden();

  // Backwards: Shift+Tab to the button keeps it open, once more (out past the button) closes it.
  await page.locator('#palette-button').click();
  await expect(checkedTheme(page)).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#palette-button')).toBeFocused();
  await expect(page.locator('#palette')).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#palette')).toBeHidden();
});

test('in a short window the palette fits below its button and scrolls to its last swatch', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  for (const [width, height] of [
    [360, 500],
    [360, 600],
    [600, 450],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.locator('#palette-button').click();
    if (await page.locator('#palette').isHidden()) await page.locator('#palette-button').click();
    const box = (await page.locator('#palette').boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    await page.locator('#palette').evaluate((panel) => (panel.scrollTop = panel.scrollHeight));
    const last = (await page.locator('.palette-backdrop').last().boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual(height);
    // The folder shapes under the backdrops (064), whole too.
    const shape = (await page.locator('.palette-shape').last().boundingBox())!;
    expect(shape.y + shape.height).toBeLessThanOrEqual(height);
  }
});

test('Tab past the palette closes it even with nothing after it on the page', async ({ context, extensionId }) => {
  // No bookmarks: after the panel, focus leaves the page.
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#palette-button').click();
  await expect(checkedTheme(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(checkedBackdrop(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.palette-shape[aria-checked="true"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#palette-language')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#shortcuts-button')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#reset-button')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#palette-credit-link')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#palette')).toBeHidden();
});

test('the settings hold the theme, the backdrop and the shortcuts: 단축키 opens its window and closes the panel', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator('#palette-button')).toHaveText('설정');
  await page.locator('#palette-button').click();
  await expect(page.locator('#palette')).toHaveAttribute('aria-label', '설정');
  await page.locator('#shortcuts-button').click();
  await expect(page.locator('#shortcuts-dialog')).toBeVisible();
  await expect(page.locator('#palette')).toBeHidden();
  await page.keyboard.press('Escape');
  // Closed, focus comes back to the 설정 button (the panel it was opened from is closed), and Tab goes on from there.
  await expect(page.locator('#palette-button')).toBeFocused();
  // From the keyboard too.
  await page.keyboard.press('Enter');
  await page.locator('#shortcuts-button').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#shortcuts-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#palette-button')).toBeFocused();
  // ? opens it straight away too.
  await page.keyboard.press('?');
  await expect(page.locator('#shortcuts-dialog')).toBeVisible();
});
