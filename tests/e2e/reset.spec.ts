// 초기화 (066): the tags, the thumbnails and this PC's display settings put back one by one from the
// settings, then everything this extension keeps; the bookmarks stay.
import type { Page, Route, Worker } from '@playwright/test';
import { blockInternet, expect, fakePermissions, installModule, openPalette, test } from './fixtures';
import { solidPng } from './png';

/** A bookmark A with a tag and a chosen thumbnail, a folder with a color and a text, and a cache. */
async function seed(worker: Worker) {
  await installModule(worker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
  return worker.evaluate(async () => {
    const g = globalThis as unknown as {
      storeModule: typeof import('../../src/storage/metadata-store');
      urlKeyModule: typeof import('../../src/storage/url-key');
    };
    await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    await chrome.bookmarks.create({ parentId: '1', title: 'F' });
    const key = await g.urlKeyModule.urlKey('https://a.example/');
    const store = await g.storeModule.MetadataStore.open();
    store.setTags(key, ['메모']);
    await store.flush();
    await chrome.storage.sync.set({ [`th.${key}`]: { t: '글', c: 'teal' }, fc: { aaaaaaaa: 'red' }, fs: { aaaaaaaa: 'grid' }, 'fl.aaaaaaaa': { t: '폴' } });
    await chrome.storage.local.set({ cache: 1 });
    return key;
  });
}

const syncKeys = (worker: Worker) => worker.evaluate(async () => Object.keys(await chrome.storage.sync.get(null)).sort());

/** Opens 초기화 in the settings and presses `button` with the parts `parts` chosen; the page opens again. */
async function reset(page: Page, parts: string[], button: 'chosen' | 'all') {
  await openPalette(page);
  await page.locator('#reset-button').click();
  const dialog = page.locator('#reset-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#palette')).toBeHidden();
  await expect(dialog.locator('.reset-chosen')).toBeDisabled();
  // Enter ticks a box (it sends nothing); a click ticks the others.
  for (const [index, part] of parts.entries()) {
    const box = dialog.locator(`input[value="${part}"]`);
    if (index === 0) {
      await box.focus();
      await page.keyboard.press('Enter');
      await expect(box).toBeChecked();
      await expect(dialog).toBeVisible();
    } else {
      await box.check();
    }
  }
  if (button === 'chosen') {
    await Promise.all([page.waitForEvent('load'), dialog.locator('.reset-chosen').click()]);
  } else {
    await dialog.locator('.reset-all').click();
    await expect(page.locator('#confirm-message')).toContainText('모든 것을 지울까요');
    await Promise.all([page.waitForEvent('load'), page.locator('#confirm .confirm-delete').click()]);
  }
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(page.locator('#status')).toHaveText('초기화했습니다.');
}

test('초기화 puts back the tags, the thumbnails and the display settings one by one, then everything; the bookmarks stay', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const key = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await page.evaluate(() => {
    localStorage.setItem('gallery.view', 'list');
    localStorage.setItem('gallery.tagSort', 'name');
    localStorage.setItem('gallery.language', 'ko');
  });
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  const cardA = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  await expect(cardA.locator('.card-tag')).toHaveText(['#메모']);

  // Cancel changes nothing.
  await openPalette(page);
  await page.locator('#reset-button').click();
  await page.locator('#reset-dialog input[value="tags"]').check();
  await page.locator('#reset-dialog .confirm-cancel').click();
  await expect(cardA.locator('.card-tag')).toHaveText(['#메모']);

  // The tags only: the thumbnails and the view stay.
  await reset(page, ['tags'], 'chosen');
  await expect(cardA.locator('.card-tag')).toHaveCount(0);
  expect(await syncKeys(serviceWorker)).toEqual(expect.arrayContaining([`th.${key}`, 'fc', 'fs', 'fl.aaaaaaaa']));
  await expect(page.locator('#cards')).toHaveAttribute('data-view', 'list');
  await expect(page.locator('#tag-sort')).toHaveValue('name');

  // The thumbnails and the display settings (태그's order too, 078): the language stays.
  await reset(page, ['thumbnails', 'settings'], 'chosen');
  expect((await syncKeys(serviceWorker)).filter((item) => /^(th\.|fl\.|fc$|fs$)/.test(item))).toEqual([]);
  await expect(page.locator('#cards')).toHaveAttribute('data-view', 'medium');
  await expect(page.locator('#tag-sort')).toHaveValue('count');
  expect(await page.evaluate(() => localStorage.getItem('gallery.tagSort'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('gallery.language'))).toBe('ko');

  // Everything: storage.sync and storage.local emptied, the language gone; the bookmarks stay.
  await serviceWorker.evaluate(() => chrome.storage.sync.set({ other: 1 }));
  await reset(page, [], 'all');
  expect(await syncKeys(serviceWorker)).toEqual([]);
  expect(await serviceWorker.evaluate(async () => Object.keys(await chrome.storage.local.get(null)))).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('gallery.language'))).toBeNull();
  await expect(page.locator('#cards .card-title')).toContainText(['A']);
});

test('모두 초기화 leaves no preview in the cache, not even one come in just before storage is cleared (076)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const image = 'https://img.example/a.png';
  await blockInternet(context);
  /** The requests for the page, answered when the test says. */
  const held: Route[] = [];
  await context.route('https://site.example/**', (route) => void held.push(route));
  await context.route('https://img.example/**', (route) => route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) }));
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://site.example/a' }));
  const page = await context.newPage();
  await fakePermissions(page);
  // The reset waits at its clearing of storage.sync until the test lets it go on (resumeClearing).
  await page.addInitScript(() => {
    const sync = (globalThis as { chrome?: typeof chrome }).chrome?.storage?.sync;
    if (!sync) return;
    const clear = sync.clear.bind(sync);
    const flags = globalThis as unknown as { resumeClearing?: () => void };
    Object.assign(sync, {
      clear: () =>
        new Promise<void>((resolve, reject) => {
          flags.resumeClearing = () => void clear().then(resolve, reject);
        }),
    });
  });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await page.evaluate(() => localStorage.setItem('test.granted', '1'));
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect.poll(() => held.length).toBe(1);

  await openPalette(page);
  await page.locator('#reset-button').click();
  await page.locator('#reset-dialog .reset-all').click();
  await page.locator('#confirm .confirm-delete').click();
  await page.waitForFunction(() => (globalThis as unknown as { resumeClearing?: () => void }).resumeClearing !== undefined);
  // The page's answer comes in now, just before storage.local is cleared: shown, not written yet.
  await held[0]!.fulfill({
    contentType: 'text/html; charset=utf-8',
    headers: { 'access-control-allow-origin': '*' },
    body: `<html><head><meta property="og:image" content="${image}"></head><body></body></html>`,
  });
  const cardA = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  await expect(cardA.locator('img.card-image')).toHaveAttribute('src', image);
  await Promise.all([page.waitForEvent('load'), page.evaluate(() => (globalThis as unknown as { resumeClearing: () => void }).resumeClearing())]);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(page.locator('#status')).toHaveText('초기화했습니다.');
  await page.waitForTimeout(300);
  expect(await serviceWorker.evaluate(async () => Object.keys(await chrome.storage.local.get(null)))).toEqual([]);
});
