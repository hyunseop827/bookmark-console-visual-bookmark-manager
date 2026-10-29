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
  const page = await context.newPage();
  // The other tests run with reduced motion; this one needs the animation.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openGallery(page, extensionId);
  const cards = page.locator('.card');
  await expect(cards).toHaveCount(3);
  for (const card of await cards.all()) await expect(card).toHaveClass(/tile--shown/);

  await page.locator('#search').fill('zzz');
  await expect(cards.first()).toBeHidden();
  await page.locator('#search').fill('');
  await expect(cards.first()).toBeVisible();
  const running = await page.evaluate(() =>
    [...document.querySelectorAll('.card')].reduce((sum, card) => sum + card.getAnimations().length, 0),
  );
  expect(running).toBe(0);
});

test('a narrow window has no sideways scrolling', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, 3);
  const page = await context.newPage();
  await page.setViewportSize({ width: 360, height: 700 });
  await openGallery(page, extensionId);
  await page.locator('#search').fill('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
