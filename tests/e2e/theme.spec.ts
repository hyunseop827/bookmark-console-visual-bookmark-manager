import type { Page, Worker } from '@playwright/test';
import { checkedTheme, chooseTheme, expect, test } from './fixtures';

async function seed(worker: Worker, count: number) {
  await worker.evaluate(async (n) => {
    for (let i = 0; i < n; i += 1) await chrome.bookmarks.create({ parentId: '1', title: `T${i}`, url: `https://t${i}.example/` });
  }, count);
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

test('with 시스템 테마 (the default) it follows the system: light and dark colors', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, 1);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(background).toBe('rgb(237, 241, 248)');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(background).toBe('rgb(6, 9, 20)');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('dark');
});

test('the theme menu picks 시스템, 라이트 or 다크, remembered on this PC and set before the page draws', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, 1);
  const page = await context.newPage();
  await page.emulateMedia({ colorScheme: 'light' });
  await openGallery(page, extensionId);
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.locator('#palette-button').click();
  await expect(page.locator('.palette-theme .palette-name')).toHaveText(['시스템 테마', '라이트', '다크']);
  await expect(checkedTheme(page)).toHaveAttribute('data-choice', 'system');

  // 다크 while the system is light, 라이트 while it is dark.
  await chooseTheme(page, 'dark');
  await expect.poll(background).toBe('rgb(6, 9, 20)');
  await page.emulateMedia({ colorScheme: 'dark' });
  await chooseTheme(page, 'light');
  await expect.poll(background).toBe('rgb(237, 241, 248)');
  // A forced theme ignores the system changing.
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(background).toBe('rgb(237, 241, 248)');

  // Remembered, and on the page before its script draws anything.
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(checkedTheme(page)).toHaveAttribute('data-choice', 'light');
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light');
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      (window as unknown as { themeAtLoad?: string }).themeAtLoad = document.documentElement.dataset.theme;
    });
  });
  await page.reload();
  expect(await page.evaluate(() => (window as unknown as { themeAtLoad?: string }).themeAtLoad)).toBe('light');

  // Another tab clears the storage: back to 시스템, menu and page alike (dark now).
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  const other = await context.newPage();
  await other.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await other.evaluate(() => localStorage.clear());
  await expect(checkedTheme(page)).toHaveAttribute('data-choice', 'system');
  await expect.poll(background).toBe('rgb(6, 9, 20)');
  await other.close();
  await chooseTheme(page, 'light');

  // Back to 시스템: follows it again (dark now).
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await chooseTheme(page, 'system');
  await expect.poll(background).toBe('rgb(6, 9, 20)');
});

test('tiles come in once: showing them again after a filter does not replay it', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, 3);
  // Folder tiles are left out of the search view, so clearing a search builds them anew.
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '폴더' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'inside', url: 'https://inside.example/' });
  });
  const page = await context.newPage();
  // The other tests run with reduced motion; this one needs the animation.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openGallery(page, extensionId);
  const cards = page.locator('.card');
  await expect(cards).toHaveCount(3);
  for (const tile of await page.locator('.card, .folder-card').all()) await expect(tile).toHaveClass(/tile--shown/);

  await page.locator('#search').fill('zzz');
  await expect(cards.first()).toBeHidden();
  await page.locator('#search').fill('');
  await expect(cards.first()).toBeVisible();
  await expect(page.locator('.folder-card')).toHaveCount(1);
  const running = await page.evaluate(() =>
    [...document.querySelectorAll('.card, .folder-card')].reduce((sum, tile) => sum + tile.getAnimations().length, 0),
  );
  expect(running).toBe(0);
});

test('a narrow window has no sideways scrolling', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, 3);
  const page = await context.newPage();
  // With motion, a tile under the pointer is lifted and grows a little.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const width of [360, 320]) {
    await page.setViewportSize({ width, height: 700 });
    await openGallery(page, extensionId);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    // Not even with a tile lifted under the pointer.
    await page.locator('.card').first().hover();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('tiles come in and lift at an unhurried pace', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, 3);
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openGallery(page, extensionId);
  const timing = await page.locator('.card').evaluateAll((cards) =>
    cards.map((card) => {
      const style = getComputedStyle(card);
      return [style.animationDuration, style.animationDelay, style.transitionDuration];
    }),
  );
  expect(timing.map(([duration]) => duration)).toEqual(['0.62s', '0.62s', '0.62s']);
  expect(timing.map(([, delay]) => delay)).toEqual(['0s', '0.036s', '0.072s']);
  expect(timing[0]![2]).toBe('0.26s');
});

test('without storage, a chosen theme lasts for the page, even when the system changes', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, 1);
  const page = await context.newPage();
  await page.addInitScript(() => {
    const fail = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    Object.defineProperty(window, 'localStorage', { get: fail });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await openGallery(page, extensionId);
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await chooseTheme(page, 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(200);
  expect(await background()).toBe('rgb(237, 241, 248)');
  await chooseTheme(page, 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.waitForTimeout(200);
  expect(await background()).toBe('rgb(6, 9, 20)');
  await expect(checkedTheme(page)).toHaveAttribute('data-choice', 'dark');
});

test('when the choice cannot be saved (storage full), it still lasts for the page', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, 1);
  const page = await context.newPage();
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await openGallery(page, extensionId);
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await chooseTheme(page, 'dark');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.waitForTimeout(200);
  expect(await background()).toBe('rgb(6, 9, 20)');
  await expect(checkedTheme(page)).toHaveAttribute('data-choice', 'dark');
});
