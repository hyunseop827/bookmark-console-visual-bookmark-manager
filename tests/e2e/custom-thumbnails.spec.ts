import type { BrowserContext, Locator, Page, Worker } from '@playwright/test';
import { expect, grantPreviews, installModule, test } from './fixtures';
import { solidPng } from './png';

const GOOD = 'https://img.example/good.png';
const SMALL = 'https://img.example/small.png';
const BROKEN = 'https://img.example/broken.png';
const VIDEO = 'aaaaaaaaaaa';
const VIDEO_IMAGE = `https://i.ytimg.com/vi/${VIDEO}/hqdefault.jpg`;

async function serveImages(context: BrowserContext) {
  await context.route('https://img.example/**', (route) => {
    const url = route.request().url();
    if (url === GOOD) return route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) });
    if (url === SMALL) return route.fulfill({ contentType: 'image/png', body: solidPng(100, 100) });
    return route.fulfill({ status: 404, body: '' });
  });
  await context.route('https://i.ytimg.com/**', (route) => route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) }));
}

/** Bookmark bar: A and A2 (the same page), the YouTube video Y, and B. */
async function seed(worker: Worker) {
  await worker.evaluate(async (video) => {
    for (const [title, url] of [
      ['A', 'https://same.example/'],
      ['A2', 'https://same.example/#again'],
      ['Y', `https://www.youtube.com/watch?v=${video}`],
      ['B', 'https://b.example/'],
    ]) {
      await chrome.bookmarks.create({ parentId: '1', title, url });
    }
  }, VIDEO);
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
}

/** The URL key of `url` (url-key.ts), as the gallery computes it. */
function keyOf(worker: Worker, url: string): Promise<string> {
  return worker.evaluate((target) => (globalThis as unknown as { urlKeyModule: { urlKey(url: string): Promise<string> } }).urlKeyModule.urlKey(target), url);
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

function card(page: Page, title: string): Locator {
  return page.locator('.card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });
}

/**
 * Opens the thumbnail editor of `title` from its tile's button: without a dock (this width), it floats
 * by the tile (063). With `part` (자동, 이미지, 글자·색), shows that part.
 */
async function openEditor(page: Page, title: string, part?: string): Promise<Locator> {
  await card(page, title).hover();
  await card(page, title).locator('.card-thumb-edit').click();
  const editor = page.locator('.editor-float .card-thumb-editor');
  await expect(editor).toBeVisible();
  if (part !== undefined) await editor.locator('.card-thumb-part', { hasText: part }).click();
  return editor;
}

function syncedThumbnails(worker: Worker) {
  return worker.evaluate(async () =>
    Object.fromEntries(Object.entries(await chrome.storage.sync.get(null)).filter(([key]) => key.startsWith('th.'))),
  );
}

test('an image address is checked, synced under the page key, and shown on every card of that page', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  // Previews on (061), so Y shows its video's thumbnail when nothing chosen shows.
  await grantPreviews(context);
  await serveImages(context);
  await seed(serviceWorker);
  const keyA = await keyOf(serviceWorker, 'https://same.example/');
  expect(await keyOf(serviceWorker, 'https://same.example/#again')).toBe(keyA);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  // The editor (063): its parts, starting on 자동 with nothing chosen; back to automatic (nothing to
  // undo yet); then the image part: field, apply, upload, the notes.
  let editor = await openEditor(page, 'A');
  await expect(editor.locator('.card-thumb-part')).toHaveText(['자동', '이미지', '글자·색']);
  await expect(editor.locator('.card-thumb-part', { hasText: '자동' })).toBeFocused();
  await expect(editor.locator('.card-thumb-reset')).toBeDisabled();
  await editor.locator('.card-thumb-part', { hasText: '이미지' }).click();
  await expect(editor.locator('.card-thumb-panel:visible button')).toHaveText(['적용', '사진 올리기']);
  await expect(editor.locator('.card-thumb-panel:visible .card-thumb-note').first()).toHaveText('사진은 이 PC에만 저장됩니다.');
  // The card is locked like for the other editors, its text showing.
  await expect(card(page, 'A')).toHaveClass(/card--editing-apart/);
  await expect(card(page, 'A').locator('.card-title')).toBeVisible();
  await expect(card(page, 'A').locator('.card-tags-edit')).toBeDisabled();

  // Escape closes without a change.
  await editor.locator('.card-thumb-url').fill(GOOD);
  await editor.locator('.card-thumb-url').press('Escape');
  await expect(editor).toHaveCount(0);
  await expect(card(page, 'A').locator('.card-thumb-edit')).toBeFocused();
  expect(await syncedThumbnails(serviceWorker)).toEqual({});

  // Checks stay in the editor.
  editor = await openEditor(page, 'A', '이미지');
  const field = editor.locator('.card-thumb-url');
  const warning = editor.locator('.card-thumb-warning');
  await field.fill('   ');
  await field.press('Enter');
  await expect(warning).toHaveText('이미지 주소를 넣어 주세요.');
  await field.fill('ftp://img.example/a.png');
  await field.press('Enter');
  await expect(warning).toHaveText('http:// 또는 https:// 이미지 주소를 넣어 주세요.');
  // Not a URL at all: our message, not the browser's validation bubble.
  await field.fill('그림');
  await field.press('Enter');
  await expect(warning).toHaveText('http:// 또는 https:// 이미지 주소를 넣어 주세요.');
  await field.fill('');
  await expect(warning).toBeHidden();
  await field.fill(`https://img.example/${'a'.repeat(1000)}`);
  await editor.locator('.card-thumb-apply').click();
  await expect(warning).toHaveText('주소가 너무 깁니다(1,000자까지).');
  expect(await syncedThumbnails(serviceWorker)).toEqual({});

  // Applied: synced under the page key, shown on A and A2.
  await field.fill(GOOD);
  await field.press('Enter');
  await expect(editor).toHaveCount(0);
  await expect.poll(() => syncedThumbnails(serviceWorker)).toEqual({ [`th.${keyA}`]: GOOD });
  for (const title of ['A', 'A2']) {
    await expect(card(page, title).locator('img.card-image')).toHaveAttribute('src', GOOD);
    await expect(card(page, title).locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  }
  await expect(card(page, 'A').locator('.card-thumb-edit')).toBeFocused();
  await expect(card(page, 'B').locator('img')).toHaveCount(0);

  // A small chosen image stays; a broken one falls back to the YouTube thumbnail.
  editor = await openEditor(page, 'B', '이미지');
  await editor.locator('.card-thumb-url').fill(SMALL);
  await editor.locator('.card-thumb-url').press('Enter');
  await expect(card(page, 'B').locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  await expect(card(page, 'B').locator('img.card-image')).toHaveAttribute('src', SMALL);
  editor = await openEditor(page, 'Y', '이미지');
  await editor.locator('.card-thumb-url').fill(BROKEN);
  await editor.locator('.card-thumb-url').press('Enter');
  await expect(card(page, 'Y').locator('img.card-image')).toHaveAttribute('src', VIDEO_IMAGE);
  await expect(card(page, 'Y').locator('img.card-image')).toHaveCount(1);

  // An address saved on another PC shows without a reload.
  await serviceWorker.evaluate((key) => chrome.storage.sync.set({ [`th.${key}`]: 'https://img.example/small.png' }), keyA);
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', SMALL);
  await expect(card(page, 'A2').locator('img.card-image')).toHaveAttribute('src', SMALL);

  // Back to automatic: the address is removed, the card shows its fallback art (Y its video). With an
  // address the editor starts on its part (063).
  editor = await openEditor(page, 'A');
  await expect(editor.locator('.card-thumb-url')).toHaveValue(SMALL);
  await expect(editor.locator('.card-thumb-url')).toBeFocused();
  await editor.locator('.card-thumb-part', { hasText: '자동' }).click();
  await editor.locator('.card-thumb-reset').click();
  await expect(editor).toHaveCount(0);
  await expect(card(page, 'A').locator('img')).toHaveCount(0);
  await expect(card(page, 'A2').locator('img')).toHaveCount(0);
  editor = await openEditor(page, 'Y', '자동');
  await editor.locator('.card-thumb-reset').click();
  await expect(card(page, 'Y').locator('img.card-image')).toHaveAttribute('src', VIDEO_IMAGE);
  const left = await syncedThumbnails(serviceWorker);
  expect(Object.values(left)).toEqual([SMALL]);
  await expect(page.locator('#status')).toHaveText('');

  // A press outside closes without a change.
  editor = await openEditor(page, 'A', '이미지');
  await editor.locator('.card-thumb-url').fill(GOOD);
  await page.mouse.click(4, 4);
  await expect(editor).toHaveCount(0);
  expect(Object.values(await syncedThumbnails(serviceWorker))).toEqual([SMALL]);
});

/** The width and height of the image a card shows. */
function shownSize(page: Page, title: string) {
  return card(page, title)
    .locator('img.card-image')
    .evaluate(async (img: HTMLImageElement) => {
      const bitmap = await createImageBitmap(await (await fetch(img.src)).blob());
      return [bitmap.width, bitmap.height];
    });
}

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

test('an uploaded photo is shrunk, kept on this PC, preferred to the address, and replaced by a new address', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serveImages(context);
  await seed(serviceWorker);
  const keyA = await keyOf(serviceWorker, 'https://same.example/');
  const page = await context.newPage();
  await openGallery(page, extensionId);

  // Files that cannot be used: a warning, and the editor stays open.
  let editor = await openEditor(page, 'A');
  const file = editor.locator('.card-thumb-file');
  await file.setInputFiles({ name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(editor.locator('.card-thumb-warning')).toHaveText('이미지 파일만 올릴 수 있습니다.');
  await file.setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not a png') });
  await expect(editor.locator('.card-thumb-warning')).toHaveText('이미지를 읽을 수 없습니다.');
  await expect(editor).toBeVisible();
  expect(await photoKeys(page)).toEqual([]);

  // A 2000 × 1000 photo: stored as 1280 × 640, shown on both cards of the page, not synced.
  await file.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: solidPng(2000, 1000) });
  await expect(editor).toHaveCount(0);
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  await expect(card(page, 'A2').locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  expect(await shownSize(page, 'A')).toEqual([1280, 640]);
  expect(await photoKeys(page)).toEqual([keyA]);
  expect(await syncedThumbnails(serviceWorker)).toEqual({});

  // The photo comes before an address chosen on another PC, and stays after a reload.
  await serviceWorker.evaluate((key) => chrome.storage.sync.set({ [`th.${key}`]: 'https://img.example/good.png' }), keyA);
  await page.waitForTimeout(300);
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', /^blob:/);

  // Applying an address removes this PC's photo, so the address shows.
  editor = await openEditor(page, 'A');
  await expect(editor.locator('.card-thumb-reset')).toBeEnabled();
  await editor.locator('.card-thumb-url').fill(SMALL);
  await editor.locator('.card-thumb-url').press('Enter');
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', SMALL);
  expect(await photoKeys(page)).toEqual([]);

  // A photo hides the address: applying the same address again removes the photo, so it shows.
  editor = await openEditor(page, 'A');
  await editor.locator('.card-thumb-file').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: solidPng(300, 200) });
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  editor = await openEditor(page, 'A');
  await expect(editor.locator('.card-thumb-url')).toHaveValue(SMALL);
  await editor.locator('.card-thumb-url').press('Enter');
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', SMALL);
  expect(await photoKeys(page)).toEqual([]);

  // Back to automatic removes a photo too.
  editor = await openEditor(page, 'B');
  await editor.locator('.card-thumb-file').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: solidPng(300, 200) });
  await expect(card(page, 'B').locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  expect(await shownSize(page, 'B')).toEqual([300, 200]);
  editor = await openEditor(page, 'B', '자동');
  await editor.locator('.card-thumb-reset').click();
  await expect(card(page, 'B').locator('img')).toHaveCount(0);
  expect(await photoKeys(page)).toEqual([]);
});

/** Photos are read only once `read-photo` comes, as a big one takes a while. */
const readPhotosSlowly = (page: Page) =>
  page.evaluate(() => {
    const read = window.createImageBitmap.bind(window);
    window.createImageBitmap = (async (image: ImageBitmapSource) => {
      await new Promise((go) => window.addEventListener('read-photo', go, { once: true }));
      return read(image);
    }) as typeof window.createImageBitmap;
  });
const readPhoto = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('read-photo')));

test('focus put elsewhere while a photo is saved stays there, and what is done meanwhile can be undone', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await readPhotosSlowly(page);
  const editor = page.locator('.card-thumb-editor');
  /** A photo chosen for `title`, saved while `meanwhile` has put focus elsewhere. */
  const save = async (title: string, meanwhile: () => Promise<void>) => {
    await (await openEditor(page, title, '이미지')).locator('.card-thumb-file').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: solidPng(300, 200) });
    await expect(editor.locator('.card-thumb-url')).toBeDisabled();
    await meanwhile();
    await readPhoto(page);
    await expect(editor).toHaveCount(0);
    await expect(card(page, title).locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  };
  const search = page.locator('#search');
  await save('A', async () => {
    await search.click();
    await page.keyboard.type('A');
  });
  await page.keyboard.type('2');
  await expect(search).toHaveValue('A2');
  await search.fill('');

  await card(page, 'Y').locator('.card-link').focus();
  await page.keyboard.press('Delete');
  await page.locator('#confirm .confirm-delete').click();
  const status = page.locator('#status');
  const undo = status.getByRole('button', { name: '되돌리기' });
  await expect(undo).toBeVisible();
  await save('B', async () => {
    await undo.hover();
    await page.mouse.down();
  });
  await page.mouse.up();
  await expect(status).toHaveText('되돌렸습니다.');
  await expect(card(page, 'Y')).toBeVisible();
  await expect(card(page, 'B').locator('.card-link')).toBeFocused();

  // Deleted meanwhile: its toast stays, and the keys undo it.
  await save('Y', async () => {
    await card(page, 'B').hover();
    await card(page, 'B').locator('.card-delete').click();
    await page.locator('#confirm .confirm-delete').click();
    await expect(undo).toBeVisible();
  });
  await expect(card(page, 'B')).toHaveCount(0);
  await expect(undo).toBeVisible();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(status).toHaveText('되돌렸습니다: ‘B’ 지우기');
  await expect(card(page, 'B')).toBeVisible();
});

test('a photo still being saved as the dock moves on to another tile shows once it is, or is said not to be', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: '공부' }));
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 800 });
  await openGallery(page, extensionId);
  await readPhotosSlowly(page);
  const editor = page.locator('#dock-editor .card-thumb-editor');
  /** A photo chosen in the dock for the tile that `choose` chooses, B then chosen while it is saved. */
  const leave = async (choose: () => Promise<void>, buffer: Buffer) => {
    await choose();
    await page.locator('#dock-actions .dock-action[data-action="thumb"]').click();
    await editor.locator('.card-thumb-file').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer });
    await expect(editor.locator('.card-thumb-url')).toBeDisabled();
    await card(page, 'B').locator('.card-title').click();
    await expect(editor).toHaveCount(0);
    await readPhoto(page);
  };
  await leave(() => card(page, 'A').locator('.card-title').click(), solidPng(300, 200));
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  await expect(page.locator('#dock-title')).toHaveText('B');
  const folder = page.locator('.folder-card', { hasText: '공부' });
  await leave(() => folder.locator('.folder-open').first().focus(), solidPng(300, 200));
  await expect(folder.locator('img[src^="blob:"]')).toHaveCount(1);
  await leave(() => card(page, 'Y').locator('.card-title').click(), Buffer.from('not a png'));
  await expect(page.locator('#status')).toContainText('이미지를 읽을 수 없습니다.');
});

test('되돌리기 pressed while a window’s folder gets its photo leaves its editor open, and one that is not saved gives focus back', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await serviceWorker.evaluate(async () => {
    const { id } = await chrome.bookmarks.create({ parentId: '1', title: '공부' });
    await chrome.bookmarks.create({ parentId: id, title: 'M', url: 'https://m.example/' });
  });
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 800 });
  await openGallery(page, extensionId);
  await readPhotosSlowly(page);
  const status = page.locator('#status');
  const undo = status.getByRole('button', { name: '되돌리기' });
  const editor = page.locator('#dock-editor .card-thumb-editor');
  /** B deleted, then a photo chosen in the dock, being read. */
  const choosePhoto = async (choose: () => Promise<void>, buffer: Buffer) => {
    await card(page, 'B').locator('.card-link').focus();
    await page.keyboard.press('Delete');
    await page.locator('#confirm .confirm-delete').click();
    await expect(card(page, 'B')).toHaveCount(0);
    await choose();
    await page.locator('#dock-actions .dock-action[data-action="thumb"]').click();
    await editor.locator('.card-thumb-part', { hasText: '이미지' }).click();
    await editor.locator('.card-thumb-file').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer });
    await expect(editor.locator('.card-thumb-url')).toBeDisabled();
  };
  const folder = page.locator('.folder-card', { hasText: '공부' });
  await folder.locator('.folder-open').first().focus();
  await page.keyboard.press('Enter');
  const folderWindow = page.locator('.folder-window[open]');
  // Its header pressed, the dock shows the window's folder.
  const chooseWindow = () => folderWindow.locator('.folder-window-header').click({ position: { x: 300, y: 8 } });
  const pressUndo = async () => {
    await undo.click();
    await expect(status).toHaveText('되돌렸습니다.');
    await expect(folderWindow.locator('.folder-close:not(.folder-maximize)')).toBeFocused();
    await expect(editor).toBeVisible();
    await readPhoto(page);
  };
  await choosePhoto(chooseWindow, solidPng(300, 200));
  await pressUndo();
  await expect(editor).toHaveCount(0);
  await expect(folder.locator('img[src^="blob:"]')).toHaveCount(1);
  await expect(folderWindow.locator('.folder-close:not(.folder-maximize)')).toBeFocused();
  await expect(card(page, 'B')).toHaveCount(1);
  // One that cannot be read is said in the editor, still there.
  await choosePhoto(chooseWindow, Buffer.from('not a png'));
  await pressUndo();
  await expect(editor).toContainText('이미지를 읽을 수 없습니다.');
  await expect(editor.locator('.card-thumb-upload')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(card(page, 'B')).toHaveCount(1);
  await folderWindow.locator('.folder-close:not(.folder-maximize)').click();

  // Not saved while 되돌리기 is held: its words take the toast's place, focus goes to the tile edited, and the
  // keys undo the delete still.
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new Error('no room');
    };
  });
  await choosePhoto(() => card(page, 'A').locator('.card-title').click(), solidPng(300, 200));
  await undo.hover();
  await page.mouse.down();
  await expect(undo).toBeFocused();
  await readPhoto(page);
  await expect(status).toHaveText('썸네일을 바꾸지 못했습니다: no room');
  await expect(card(page, 'A').locator('.card-link')).toBeFocused();
  await page.mouse.up();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(status).toHaveText('되돌렸습니다: ‘B’ 지우기');
  await expect(card(page, 'B')).toHaveCount(1);
});
