// Capturing a page as its bookmark's thumbnail (037). The right-click menu and the shortcut cannot be
// pressed from Playwright, and Chrome's capture needs the activeTab grant they give, so the tests
// call the capture with a stand-in for Chrome's screenshot (a PNG made here).
import type { Page, Worker } from '@playwright/test';
import { expect, installModule, test } from './fixtures';
import { solidPng } from './png';

type CaptureGlobals = { captureModule: typeof import('../../src/background/capture') };

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const card = (page: Page, title: string) =>
  page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });

/** Runs the capture in the service worker for `url`, as if shown in tab `tabId`; `image` is what Chrome would capture (or a failure). */
function capture(worker: Worker, tabId: number, url: string, image: string | Error) {
  return worker.evaluate(
    async ({ tabId, url, image }) => {
      const g = globalThis as unknown as CaptureGlobals;
      return g.captureModule.captureThumbnail({ id: tabId, windowId: 1, url }, async () => {
        if (image.startsWith('error:')) throw new Error(image.slice(6));
        return image;
      });
    },
    { tabId, url, image: image instanceof Error ? `error:${image.message}` : image },
  );
}

const badge = (worker: Worker, tabId: number) =>
  worker.evaluate(async (tabId) => [await chrome.action.getBadgeText({ tabId }), await chrome.action.getTitle({ tabId })], tabId);

function photoKeys(page: Page) {
  return page.evaluate(
    () =>
      new Promise<IDBValidKey[]>((resolve, reject) => {
        const request = indexedDB.open('bookmark-gallery');
        request.onsuccess = () => {
          const keys = request.result.transaction('photos').objectStore('photos').getAllKeys();
          keys.onsuccess = () => resolve(keys.result);
          keys.onerror = () => reject(keys.error);
        };
        request.onerror = () => reject(request.error);
      }),
  );
}

const PNG = `data:image/png;base64,${solidPng(1600, 1000).toString('base64')}`;

test('the page menu item is registered for web pages', async ({ serviceWorker }) => {
  const exists = await serviceWorker.evaluate(
    () =>
      new Promise<boolean>((resolve) =>
        chrome.contextMenus.update('capture-thumbnail', {}, () => resolve(chrome.runtime.lastError === undefined)),
      ),
  );
  expect(exists).toBe(true);
});

test('a captured bookmarked page becomes its thumbnail on this PC, shown at once in an open gallery', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/page' });
    await chrome.bookmarks.create({ parentId: '1', title: 'B', url: 'https://b.example/' });
  });
  await installModule(serviceWorker, 'src/background/capture.ts', 'captureModule');
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tabId = await page.evaluate(async () => (await chrome.tabs.getCurrent())!.id!);
  await expect(card(page, 'A').locator('img.card-image')).toHaveCount(0);

  // The tab's address may differ from the bookmark's in ways that do not change the page.
  const result = await capture(serviceWorker, tabId, 'https://www.a.example/page?utm_source=x#top', PNG);
  expect(result.ok).toBe(true);
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  await expect(card(page, 'B').locator('img.card-image')).toHaveCount(0);
  // Shrunk like an uploaded photo: 1600 × 1000 fits 1280 × 720 as 1152 × 720.
  const size = await card(page, 'A')
    .locator('img.card-image')
    .evaluate(async (img: HTMLImageElement) => {
      const bitmap = await createImageBitmap(await (await fetch(img.src)).blob());
      return [bitmap.width, bitmap.height];
    });
  expect(size).toEqual([1152, 720]);
  expect(await photoKeys(page)).toHaveLength(1);
  expect(await badge(serviceWorker, tabId)).toEqual(['✓', '북마크 썸네일로 저장했습니다.']);

  // Kept after a reload, like an uploaded photo (and removed by the editor's 자동으로, as one).
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', /^blob:/);
});

test('a page that is not bookmarked, not a web page, or not captured is left alone and says why', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' }));
  await installModule(serviceWorker, 'src/background/capture.ts', 'captureModule');
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tabId = await page.evaluate(async () => (await chrome.tabs.getCurrent())!.id!);

  expect(await capture(serviceWorker, tabId, 'https://other.example/', PNG)).toEqual({
    ok: false,
    reason: '북마크한 페이지가 아닙니다. 먼저 북마크해 주세요.',
  });
  expect(await badge(serviceWorker, tabId)).toEqual(['!', '북마크한 페이지가 아닙니다. 먼저 북마크해 주세요.']);
  expect(await capture(serviceWorker, tabId, 'chrome://settings/', PNG)).toEqual({ ok: false, reason: '웹 페이지만 썸네일로 쓸 수 있습니다.' });
  const failed = await capture(serviceWorker, tabId, 'https://a.example/', new Error('blocked'));
  expect(failed).toEqual({ ok: false, reason: '썸네일을 만들지 못했습니다: blocked' });
  // Not an image at all.
  const broken = await capture(serviceWorker, tabId, 'https://a.example/', 'data:text/plain,hello');
  expect(broken.ok).toBe(false);
  expect(await photoKeys(page)).toEqual([]);
  await expect(page.locator('#cards .card img.card-image')).toHaveCount(0);
});

test('a second capture within the badge time shows its own result for the full time', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' }));
  await installModule(serviceWorker, 'src/background/capture.ts', 'captureModule');
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tabId = await page.evaluate(async () => (await chrome.tabs.getCurrent())!.id!);
  expect((await capture(serviceWorker, tabId, 'https://a.example/', PNG)).ok).toBe(true);
  await page.waitForTimeout(3000);
  expect((await capture(serviceWorker, tabId, 'https://other.example/', PNG)).ok).toBe(false);
  // Past the first result's 4 seconds, the second still shows.
  await page.waitForTimeout(1500);
  expect(await badge(serviceWorker, tabId)).toEqual(['!', '북마크한 페이지가 아닙니다. 먼저 북마크해 주세요.']);
  await page.waitForTimeout(3000);
  expect(await badge(serviceWorker, tabId)).toEqual(['', '북마크 갤러리 열기']);
});
