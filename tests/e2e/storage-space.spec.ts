// 저장 공간 (080): how full Chrome's sync storage is, by kind, and 정리, which takes away what is left of
// bookmarks and folders gone, asking first; the warning above the tiles when it is nearly full.
import type { Page, Worker } from '@playwright/test';
import { expect, installModule, openPalette, test } from './fixtures';
import { solidPng } from './png';

/**
 * Bookmark A and folder F with a tag, a thumbnail, a photo and looks, and as much of bookmark GONE and
 * folder GONE, which this Chrome does not have. The URL keys and folder keys.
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
    const f = g.folderColorsModule.folderKey(nodes, folder.id)!;
    const a = await g.urlKeyModule.urlKey('https://a.example/');
    const gone = await g.urlKeyModule.urlKey('https://gone.example/');
    const store = await g.storeModule.MetadataStore.open();
    store.setTags(a, ['메모']);
    store.setTags(gone, ['메모', '옛것']);
    await store.flush();
    await chrome.storage.sync.set({
      [`th.${a}`]: { t: '글', c: 'teal' },
      [`th.${gone}`]: 'https://img.example/gone.png',
      fc: { [f]: 'red', '00000000': 'blue' },
      fs: { '00000000': 'grid' },
      [`fl.${f}`]: { t: '폴' },
      'fl.00000000': { t: '옛' },
    });
    const photo = new Blob([Uint8Array.from(atob(png), (char) => char.charCodeAt(0))], { type: 'image/png' });
    for (const key of [a, gone]) await g.photoModule.storePhoto(key, photo);
    return { a, gone, f };
  }, solidPng(32, 18).toString('base64'));
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const dialogOf = (page: Page) => page.locator('#storage-dialog');

/** Opens 저장 공간 from the settings. */
async function openStorage(page: Page) {
  await openPalette(page);
  await page.locator('#storage-button').click();
  await expect(dialogOf(page)).toBeVisible();
}

const syncItems = (worker: Worker) => worker.evaluate(() => chrome.storage.sync.get(null));

test('저장 공간 shows how full it is by kind; 정리 asks, and takes away only what no bookmark or folder has', async ({ context, extensionId, serviceWorker }) => {
  const { a, gone, f } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await openStorage(page);
  await expect(page.locator('#palette')).toBeHidden();
  const dialog = dialogOf(page);
  const items = Object.keys(await syncItems(serviceWorker)).length;
  const bytes = await serviceWorker.evaluate(() => chrome.storage.sync.getBytesInUse(null));
  await expect(dialog.locator('#space-bytes .space-amount')).toHaveText(`${Math.round((bytes / 1024) * 10) / 10} / 100KB`);
  await expect(dialog.locator('#space-items .space-amount')).toHaveText(`${items} / 512개`);
  await expect(dialog.locator('[data-kind="thumbnails"]')).toHaveText(/^0\.1KB · 항목 2개$/);
  await expect(dialog.locator('[data-kind="folders"]')).toHaveText(/KB · 항목 4개$/);
  await expect(dialog.locator('[data-kind="photos"]')).toContainText('2장');
  await expect(dialog.locator('#space-left')).toHaveText('이 PC의 크롬에 없는 북마크·폴더에 남은 것: 북마크 1개의 태그 · 썸네일 1개 · 사진 1장 · 폴더 1개의 꾸미기');
  await expect(dialog.getByRole('button', { name: '닫기' })).toBeFocused();

  // Asked first; not then, nothing goes.
  await dialog.getByRole('button', { name: '정리' }).click();
  const confirm = page.locator('#confirm');
  await expect(confirm).toContainText('다른 PC에만 있는 북마크의 것도 모든 PC에서 지워지고, 되돌릴 수 없습니다.');
  await confirm.getByRole('button', { name: '취소' }).click();
  expect(Object.keys(await syncItems(serviceWorker))).toHaveLength(items);

  await openStorage(page);
  await dialog.getByRole('button', { name: '정리' }).click();
  await confirm.getByRole('button', { name: '정리' }).click();
  await expect(page.locator('#status')).toHaveText('정리했습니다: 북마크 1개의 태그 · 썸네일 1개 · 사진 1장 · 폴더 1개의 꾸미기');
  const left = await syncItems(serviceWorker);
  expect(left).toMatchObject({ [`th.${a}`]: { t: '글', c: 'teal' }, fc: { [f]: 'red' }, [`fl.${f}`]: { t: '폴' } });
  expect(Object.keys(left).filter((key) => key.startsWith('th.') || key.startsWith('fl.') || key === 'fs')).toEqual([`fl.${f}`, `th.${a}`]);
  expect(left.fc).toEqual({ [f]: 'red' });
  const kept = await serviceWorker.evaluate(async ([a, gone]) => {
    const store = await (globalThis as unknown as { storeModule: typeof import('../../src/storage/metadata-store') }).storeModule.MetadataStore.open();
    return [store.getTags(a!), store.getTags(gone!)];
  }, [a, gone]);
  expect(kept).toEqual([['메모'], []]);
  // A's own shows as before, and there is nothing more to take.
  await expect(page.locator('#cards .card').first()).toContainText('#메모');
  await openStorage(page);
  await expect(dialog.locator('[data-kind="photos"]')).toContainText('1장');
  await expect(dialog.locator('#space-left')).toHaveText('지운 북마크·폴더에 남은 것이 없습니다.');
  await expect(dialog.getByRole('button', { name: '정리' })).toBeDisabled();
});

test('a folder renamed while the gallery was closed keeps its looks: 정리 does not take them for left over', async ({ context, extensionId, serviceWorker }) => {
  const { f } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.close();
  await serviceWorker.evaluate(async () => {
    const [folder] = (await chrome.bookmarks.getChildren('1')).filter((node) => node.title === 'F');
    await chrome.bookmarks.update(folder!.id, { title: 'G' });
  });
  const again = await context.newPage();
  await openGallery(again, extensionId);
  await openStorage(again);
  await expect(dialogOf(again).locator('#space-left')).toContainText('폴더 1개의 꾸미기');
  await dialogOf(again).getByRole('button', { name: '정리' }).click();
  await again.locator('#confirm').getByRole('button', { name: '정리' }).click();
  await expect(again.locator('#status')).toContainText('정리했습니다');
  const { fc } = (await syncItems(serviceWorker)) as { fc: Record<string, string> };
  expect(Object.values(fc)).toEqual(['red']);
  expect(Object.keys(fc)).not.toContain(f);
  expect(await again.locator('#cards .folder-card').first().getAttribute('style')).toBeTruthy();
});

test('looks that wait to be carried over are not left over (080)', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  // G gets the text 지, and then F's name: F's own text stands there, so G's stays under its old name.
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const g = await serviceWorker.evaluate(async () => {
    const { id } = await chrome.bookmarks.create({ parentId: '1', title: 'G' });
    const nodes = new Map<string, chrome.bookmarks.BookmarkTreeNode>();
    const walk = (node: chrome.bookmarks.BookmarkTreeNode) => {
      nodes.set(node.id, node);
      node.children?.forEach(walk);
    };
    (await chrome.bookmarks.getTree()).forEach(walk);
    const key = (globalThis as unknown as { folderColorsModule: typeof import('../../src/gallery/folder-colors') }).folderColorsModule.folderKey(nodes, id)!;
    await chrome.storage.sync.set({ [`fl.${key}`]: { t: '지' } });
    return { id, key };
  });
  const folder = page.locator(`#cards [data-folder-id="${g.id}"]`);
  await expect(folder).toContainText('지');
  await serviceWorker.evaluate(({ id }) => chrome.bookmarks.update(id, { title: 'F' }), g);
  await expect(folder.locator('.folder-name')).toHaveText('F');
  await openStorage(page);
  await dialogOf(page).getByRole('button', { name: '정리' }).click();
  await page.locator('#confirm').getByRole('button', { name: '정리' }).click();
  await expect(page.locator('#status')).toHaveText('정리했습니다: 북마크 1개의 태그 · 썸네일 1개 · 사진 1장 · 폴더 1개의 꾸미기');
  expect(await syncItems(serviceWorker)).toHaveProperty([`fl.${g.key}`]);
  await serviceWorker.evaluate(({ id }) => chrome.bookmarks.update(id, { title: 'H' }), g);
  await expect(folder.locator('.folder-name')).toHaveText('H');
  await expect(folder).toContainText('지');
});

test('what is left comes back while 정리 asks: nothing goes, and the change before it can still be undone (080)', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  await serviceWorker.evaluate(async () => {
    const { fc } = (await chrome.storage.sync.get('fc')) as { fc: Record<string, string> };
    delete fc['00000000'];
    await chrome.storage.sync.remove(['fs', 'fl.00000000']);
    await chrome.storage.sync.set({ fc });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#cards .card').first().locator('.card-link').focus();
  await page.keyboard.press('F2');
  await page.locator('.card-rename-input').fill('B');
  await page.keyboard.press('Enter');
  await expect(page.locator('#cards .card-title').first()).toHaveText('B');
  const before = await syncItems(serviceWorker);
  await openStorage(page);
  await expect(dialogOf(page).locator('#space-left')).toContainText('북마크 1개의 태그 · 썸네일 1개 · 사진 1장');
  await dialogOf(page).getByRole('button', { name: '정리' }).click();
  await expect(page.locator('#confirm')).toBeVisible();
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'Gone', url: 'https://gone.example/' }));
  await page.locator('#confirm').getByRole('button', { name: '정리' }).click();
  await expect(page.locator('#status')).toHaveText('지운 북마크·폴더에 남은 것이 없습니다.');
  expect(await syncItems(serviceWorker)).toEqual(before);
  await page.keyboard.press('ControlOrMeta+z');
  await expect(page.locator('#status')).toHaveText('되돌렸습니다: ‘A’ 이름 바꾸기');
});

test('tags refused for want of room are saved once a thumbnail is deleted, and it no longer says they are not (080)', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  // All but 30 bytes taken.
  await serviceWorker.evaluate(async () => {
    const free = async () => chrome.storage.sync.QUOTA_BYTES - (await chrome.storage.sync.getBytesInUse(null));
    for (let i = 0; (await free()) > 2_000; i++) await chrome.storage.sync.set({ [`th.f${String(i).padStart(7, '0')}`]: `https://i.example/${'a'.repeat(900)}` });
    await chrome.storage.sync.set({ 'th.ffffffff': 'x'.repeat((await free()) - 43) });
  });
  await page.locator('#cards .card').first().hover();
  await page.locator('#cards .card').first().locator('.card-tags-edit').click();
  await page.locator('.card-tags-form-input').fill('긴태그이름하나 긴태그이름둘 ');
  await page.locator('.card-tags-form-input').press('Enter');
  const warning = page.locator('#storage-warning');
  await page.clock.runFor(3_000);
  await expect(warning).toContainText('가득 차 새 태그를 저장하지 못했습니다.');
  await page.clock.runFor(10_000);
  await expect(warning).toContainText('가득 차 새 태그를 저장하지 못했습니다.');
  const tagsStored = () => serviceWorker.evaluate(async () => JSON.stringify(await chrome.storage.sync.get(null)).includes('긴태그이름둘'));
  expect(await tagsStored()).toBe(false);
  await serviceWorker.evaluate(async () => {
    const thumbnails = Object.keys(await chrome.storage.sync.get(null)).filter((key) => key.startsWith('th.f'));
    await chrome.storage.sync.remove(thumbnails.slice(0, 4));
  });
  await expect.poll(async () => {
    await page.clock.runFor(1_000);
    return tagsStored();
  }).toBe(true);
  // Nearly full still, but nothing waits to be saved.
  await expect(warning).toHaveText(/^동기화 저장 공간\(태그·썸네일·폴더 꾸미기\)을 9\d% 쓰고 있습니다\./);
});

test('focus goes to 설정 as a window opened from there closes: 백업, 저장 공간, 초기화 (080)', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  for (const [button, dialog] of [['backup', 'backup'], ['storage', 'storage'], ['reset', 'reset']]) {
    await openPalette(page);
    await page.locator(`#${button}-button`).click();
    await expect(page.locator(`#${dialog}-dialog`)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator(`#${dialog}-dialog`)).toBeHidden();
    await expect(page.locator('#palette-button')).toBeFocused();
  }
});

test('nothing can be cleaned up while the tags cannot be read', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  await serviceWorker.evaluate(() => chrome.storage.sync.set({ m: { v: 99, r: 'later', n: 1 } }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await openStorage(page);
  await expect(dialogOf(page).locator('#space-left')).toHaveText('지금은 태그를 읽을 수 없어 정리할 수 없습니다.');
  await expect(dialogOf(page).getByRole('button', { name: '정리' })).toBeDisabled();
});

test('the page warns from 90% of the items on, whatever they are, and says where to clean up', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    const items: Record<string, unknown> = {};
    for (let i = 0; i < 450; i++) items[`th.${String(i).padStart(8, '0')}`] = 'https://i.example/a.png';
    await chrome.storage.sync.set(items);
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const warning = page.locator('#storage-warning');
  await expect(warning).toHaveText(/^동기화 저장 공간\(태그·썸네일·폴더 꾸미기\)을 90% 쓰고 있습니다\. .*설정의 ‘저장 공간’에서 정리할 수 있습니다\.$/);
  await openStorage(page);
  // Of all 512 (the warning is by those not kept free for the tags).
  await expect(dialogOf(page).locator('#space-items .space-amount')).toHaveText('450 / 512개');
  await expect(dialogOf(page).locator('#space-items .space-bar')).toHaveAttribute('data-near');
  await expect(dialogOf(page).locator('#space-bytes .space-bar')).not.toHaveAttribute('data-near');
  await dialogOf(page).getByRole('button', { name: '정리' }).click();
  await page.locator('#confirm').getByRole('button', { name: '정리' }).click();
  await expect(page.locator('#status')).toHaveText('정리했습니다: 썸네일 450개');
  await expect(warning).toBeHidden();
});
