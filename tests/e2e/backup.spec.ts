// 백업 (073): what this extension keeps, saved to a file from the settings, all of it or the parts chosen,
// and imported back from it, all of it or the parts chosen; the bookmarks themselves are not in it. A
// file that is not a backup, or one of a newer version, is refused.
import { readFile, writeFile } from 'node:fs/promises';
import type { Download, Page, TestInfo, Worker } from '@playwright/test';
import { expect, installModule, openPalette, test } from './fixtures';
import { solidPng } from './png';

/**
 * Bookmark A with a tag, a look typed for its thumbnail and a photo; folder F with a color, a shape, a
 * text and a photo of its own. Returns A's URL key, F's id and F's folder key.
 */
async function seed(worker: Worker) {
  await installModule(worker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
  await installModule(worker, 'src/gallery/folder-colors.ts', 'folderColorsModule');
  await installModule(worker, 'src/gallery/photo-store.ts', 'photoModule');
  return worker.evaluate(async (png) => {
    const g = globalThis as unknown as {
      storeModule: typeof import('../../src/storage/metadata-store');
      urlKeyModule: typeof import('../../src/storage/url-key');
      folderColorsModule: typeof import('../../src/gallery/folder-colors');
      photoModule: typeof import('../../src/gallery/photo-store');
    };
    await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    const folder = await chrome.bookmarks.create({ parentId: '1', title: 'F' });
    const nodes = new Map<string, chrome.bookmarks.BookmarkTreeNode>();
    const walk = (node: chrome.bookmarks.BookmarkTreeNode) => {
      nodes.set(node.id, node);
      node.children?.forEach(walk);
    };
    (await chrome.bookmarks.getTree()).forEach(walk);
    const folderKey = g.folderColorsModule.folderKey(nodes, folder.id)!;
    const key = await g.urlKeyModule.urlKey('https://a.example/');
    const store = await g.storeModule.MetadataStore.open();
    store.setTags(key, ['메모']);
    await store.flush();
    await chrome.storage.sync.set({
      [`th.${key}`]: { t: '글', c: 'teal' },
      fc: { [folderKey]: 'red' },
      fs: { [folderKey]: 'grid' },
      [`fl.${folderKey}`]: { t: '폴' },
    });
    const bytes = Uint8Array.from(atob(png), (char) => char.charCodeAt(0));
    await g.photoModule.storePhoto(key, new Blob([bytes], { type: 'image/png' }));
    await g.photoModule.storePhoto(`f:${folder.id}`, new Blob([bytes], { type: 'image/png' }));
    return { key, folderId: folder.id, folderKey };
  }, solidPng(32, 18).toString('base64'));
}

/** The gallery, open and drawn. */
async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** Opens 백업 from the settings. */
async function openBackup(page: Page) {
  await openPalette(page);
  await page.locator('#backup-button').click();
  await expect(page.locator('#backup-dialog')).toBeVisible();
}

/** Exports the parts chosen in 백업 (`parts`: the boxes left ticked); the file's contents. */
async function exportParts(page: Page, parts?: string[]): Promise<{ download: Download; file: Record<string, unknown> }> {
  await openBackup(page);
  const dialog = page.locator('#backup-dialog');
  if (parts) {
    for (const box of await dialog.locator('input[name="part"]').all()) {
      if (!parts.includes((await box.getAttribute('value'))!)) await box.uncheck();
    }
  }
  const [download] = await Promise.all([page.waitForEvent('download'), dialog.locator('.backup-export').click()]);
  const file = JSON.parse(await readFile((await download.path())!, 'utf8')) as Record<string, unknown>;
  await expect(page.locator('#status')).toHaveText('백업 파일을 내보냈습니다.');
  return { download, file };
}

/** Chooses `path` in 백업's 파일에서 가져오기. */
async function chooseFile(page: Page, path: string) {
  await openBackup(page);
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#backup-dialog .backup-import').click()]);
  await chooser.setFiles(path);
}

/** Imports `path` with the parts `parts` chosen (all the file has when not given); the page opens again. */
async function importFile(page: Page, path: string, parts?: string[]) {
  await chooseFile(page, path);
  const dialog = page.locator('#import-dialog');
  await expect(dialog).toBeVisible();
  if (parts) {
    for (const box of await dialog.locator('input[name="part"]').all()) {
      if (!(await box.isVisible())) continue;
      if (parts.includes((await box.getAttribute('value'))!)) await box.check();
      else await box.uncheck();
    }
  }
  await Promise.all([page.waitForEvent('load'), dialog.locator('.import-go').click()]);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** Writes `contents` to a file of the test's own. */
async function saveFile(testInfo: TestInfo, name: string, contents: string): Promise<string> {
  const path = testInfo.outputPath(name);
  await writeFile(path, contents);
  return path;
}

const syncItems = (worker: Worker) => worker.evaluate(() => chrome.storage.sync.get(null));
const photoKeys = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const request = indexedDB.open('bookmark-gallery', 1);
        request.onsuccess = () => {
          const keys = request.result.transaction('photos', 'readonly').objectStore('photos').getAllKeys();
          keys.onsuccess = () => resolve((keys.result as string[]).sort());
          keys.onerror = () => reject(keys.error);
        };
        request.onerror = () => reject(request.error);
      }),
  );

test('백업 exports the parts chosen to a file and imports them back, all or the parts chosen', async ({ context, extensionId, serviceWorker }, testInfo) => {
  const { key, folderId, folderKey } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.evaluate((id) => {
    localStorage.setItem('gallery.view', 'list');
    localStorage.setItem('gallery.theme', 'light');
    localStorage.setItem('gallery.folderViews', JSON.stringify({ [id]: 'small' }));
    localStorage.setItem('gallery.folderWindow', JSON.stringify({ x: 10, y: 10, width: 400, height: 300, maximized: false }));
  }, folderId);
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();

  // 백업: the settings panel gives way to it; every part chosen, with how much it holds.
  await openBackup(page);
  const dialog = page.locator('#backup-dialog');
  await expect(page.locator('#palette')).toBeHidden();
  const boxes = dialog.locator('input[name="part"]');
  await expect(boxes).toHaveCount(5);
  for (const box of await boxes.all()) await expect(box).toBeChecked();
  await expect(dialog.locator('[data-count="tags"]')).toHaveText('북마크 1개의 태그. 모든 PC에 동기화됩니다.');
  await expect(dialog.locator('[data-count="thumbnails"]')).toContainText('1개');
  await expect(dialog.locator('[data-count="folders"]')).toContainText('1개');
  await expect(dialog.locator('[data-count="photos"]')).toContainText('2장');
  await expect(dialog.locator('[data-count="settings"]')).toContainText('3개');
  // Nothing chosen: 내보내기 is off. Enter ticks a box (it sends nothing).
  for (const box of await boxes.all()) await box.uncheck();
  await expect(dialog.locator('.backup-export')).toBeDisabled();
  await boxes.first().focus();
  await page.keyboard.press('Enter');
  await expect(boxes.first()).toBeChecked();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.backup-export')).toBeEnabled();
  await dialog.locator('.confirm-cancel').click();
  await expect(dialog).toBeHidden();

  // Everything: one file, named for the day and time, holding each part (the window's place is not in it).
  const { download, file } = await exportParts(page);
  expect(download.suggestedFilename()).toMatch(/^bookmark-console-backup-\d{8}-\d{4}\.json$/);
  expect(file).toMatchObject({ app: 'bookmark-gallery', kind: 'backup', version: 1 });
  expect(file.tags).toEqual({ [key]: ['메모'] });
  expect(file.thumbnails).toEqual({ [key]: { text: '글', color: 'teal' } });
  expect(file.folders).toEqual({ [folderKey]: { color: 'red', shape: 'grid', text: '폴' } });
  const photos = file.photos as { bookmarks: Record<string, string>; folders: Record<string, string> };
  expect(Object.keys(photos.bookmarks)).toEqual([key]);
  expect(Object.keys(photos.folders)).toEqual([folderKey]);
  expect(photos.bookmarks[key]).toMatch(/^data:image\/png;base64,/);
  expect(file.settings).toEqual({ theme: 'light', view: 'list', folderViews: { [folderKey]: 'small' } });
  const full = await saveFile(testInfo, 'full.json', JSON.stringify(file));

  // The tags only.
  const { file: tagsOnly } = await exportParts(page, ['tags']);
  expect(Object.keys(tagsOnly).sort()).toEqual(['app', 'exportedAt', 'extensionVersion', 'kind', 'tags', 'version']);

  // Everything is reset (모두 초기화), then imported back from the file.
  await openPalette(page);
  await page.locator('#reset-button').click();
  await page.locator('#reset-dialog .reset-all').click();
  await Promise.all([page.waitForEvent('load'), page.locator('#confirm .confirm-delete').click()]);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  expect(Object.keys(await syncItems(serviceWorker))).toEqual([]);
  expect(await photoKeys(page)).toEqual([]);

  await chooseFile(page, full);
  const importDialog = page.locator('#import-dialog');
  await expect(importDialog).toBeVisible();
  await expect(importDialog.locator('input[name="part"]:visible')).toHaveCount(5);
  await expect(importDialog.locator('[data-count="photos"]')).toContainText('2장');
  await Promise.all([page.waitForEvent('load'), importDialog.locator('.import-go').click()]);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(page.locator('#status')).toHaveText('가져왔습니다.');
  const cardA = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  await expect(cardA.locator('.card-tag')).toHaveText(['#메모']);
  expect(await syncItems(serviceWorker)).toMatchObject({
    [`th.${key}`]: { t: '글', c: 'teal' },
    fc: { [folderKey]: 'red' },
    fs: { [folderKey]: 'grid' },
    [`fl.${folderKey}`]: { t: '폴' },
  });
  expect(await photoKeys(page)).toEqual([`f:${folderId}`, key].sort());
  await expect(page.locator('#cards')).toHaveAttribute('data-view', 'list');
  expect(await page.evaluate(() => [localStorage.getItem('gallery.theme'), localStorage.getItem('gallery.folderViews'), localStorage.getItem('gallery.folderWindow')])).toEqual([
    'light',
    JSON.stringify({ [folderId]: 'small' }),
    null,
  ]);

  // The parts chosen only: the thumbnails come back; the tags changed since stay as they are now.
  await serviceWorker.evaluate(async (urlKey) => {
    const g = globalThis as unknown as { storeModule: typeof import('../../src/storage/metadata-store') };
    const store = await g.storeModule.MetadataStore.open();
    store.setTags(urlKey, ['새것']);
    await store.flush();
    await chrome.storage.sync.remove(`th.${urlKey}`);
  }, key);
  await page.reload();
  await expect(cardA.locator('.card-tag')).toHaveText(['#새것']);
  await importFile(page, full, ['thumbnails']);
  await expect(cardA.locator('.card-tag')).toHaveText(['#새것']);
  expect((await syncItems(serviceWorker))[`th.${key}`]).toEqual({ t: '글', c: 'teal' });
});

test('가져오기 skips what finds no folder or cannot be read, and refuses what is not a backup', async ({ context, extensionId, serviceWorker }, testInfo) => {
  const { key } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const png = `data:image/png;base64,${solidPng(16, 9).toString('base64')}`;

  // A folder key no folder here has, a tag list under a key that is not one, a photo that is no picture.
  const odd = await saveFile(
    testInfo,
    'odd.json',
    JSON.stringify({
      app: 'bookmark-gallery',
      kind: 'backup',
      version: 1,
      tags: { [key]: ['다시'], nokey: ['x'] },
      photos: { bookmarks: { [key]: 'data:image/png;base64,AAEC' }, folders: { '00000000': png } },
    }),
  );
  await importFile(page, odd);
  await expect(page.locator('#status')).toHaveText('가져왔습니다. 맞는 폴더가 없거나 읽을 수 없는 3개는 건너뛰었습니다.');
  const cardA = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  await expect(cardA.locator('.card-tag')).toHaveText(['#다시']);

  // Not a backup, and a backup of a newer version: nothing opens, the page says why.
  await chooseFile(page, await saveFile(testInfo, 'note.json', 'not json'));
  await expect(page.locator('#status')).toHaveText('이 확장의 백업 파일이 아닙니다.');
  await expect(page.locator('#backup-dialog')).toBeHidden();
  await expect(page.locator('#import-dialog')).toBeHidden();
  await chooseFile(page, await saveFile(testInfo, 'newer.json', JSON.stringify({ app: 'bookmark-gallery', kind: 'backup', version: 2 })));
  await expect(page.locator('#status')).toContainText('더 새 버전에서 만든 백업');
  await expect(page.locator('#import-dialog')).toBeHidden();
});

test('tags storage.sync refused stop an export of the tags and any import, which would lose them (080)', async ({ context, extensionId, serviceWorker }, testInfo) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const { download } = await exportParts(page, ['settings']);
  const path = await download.path();
  const file = await saveFile(testInfo, 'settings.json', await readFile(path!, 'utf8'));

  // storage.sync takes no more writes (as past its limit for a minute), and a tag is added.
  await page.evaluate(() => {
    const { sync } = chrome.storage;
    const set = sync.set.bind(sync) as typeof sync.set;
    (globalThis as unknown as { allowWrites: () => void }).allowWrites = () => (sync.set = set);
    sync.set = (() => Promise.reject(new Error('너무 많이 저장함'))) as typeof sync.set;
  });
  const card = page.locator('#cards .card').first();
  await card.hover();
  await card.locator('.card-tags-edit').click();
  const input = card.locator('.card-tags-form-input');
  await input.fill('새것');
  await input.press('Enter');
  await input.press('Enter');
  await expect(input).toHaveCount(0);

  // The tags: no file. The rest of what this extension keeps still goes.
  await openBackup(page);
  await page.locator('#backup-dialog .backup-export').click();
  await expect(page.locator('#status')).toContainText('백업 파일을 만들지 못했습니다: 아직 저장하지 못한 태그 편집이 있습니다.');
  await exportParts(page, ['settings']);
  // An import of the settings alone would open the page again without the tag: it waits, the page stays.
  await page.evaluate(() => ((globalThis as unknown as { stillHere: boolean }).stillHere = true));
  await chooseFile(page, file);
  await page.locator('#import-dialog .import-go').click();
  await expect(page.locator('#status')).toContainText('가져오지 못했습니다: 아직 저장하지 못한 태그 편집이 있습니다.');
  expect(await page.evaluate(() => (globalThis as unknown as { stillHere?: boolean }).stillHere)).toBe(true);

  // Writes taken again: both go, the tag with them.
  await page.evaluate(() => (globalThis as unknown as { allowWrites: () => void }).allowWrites());
  const { file: tags } = await exportParts(page, ['tags']);
  expect(JSON.stringify(tags)).toContain('새것');
  await importFile(page, file);
  await expect(page.locator('#cards .card').first()).toContainText('#새것');
});
