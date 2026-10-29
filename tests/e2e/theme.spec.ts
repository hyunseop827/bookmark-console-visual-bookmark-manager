import type { Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

async function seed(worker: Worker, count: number) {
  await worker.evaluate(async (n) => {
    for (let i = 0; i < n; i += 1) await chrome.bookmarks.create({ parentId: '1', title: `T${i}`, url: `https://t${i}.example/` });
  }, count);
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

test('follows the system theme: light and dark colors, no setting of its own', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, 1);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await page.emulateMedia({ colorScheme: 'light' });
  expect(await background()).toBe('rgb(237, 241, 248)');
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await background()).toBe('rgb(6, 9, 20)');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('light dark');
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
