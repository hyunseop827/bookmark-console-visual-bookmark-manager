// Opening the gallery (076): storage that cannot be read, or a first drawing that fails, says why in
// place of a blank page, in the page's language, and 다시 열기 opens it again. This PC's photos that
// cannot be read are left out, and that is said once.
import type { Locator, Page } from '@playwright/test';
import { expect, installModule, test } from './fixtures';
import { solidPng } from './png';

function galleryUrl(extensionId: string): string {
  return `chrome-extension://${extensionId}/gallery/index.html`;
}

function card(page: Page, title: string): Locator {
  return page.locator('.card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });
}

/**
 * Makes a call the gallery opens with fail with `message` until the page's localStorage has
 * `test.mended`: sync storage's reads (`sync`: the stores' first), or the bookmarks' (`bookmarks`: the
 * first drawing's).
 */
async function breakOpening(page: Page, call: 'sync' | 'bookmarks', message: string): Promise<void> {
  await page.addInitScript(
    ({ call, message }) => {
      // Other pages (about:blank) have no chrome.storage.
      const api = (globalThis as { chrome?: typeof chrome }).chrome;
      if (!api?.storage || localStorage.getItem('test.mended') !== null) return;
      const fail = async () => {
        throw new Error(message);
      };
      if (call === 'sync') Object.assign(api.storage.sync, { get: fail });
      else Object.assign(api.bookmarks, { getTree: fail });
    },
    { call, message },
  );
}

test('sync storage that cannot be read: why, in place of a blank page, and 다시 열기 opens the gallery', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await breakOpening(page, 'sync', 'Sync storage is broken');
  await page.goto(galleryUrl(extensionId));

  const guide = page.getByRole('alertdialog', { name: '갤러리를 열지 못했습니다' });
  await expect(guide).toBeVisible();
  await expect(guide).toHaveAccessibleDescription('Sync storage is broken');
  const reopen = guide.getByRole('button', { name: '다시 열기' });
  await expect(reopen).toBeFocused();
  // The page behind is out of reach meanwhile; nothing was drawn.
  await expect(page.locator('.gallery-header')).toHaveAttribute('inert', '');
  await expect(page.locator('.home')).toHaveAttribute('inert', '');
  await expect(page.locator('body')).not.toHaveAttribute('data-ready', 'true');

  // Mended, 다시 열기 opens the page again: the gallery, drawn.
  await page.evaluate(() => localStorage.setItem('test.mended', '1'));
  await Promise.all([page.waitForEvent('load'), reopen.click()]);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(page.locator('.start-failure')).toHaveCount(0);
  await expect(page.locator('.gallery-header')).not.toHaveAttribute('inert', /.*/);
});

test('a first drawing that fails says so too, in English when the page is', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('gallery.language', 'en'));
  await breakOpening(page, 'bookmarks', 'Bookmarks are broken');
  await page.goto(galleryUrl(extensionId));

  const guide = page.getByRole('alertdialog', { name: 'Couldn’t open the gallery' });
  await expect(guide).toBeVisible();
  await expect(guide).toHaveAccessibleDescription('Bookmarks are broken');
  await expect(guide.getByRole('button', { name: 'Open again' })).toBeFocused();
  await expect(page.locator('body')).not.toHaveAttribute('data-ready', 'true');

  // The page's keys do nothing meanwhile (? would open the shortcuts over the guide); Enter on the
  // button still opens the page again.
  await page.keyboard.press('?');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await Promise.all([page.waitForEvent('load'), page.keyboard.press('Enter')]);
  await expect(guide).toBeVisible();
});

test('a first drawing overtaken by a load for a change: that load failing says so too', async ({ context, extensionId, serviceWorker }) => {
  const page = await context.newPage();
  // The first read of the bookmarks is slow (answered when the test says so: answerFirstTree) and the
  // later ones fail.
  await page.addInitScript(() => {
    const api = (globalThis as { chrome?: typeof chrome }).chrome;
    if (!api?.bookmarks) return;
    const getTree = api.bookmarks.getTree.bind(api.bookmarks);
    const flags = globalThis as unknown as { firstTreeAsked?: boolean; firstTreeDone?: boolean; answerFirstTree?: () => void };
    let asked = 0;
    Object.assign(api.bookmarks, {
      getTree: async () => {
        asked += 1;
        if (asked > 1) throw new Error('Bookmarks are broken');
        flags.firstTreeAsked = true;
        await new Promise<void>((resolve) => (flags.answerFirstTree = resolve));
        const tree = await getTree();
        flags.firstTreeDone = true;
        return tree;
      },
    });
  });
  await page.goto(galleryUrl(extensionId));
  await page.waitForFunction(() => (globalThis as { firstTreeAsked?: boolean }).firstTreeAsked === true);
  // A change meanwhile loads the bookmarks again; that load is the one that would draw them first.
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'B', url: 'https://b.example/' }));

  const guide = page.getByRole('alertdialog', { name: '갤러리를 열지 못했습니다' });
  await expect(guide).toBeVisible();
  await expect(guide).toHaveAccessibleDescription('Bookmarks are broken');
  // The load overtaken draws nothing when it ends.
  await page.evaluate(() => (globalThis as unknown as { answerFirstTree: () => void }).answerFirstTree());
  await page.waitForFunction(() => (globalThis as { firstTreeDone?: boolean }).firstTreeDone === true);
  await expect(page.locator('body')).not.toHaveAttribute('data-ready', 'true');
  await expect(guide).toBeVisible();
});

test('this PC’s photos that cannot be read are left out: the gallery opens without them, and says so once', async ({ context, extensionId, serviceWorker }) => {
  await installModule(serviceWorker, 'src/storage/url-key.ts', 'urlKeyModule');
  await installModule(serviceWorker, 'src/gallery/photo-store.ts', 'photoModule');
  // Bookmark A with a photo on this PC.
  await serviceWorker.evaluate(async (png) => {
    const g = globalThis as unknown as {
      urlKeyModule: typeof import('../../src/storage/url-key');
      photoModule: typeof import('../../src/gallery/photo-store');
    };
    await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    const bytes = Uint8Array.from(atob(png), (char) => char.charCodeAt(0));
    await g.photoModule.storePhoto(await g.urlKeyModule.urlKey('https://a.example/'), new Blob([bytes], { type: 'image/png' }));
  }, solidPng(32, 18).toString('base64'));
  const page = await context.newPage();
  await page.clock.install();
  await page.goto(galleryUrl(extensionId));
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  const photoOfA = card(page, 'A').locator('img.card-image[src^="blob:"]');
  await expect(photoOfA).toHaveCount(1);

  // Every read of all the photos fails, as a broken database's would.
  await page.addInitScript(() => {
    const getAll = IDBObjectStore.prototype.getAll;
    IDBObjectStore.prototype.getAll = function (this: IDBObjectStore, ...args: Parameters<IDBObjectStore['getAll']>) {
      const request = getAll.apply(this, args);
      this.transaction.abort();
      return request;
    };
  });
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(card(page, 'A')).toBeVisible();
  await expect(photoOfA).toHaveCount(0);
  const status = page.locator('#status');
  await expect(status).toHaveText('이 PC의 사진을 읽지 못해 사진 없이 열었습니다.');
  await expect(status).toHaveClass(/gallery-status--error/);

  // Once: gone after its time (6 s, passed on the page's clock), it does not come again when the
  // gallery is drawn again. Looked at once, as B shows: it would come in the same drawing, and go by
  // itself while a check waited for that (on GitHub, 15 s).
  await page.clock.runFor(6_100);
  await expect(status).toBeEmpty();
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'B', url: 'https://b.example/' }));
  await expect(card(page, 'B')).toBeVisible();
  expect(await status.textContent()).toBe('');
});
