import type { BrowserContext, Locator, Page, Worker } from '@playwright/test';
import { expect, installModule, test } from './fixtures';
import { solidPng } from './png';

const IMAGE = 'https://img.example/a.png';

/** Serves the bookmarked pages (allowing the extension page by CORS, in place of the real permission) and records requests. */
async function serveSites(context: BrowserContext): Promise<string[]> {
  const asked: string[] = [];
  const html = (body: string) => ({
    contentType: 'text/html; charset=utf-8',
    headers: { 'access-control-allow-origin': '*' },
    body: `<html><head>${body}</head><body></body></html>`,
  });
  await context.route('https://site.example/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    asked.push(path);
    if (path === '/a') return route.fulfill(html(`<meta property="og:image" content="${IMAGE}">`));
    if (path === '/broken') return route.fulfill(html('<meta property="og:image" content="https://img.example/broken.png">'));
    return route.fulfill(html('<title>no image</title>'));
  });
  await context.route('https://img.example/**', (route) =>
    route.request().url() === IMAGE ? route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) }) : route.fulfill({ status: 404, body: '' }),
  );
  await context.route('https://i.ytimg.com/**', (route) => route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) }));
  return asked;
}

/**
 * Stands in for chrome.permissions in the gallery page: Chrome's permission prompt cannot be
 * pressed from Playwright. The grant is kept in localStorage across reloads; `answer` is what the
 * prompt answers.
 */
async function fakePermissions(page: Page) {
  await page.addInitScript(() => {
    const state = { requested: [] as unknown[], answer: true };
    (window as unknown as { permissionState: typeof state }).permissionState = state;
    const granted = () => localStorage.getItem('test.granted') === '1';
    Object.assign(chrome.permissions, {
      contains: async () => granted(),
      request: async (request: unknown) => {
        state.requested.push(request);
        if (state.answer) localStorage.setItem('test.granted', '1');
        return state.answer;
      },
      remove: async () => {
        localStorage.removeItem('test.granted');
        return true;
      },
    });
  });
}

async function seed(worker: Worker) {
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
  await worker.evaluate(async () => {
    for (const [title, url] of [
      ['A', 'https://site.example/a'],
      ['A2', 'https://site.example/a#again'],
      ['B', 'https://site.example/b'],
      ['Broken', 'https://site.example/broken'],
      ['Chosen', 'https://site.example/chosen'],
      ['Y', 'https://www.youtube.com/watch?v=aaaaaaaaaaa'],
      ['Settings', 'chrome://settings/'],
    ]) {
      await chrome.bookmarks.create({ parentId: '1', title, url });
    }
    // Chosen has a thumbnail address of its own (020), so no preview is fetched for it.
    const key = await (globalThis as unknown as { urlKeyModule: { urlKey(url: string): Promise<string> } }).urlKeyModule.urlKey(
      'https://site.example/chosen',
    );
    await chrome.storage.sync.set({ [`th.${key}`]: 'https://img.example/a.png' });
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

function card(page: Page, title: string): Locator {
  return page.locator('.card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });
}

test('without access to websites, the button offers to turn previews on and no page is fetched', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const asked = await serveSites(context);
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const button = page.locator('#web-previews');
  await expect(button).toBeVisible();
  await expect(button).toHaveText('웹 미리보기 켜기');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(button).toHaveAttribute('title', '북마크한 사이트에서 대표 이미지를 직접 가져옵니다. 모든 사이트 접근 권한을 요청합니다.');
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  await expect(card(page, 'A').locator('img')).toHaveCount(0);
});

test('turning previews on asks for websites, then shows each page image; turning them off hides them', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const asked = await serveSites(context);
  await seed(serviceWorker);
  const page = await context.newPage();
  await fakePermissions(page);
  await openGallery(page, extensionId);
  const button = page.locator('#web-previews');
  const requested = () => page.evaluate(() => (window as unknown as { permissionState: { requested: unknown[] } }).permissionState.requested);

  // Refused: stays off, says so.
  await page.evaluate(() => ((window as unknown as { permissionState: { answer: boolean } }).permissionState.answer = false));
  await button.click();
  await expect(page.locator('#status')).toHaveText('웹 미리보기 권한을 받지 못했습니다.');
  await expect(button).toHaveText('웹 미리보기 켜기');
  expect(await requested()).toEqual([{ origins: ['http://*/*', 'https://*/*'] }]);
  expect(asked).toEqual([]);

  // Granted: on, and every web page without a thumbnail of its own is fetched once.
  await page.evaluate(() => ((window as unknown as { permissionState: { answer: boolean } }).permissionState.answer = true));
  await button.click();
  await expect(button).toHaveText('웹 미리보기 끄기');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  for (const title of ['A', 'A2']) {
    await expect(card(page, title).locator('img.card-image')).toHaveAttribute('src', IMAGE);
    await expect(card(page, title).locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  }
  await expect.poll(() => [...asked].sort()).toEqual(['/a', '/b', '/broken']);
  await expect(card(page, 'B').locator('img')).toHaveCount(0);
  // An image that does not load leaves the fallback art.
  await expect(card(page, 'Broken').locator('img')).toHaveCount(0);
  // The chosen address and the YouTube video keep their own thumbnails.
  await expect(card(page, 'Chosen').locator('img.card-image')).toHaveAttribute('src', IMAGE);
  await expect(card(page, 'Y').locator('img.card-image')).toHaveAttribute('src', /i\.ytimg\.com/);

  // Cached: shown on the next visit without fetching again.
  asked.length = 0;
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(button).toHaveText('웹 미리보기 끄기');
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', IMAGE);
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  const cached = await serviceWorker.evaluate(async () =>
    Object.values(Object.fromEntries(Object.entries(await chrome.storage.local.get(null)).filter(([key]) => key.startsWith('og:')))),
  );
  expect(cached).toHaveLength(3);

  // Off: the permission is given back and previews leave the cards (the cache stays).
  await button.click();
  await expect(button).toHaveText('웹 미리보기 켜기');
  await expect(card(page, 'A').locator('img')).toHaveCount(0);
  await expect(card(page, 'Chosen').locator('img.card-image')).toHaveAttribute('src', IMAGE);
  expect(await page.evaluate(() => localStorage.getItem('test.granted'))).toBeNull();
});

test('while the browser is offline, no page is fetched', async ({ context, extensionId, serviceWorker }) => {
  const asked = await serveSites(context);
  await seed(serviceWorker);
  const page = await context.newPage();
  await fakePermissions(page);
  await page.addInitScript(() => localStorage.setItem('test.granted', '1'));
  await context.setOffline(true);
  await openGallery(page, extensionId);
  await expect(page.locator('#web-previews')).toHaveText('웹 미리보기 끄기');
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  await context.setOffline(false);
});

test('a permission call that fails, or access Chrome keeps, is said and changes nothing', async ({ context, extensionId, serviceWorker }) => {
  await serveSites(context);
  await seed(serviceWorker);
  const page = await context.newPage();
  await fakePermissions(page);
  await page.addInitScript(() => {
    Object.assign(chrome.permissions, {
      request: async () => Promise.reject(new Error('Prompt failed')),
      remove: async () => false,
    });
  });
  await openGallery(page, extensionId);
  const button = page.locator('#web-previews');

  await button.click();
  await expect(page.locator('#status')).toHaveText('웹 미리보기를 바꾸지 못했습니다: Prompt failed');
  await expect(button).toHaveText('웹 미리보기 켜기');

  await page.evaluate(() => localStorage.setItem('test.granted', '1'));
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(button).toHaveText('웹 미리보기 끄기');
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', IMAGE);
  await button.click();
  await expect(page.locator('#status')).toHaveText('웹 미리보기 권한을 돌려주지 못했습니다.');
  await expect(button).toHaveText('웹 미리보기 끄기');
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', IMAGE);
});
