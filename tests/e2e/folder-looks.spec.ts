// Folder thumbnails and shapes (064): a folder's look is changed with the thumbnail editor (063) from
// its tile's button or the dock (for a tile or a folder window): text or an image (an address, synced
// in "fl.<folder key>", or a photo on this PC) in place of its papers, and its color (057, "fc"). Every
// folder is drawn in a shape of its own (067, 069; 074: 기본, 카드, 격자, 캡슐), chosen in its 폴더 설정.
import type { Locator, Page, Worker } from '@playwright/test';
import { blockInternet, chooseTheme, expect, installModule, placeFolderWindow, test } from './fixtures';
import { solidPng } from './png';

async function openGallery(page: Page, extensionId: string, size = { width: 1440, height: 1000 }) {
  await page.setViewportSize(size);
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** Bookmark bar: 공부/[S1, 안쪽/[I1]], 음악/[M1, M2], A. */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const study = await chrome.bookmarks.create({ parentId: '1', title: '공부' });
    await chrome.bookmarks.create({ parentId: study.id, title: 'S1', url: 'https://s1.example/' });
    const inner = await chrome.bookmarks.create({ parentId: study.id, title: '안쪽' });
    await chrome.bookmarks.create({ parentId: inner.id, title: 'I1', url: 'https://i1.example/' });
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    await chrome.bookmarks.create({ parentId: music.id, title: 'M1', url: 'https://m1.example/' });
    await chrome.bookmarks.create({ parentId: music.id, title: 'M2', url: 'https://m2.example/' });
    await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    return { study: study.id, inner: inner.id, music: music.id };
  });
}

/** Images served for the tests (no network): a blue picture, and an address that fails. */
async function serveImages(context: import('@playwright/test').BrowserContext) {
  await blockInternet(context);
  await context.route('https://img.example/cover.png', (route) => route.fulfill({ contentType: 'image/png', body: solidPng(320, 180, [40, 110, 220]) }));
  await context.route('https://img.example/missing.png', (route) => route.fulfill({ status: 404, body: '' }));
}

/** What storage.sync holds for folders: colors ("fc") and looks ("fl.*"), as another PC reads them. */
function synced(worker: Worker) {
  return worker.evaluate(async () =>
    Object.fromEntries(Object.entries(await chrome.storage.sync.get(null)).filter(([key]) => key === 'fc' || key.startsWith('fl.'))),
  );
}

/** The folder looks kept ("fl.*" values), whatever their keys. */
async function looks(worker: Worker) {
  return Object.entries(await synced(worker))
    .filter(([key]) => key.startsWith('fl.'))
    .map(([, value]) => value);
}

const folderTile = (scope: Page | Locator, id: string) => scope.locator(`.folder-card[data-folder-id="${id}"]`).first();
const galleryTile = (page: Page, id: string) => folderTile(page.locator('#cards'), id);
const dockButton = (page: Page, label: string) => page.locator('#dock-actions .dock-action', { hasText: label });
const editor = (page: Page) => page.locator('.card-thumb-editor');
const part = (page: Page, label: string) => editor(page).locator('.card-thumb-part', { hasText: label });
const dockPicture = (page: Page) => page.locator('#dock-preview .dock-picture');

/** The folder shapes (069, 074), in the order 폴더 설정 lists them. */
const SHAPES = ['classic', 'stack', 'grid', 'bubble'];

/** Gives folders `ids` the shape `shape` of their own (069), as their 폴더 설정 would (storage.sync "fs"). */
async function giveShape(worker: Worker, ids: string[], shape: string) {
  await installModule(worker, 'src/gallery/folder-colors.ts', 'folderColorsModule');
  await worker.evaluate(
    async ([ids, shape]) => {
      const g = globalThis as unknown as { folderColorsModule: typeof import('../../src/gallery/folder-colors') };
      const nodes = new Map();
      const walk = (node: chrome.bookmarks.BookmarkTreeNode) => {
        nodes.set(node.id, node);
        node.children?.forEach(walk);
      };
      (await chrome.bookmarks.getTree()).forEach(walk);
      const fs: Record<string, string> = {};
      for (const id of ids) fs[g.folderColorsModule.folderKey(nodes, id)!] = shape;
      await chrome.storage.sync.set({ fs });
    },
    [ids, shape] as const,
  );
}

/** Opens folder `id`'s 폴더 설정 from the dock (the tile chosen first). */
async function openEditor(page: Page, id: string) {
  await galleryTile(page, id).locator('.folder-open').focus();
  await dockButton(page, '폴더 설정').click();
  await expect(page.locator('#dock-editor .card-thumb-editor')).toBeVisible();
}

test('a folder’s thumbnail is changed in the dock, from its tile’s button or the dock’s: three parts, shown while chosen, applied everywhere', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serveImages(context);
  const { study, inner } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tile = galleryTile(page, study);
  // Every folder tile has the button, where a bookmark card has it (hidden beside the dock, 043).
  await expect(tile.locator('.card-action').first()).toHaveClass(/card-thumb-edit/);
  await expect(tile.locator('.card-thumb-edit')).toHaveAttribute('aria-label', '폴더 설정: 공부');

  // The dock's 폴더 설정 (057's 색 바꾸기 before).
  await tile.locator('.folder-open').focus();
  await expect(page.locator('#dock .dock-action > span')).toHaveText(['열기', '이름 바꾸기', '폴더 설정', '폴더로 옮기기', '지우기']);
  await dockButton(page, '폴더 설정').click();
  await expect(page.locator('#dock-editor .card-thumb-editor')).toBeVisible();
  await expect(page.locator('#dock-actions')).toBeHidden();
  await expect(page.locator('#dock-title')).toHaveText('공부');
  await expect(tile).toHaveClass(/card--editing-apart/);
  await expect(editor(page).locator('.editor-title')).toHaveText('폴더 설정');
  // 폴더 설정 starts on 모양 (069); then 자동: nothing chosen, its papers; nothing to turn on, nothing to reset.
  await expect(editor(page).locator('.card-thumb-part')).toHaveText(['모양', '자동', '이미지', '글자·색']);
  await expect(part(page, '모양')).toHaveAttribute('aria-selected', 'true');
  await expect(part(page, '모양')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(part(page, '자동')).toHaveAttribute('aria-selected', 'true');
  await expect(part(page, '자동')).toBeFocused();
  await expect(editor(page).locator('.card-thumb-about')).toHaveText('폴더 안의 처음 항목들이 종이처럼 보입니다.');
  await expect(editor(page).locator('.card-thumb-previews')).toBeHidden();
  await expect(editor(page).locator('.card-thumb-reset')).toBeDisabled();
  // 이미지: an address and a photo, no page to capture.
  await page.keyboard.press('ArrowRight');
  await expect(part(page, '이미지')).toHaveAttribute('aria-selected', 'true');
  await expect(editor(page).locator('.card-thumb-url')).toBeVisible();
  await expect(editor(page).locator('.card-thumb-upload')).toHaveText('사진 올리기');
  await expect(editor(page).locator('[data-part="image"] .card-thumb-note')).toHaveText('사진은 이 PC에만 저장됩니다.');
  await expect(editor(page).locator('.card-thumb-capture')).toHaveCount(0);
  // 글자·색: up to 12 characters, 기본 (by name) and 057's eight colors.
  await page.keyboard.press('ArrowRight');
  const swatches = editor(page).locator('.card-thumb-swatch');
  await expect(swatches).toHaveCount(9);
  await expect(editor(page).locator('.card-thumb-swatches')).toHaveAttribute('aria-label', '폴더 색');
  expect(await swatches.evaluateAll((all) => all.map((swatch) => swatch.getAttribute('aria-label')))).toEqual([
    '기본 (이름에 따라)',
    '빨강',
    '주황',
    '노랑',
    '초록',
    '청록',
    '파랑',
    '보라',
    '분홍',
  ]);
  // Shown on the dock's picture as it is typed, in place of the papers; the tile not yet.
  await editor(page).locator('.card-thumb-text').fill('  시험  공부 ');
  await expect(dockPicture(page).locator('.folder-glyph')).toHaveText('시험 공부');
  await expect(dockPicture(page).locator('.folder-papers')).toBeHidden();
  await expect(tile.locator('.folder-glyph')).toHaveCount(0);
  await editor(page).locator('.card-thumb-text').fill('가나다라마바사아자차카타파');
  await expect(editor(page).locator('.card-thumb-text')).toHaveValue('가나다라마바사아자차카타');
  await expect(editor(page).locator('.card-thumb-warning')).toHaveText('글자는 12자까지 넣을 수 있습니다.');
  await editor(page).locator('.card-thumb-text').fill('공부');
  await swatches.nth(5).click();
  await expect(dockPicture(page)).toHaveAttribute('data-color', 'teal');
  await expect(tile.locator('.folder-thumb')).not.toHaveAttribute('data-color', /./);
  // Escape drops it.
  await editor(page).locator('.card-thumb-text').press('Escape');
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(dockButton(page, '폴더 설정')).toBeFocused();
  await expect(dockPicture(page).locator('.folder-glyph')).toHaveCount(0);
  await expect(dockPicture(page).locator('.folder-papers')).toBeVisible();
  expect(await synced(serviceWorker)).toEqual({});

  // 적용 (here by Enter): the text and the color, synced; shown on the tile, its window's icon, the
  // dock; the editor closes, focus back on the dock's button.
  await page.evaluate(() => {
    (window as unknown as { lookWrites: string[] }).lookWrites = [];
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync') (window as unknown as { lookWrites: string[] }).lookWrites.push(...Object.keys(changes));
    });
  });
  await dockButton(page, '폴더 설정').click();
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('공부');
  await swatches.nth(5).click();
  await editor(page).locator('.card-thumb-text').press('Enter');
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(dockButton(page, '폴더 설정')).toBeFocused();
  await expect(tile.locator('.folder-glyph')).toHaveText('공부');
  await expect(tile.locator('.folder-papers')).toBeHidden();
  await expect(tile.locator('.folder-flap')).toBeHidden();
  await expect(tile.locator('.folder-thumb')).toHaveAttribute('data-color', 'teal');
  await expect(dockPicture(page).locator('.folder-glyph')).toHaveText('공부');
  await expect(tile).not.toHaveClass(/card--editing/);
  await expect.poll(() => looks(serviceWorker)).toEqual([{ t: '공부' }]);
  expect(Object.values((await synced(serviceWorker)).fc as Record<string, string>)).toEqual(['teal']);
  // One write each: the color's item and the folder's own.
  await page.waitForTimeout(300);
  expect((await page.evaluate(() => (window as unknown as { lookWrites: string[] }).lookWrites)).sort()).toEqual(
    expect.arrayContaining(['fc']),
  );
  expect(await page.evaluate(() => (window as unknown as { lookWrites: string[] }).lookWrites.length)).toBe(2);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await tile.locator('.folder-open').dblclick();
  await expect(page.locator('#folder-window')).toHaveAttribute('data-color', 'teal');

  // A folder inside: from its tile's button in the window (the dock takes the editor), only its color
  // and shape on its parent's paper.
  const innerTile = folderTile(page.locator('#folder-window'), inner);
  await innerTile.locator('.card-thumb-edit').evaluate((button: HTMLElement) => button.click());
  await expect(page.locator('#dock-editor .card-thumb-editor')).toBeVisible();
  await expect(page.locator('#dock-title')).toHaveText('안쪽');
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('안');
  await editor(page).locator('.card-thumb-swatch[data-color="red"]').click();
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(innerTile.locator('.folder-glyph')).toHaveText('안');
  // Focus back on the tile (its button is hidden beside the dock).
  await expect(innerTile.locator('.folder-open')).toBeFocused();
  const paper = galleryTile(page, study).locator('.folder-paper--folder');
  await expect(paper).toHaveAttribute('data-color', 'red');
  await expect(paper.locator('.folder-glyph, .card-text-art')).toHaveCount(0);
});

test('what applying keeps and removes: an address takes the text’s place, a photo goes over, text takes the image’s, 자동으로 removes all', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serveImages(context);
  const { study, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tile = galleryTile(page, music);
  const thumb = tile.locator('.folder-thumb');
  const cover = tile.locator('.folder-cover');

  // Text and a color first.
  await openEditor(page, music);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('노래');
  await editor(page).locator('.card-thumb-swatch[data-color="orange"]').click();
  await expect(editor(page).locator('[data-part="look"] .card-thumb-note')).toBeHidden();
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(tile.locator('.folder-glyph')).toHaveText('노래');

  // An image address (checked as a bookmark's, 020): the text goes, the color stays.
  await openEditor(page, music);
  // 폴더 설정 opens on 모양 (069), whatever look the folder has.
  await expect(part(page, '모양')).toHaveAttribute('aria-selected', 'true');
  await part(page, '이미지').click();
  await editor(page).locator('.card-thumb-url').fill('image.png');
  await editor(page).locator('.card-thumb-apply').click();
  await expect(editor(page).locator('.card-thumb-warning')).toHaveText('http:// 또는 https:// 이미지 주소를 넣어 주세요.');
  await editor(page).locator('.card-thumb-url').fill('https://img.example/cover.png');
  await editor(page).locator('.card-thumb-apply').click();
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(thumb).toHaveClass(/folder-thumb--image/);
  await expect(cover).toHaveAttribute('src', 'https://img.example/cover.png');
  await expect(tile.locator('.folder-glyph')).toHaveCount(0);
  await expect(tile.locator('.folder-papers')).toBeHidden();
  await expect(thumb).toHaveAttribute('data-color', 'orange');
  await expect.poll(() => looks(serviceWorker)).toEqual([{ u: 'https://img.example/cover.png' }]);
  await expect(dockPicture(page)).toHaveClass(/folder-thumb--image/);
  // Its image fills the body inside a thin edge of its color.
  const body = (await thumb.boundingBox())!;
  const picture = (await cover.boundingBox())!;
  expect(picture.x).toBeGreaterThan(body.x);
  expect(picture.x + picture.width).toBeLessThan(body.x + body.width);
  expect(picture.width).toBeGreaterThan(body.width - 10);

  // A photo (this PC) goes over it, removing nothing.
  await openEditor(page, music);
  await part(page, '이미지').click();
  await expect(editor(page).locator('.card-thumb-url')).toHaveValue('https://img.example/cover.png');
  await editor(page).locator('.card-thumb-file').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: solidPng(400, 300, [230, 120, 40]) });
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(cover).toHaveAttribute('src', /^blob:/);
  await expect(thumb).toHaveClass(/folder-thumb--image/);
  expect(await looks(serviceWorker)).toEqual([{ u: 'https://img.example/cover.png' }]);
  // Not an image: said in the editor, which stays open.
  await openEditor(page, music);
  await editor(page).locator('.card-thumb-file').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
  await expect(editor(page).locator('.card-thumb-warning')).toHaveText('이미지 파일만 올릴 수 있습니다.');
  await expect(editor(page).locator('.card-thumb-upload')).toBeFocused();

  // 글자·색 without text: the color only, the image (address and photo) stays. Its note says so.
  await part(page, '글자·색').click();
  await expect(editor(page).locator('[data-part="look"] .card-thumb-note')).toHaveText(
    '글자를 넣어 적용하면 이미지 주소와 이 PC의 사진은 지워집니다. 글자가 없으면 이미지는 그대로 두고 색만 바꿉니다.',
  );
  await expect(editor(page).locator('.card-thumb-text')).toHaveValue('');
  // The dock shows the image still, in the color chosen.
  await editor(page).locator('.card-thumb-swatch[data-color="purple"]').click();
  await expect(dockPicture(page)).toHaveAttribute('data-color', 'purple');
  await expect(dockPicture(page)).toHaveClass(/folder-thumb--image/);
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(thumb).toHaveAttribute('data-color', 'purple');
  await expect(cover).toHaveAttribute('src', /^blob:/);
  expect(await looks(serviceWorker)).toEqual([{ u: 'https://img.example/cover.png' }]);

  // 글자·색 with text: the address and this PC's photo go.
  await openEditor(page, music);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('🎵 노래');
  await expect(dockPicture(page).locator('.folder-glyph')).toHaveText('🎵 노래');
  await expect(dockPicture(page)).not.toHaveClass(/folder-thumb--image/);
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(tile.locator('.folder-glyph')).toHaveText('🎵 노래');
  await expect(cover).toHaveCount(0);
  await expect.poll(() => looks(serviceWorker)).toEqual([{ t: '🎵 노래' }]);
  await expect(thumb).toHaveAttribute('data-color', 'purple');

  // 자동으로: the text, the address, the photo and the color all go; the papers are back.
  await openEditor(page, music);
  await part(page, '자동').click();
  await expect(editor(page).locator('.card-thumb-reset')).toBeEnabled();
  await editor(page).locator('.card-thumb-reset').click();
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(tile.locator('.folder-glyph')).toHaveCount(0);
  await expect(tile.locator('.folder-papers')).toBeVisible();
  await expect(thumb).not.toHaveAttribute('data-color', /./);
  await expect.poll(() => synced(serviceWorker)).toEqual({});

  // An image that does not come in: the folder looks as without it (its papers).
  await openEditor(page, music);
  await part(page, '이미지').click();
  await editor(page).locator('.card-thumb-url').fill('https://img.example/missing.png');
  await editor(page).locator('.card-thumb-apply').click();
  await expect(cover).toHaveCount(0);
  await expect(thumb).not.toHaveClass(/folder-thumb--image/);
  await expect(tile.locator('.folder-papers')).toBeVisible();

  // storage.sync full (its items): text and a color for a folder without a look change nothing, its
  // color neither (the text's new item is checked before the color is written), as the status says.
  await openEditor(page, music);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-swatch[data-color="teal"]').click();
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect.poll(async () => (await synced(serviceWorker)).fc).toBeDefined();
  await serviceWorker.evaluate(async () => {
    const items = Object.keys(await chrome.storage.sync.get(null)).length;
    // As many as the tags leave to thumbnails and looks (MAX_ITEMS less TAG_ITEMS_RESERVED).
    await chrome.storage.sync.set(Object.fromEntries(Array.from({ length: 496 - items }, (_, i) => [`full${i}`, 1])));
  });
  const full = await synced(serviceWorker);
  await openEditor(page, study);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('꽉');
  await editor(page).locator('.card-thumb-swatch[data-color="red"]').click();
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(page.locator('#status')).toHaveText('썸네일을 바꾸지 못했습니다: 썸네일을 저장할 공간이 없습니다.');
  expect(await synced(serviceWorker)).toEqual(full);
  await expect(galleryTile(page, study).locator('.folder-thumb')).not.toHaveAttribute('data-color', /./);
  await expect(galleryTile(page, study).locator('.folder-glyph')).toHaveCount(0);
});

test('a folder window’s folder is edited in the dock; the edit ends when the dock moves on', async ({ context, extensionId, serviceWorker }) => {
  await serveImages(context);
  const { study, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await galleryTile(page, study).locator('.folder-open').dblclick();
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await expect(page.locator('#dock .dock-action > span')).toHaveText(['이름 바꾸기', '폴더 설정', '폴더로 옮기기', '지우기', '창 닫기']);
  await page.locator('#dock .dock-action[data-action="thumb"]').click();
  await expect(page.locator('#dock-editor .card-thumb-editor')).toBeVisible();
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await expect(page.locator('#dock-title')).toHaveText('공부');
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('창');
  await expect(dockPicture(page).locator('.folder-glyph')).toHaveText('창');
  await editor(page).locator('.card-thumb-swatch[data-color="green"]').click();
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(page.locator('#dock .dock-action[data-action="thumb"]')).toBeFocused();
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await expect(dockPicture(page).locator('.folder-glyph')).toHaveText('창');
  await expect(page.locator('#folder-window')).toHaveAttribute('data-color', 'green');
  await expect(galleryTile(page, study).locator('.folder-glyph')).toHaveText('창');

  // Another tile chosen meanwhile: the edit ends, dropping what was not applied.
  await page.locator('#dock .dock-action[data-action="thumb"]').click();
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('딴것');
  await galleryTile(page, music).locator('.folder-open').click();
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(page.locator('#dock-title')).toHaveText('음악');
  await expect(galleryTile(page, study).locator('.folder-glyph')).toHaveText('창');
  // So does a folder opened inside the window (the dock moves on to it).
  await page.locator('#folder-window .folder-window-header').click({ position: { x: 200, y: 15 } });
  await expect(page.locator('#dock-title')).toHaveText('공부');
  await page.locator('#dock .dock-action[data-action="thumb"]').click();
  await expect(page.locator('#dock-editor .card-thumb-editor')).toBeVisible();
  await page.locator('#folder-window .folder-card .folder-open').first().evaluate((button: HTMLElement) => button.click());
  await expect(page.locator('#dock-editor')).toBeHidden();
  expect(await looks(serviceWorker)).toEqual([{ t: '창' }]);

  // The window made narrow (no dock) during the edit: it ends unapplied, and focus, with no tile of
  // the folder to go back to, goes into the window, to its first tile (as when opened by the keyboard).
  await page.locator('#folder-window .folder-window-header').click({ position: { x: 200, y: 15 } });
  await expect(page.locator('#dock-title')).toHaveText('안쪽');
  await page.locator('#dock .dock-action[data-action="thumb"]').click();
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('좁게');
  await page.setViewportSize({ width: 1000, height: 1000 });
  await expect(editor(page)).toHaveCount(0);
  await expect(page.locator('#folder-window .card-link').first()).toBeFocused();
  expect(await looks(serviceWorker)).toEqual([{ t: '창' }]);
});

test('without a dock, the editor floats by the folder tile', async ({ context, extensionId, serviceWorker }) => {
  await serveImages(context);
  const { study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId, { width: 1000, height: 800 });
  await expect(page.locator('#dock')).toBeHidden();
  const tile = galleryTile(page, study);
  await tile.hover();
  await expect(tile.locator('.card-action')).toHaveCount(3);
  await tile.locator('.card-thumb-edit').click();
  const panel = page.locator('.editor-float');
  await expect(panel.locator('.card-thumb-editor')).toBeVisible();
  await expect(panel.locator('.card-thumb-part')).toHaveText(['모양', '자동', '이미지', '글자·색']);
  const box = (await panel.boundingBox())!;
  const at = (await tile.boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(at.y + at.height);
  expect(box.x + box.width).toBeLessThanOrEqual(1000);
  await expect(tile).toHaveClass(/card--editing-apart/);
  // Its own picture shows the text being typed.
  await part(page, '글자·색').click();
  await panel.locator('.card-thumb-text').fill('작게');
  await expect(panel.locator('.card-thumb-look-preview .folder-glyph')).toHaveText('작게');
  await expect(tile.locator('.folder-glyph')).toHaveCount(0);
  await panel.locator('.card-thumb-swatch[data-color="blue"]').click();
  await panel.locator('.card-thumb-look-apply').click();
  await expect(panel).toHaveCount(0);
  await expect(tile.locator('.card-thumb-edit')).toBeFocused();
  await expect(tile.locator('.folder-glyph')).toHaveText('작게');
  await expect(tile.locator('.folder-thumb')).toHaveAttribute('data-color', 'blue');
  // A press outside closes it without a change.
  await tile.hover();
  await tile.locator('.card-thumb-edit').click();
  await expect(panel).toBeVisible();
  await page.mouse.click(500, 780);
  await expect(panel).toHaveCount(0);
});

test('looks follow the folder: from another PC at once, renamed or moved, unknown values left alone', async ({ context, extensionId, serviceWorker }) => {
  await serveImages(context);
  const { study, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await openEditor(page, music);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('노래');
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect.poll(() => looks(serviceWorker)).toEqual([{ t: '노래' }]);
  const key = Object.keys(await synced(serviceWorker))[0]!;
  expect(key).toMatch(/^fl\.[0-9a-f]{8}$/);

  // Another PC sets an image address: shown at once.
  await serviceWorker.evaluate((key) => chrome.storage.sync.set({ [key]: { u: 'https://img.example/cover.png' } }), key);
  await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveClass(/folder-thumb--image/);
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveCount(0);
  // A value this version cannot read (a later version's): the papers, the value left as it is.
  await serviceWorker.evaluate((key) => chrome.storage.sync.set({ [key]: { s: 'star' } }), key);
  await expect(galleryTile(page, music).locator('.folder-papers')).toBeVisible();
  await expect(galleryTile(page, music).locator('.folder-cover')).toHaveCount(0);
  await page.waitForTimeout(300);
  expect(await synced(serviceWorker)).toEqual({ [key]: { s: 'star' } });
  // Back to text, with a color.
  await serviceWorker.evaluate((key) => chrome.storage.sync.set({ [key]: { t: '노래' }, fc: { [key.slice(3)]: 'pink' } }), key);
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('노래');
  await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');

  // Renamed: the look and the color follow it to its new key.
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: 'Music' }), music);
  await expect(galleryTile(page, music).locator('.card-title')).toHaveText('Music');
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('노래');
  await expect.poll(async () => Object.keys(await synced(serviceWorker)).filter((name) => name.startsWith('fl.'))).not.toEqual([key]);
  const renamed = await synced(serviceWorker);
  expect(Object.values(renamed).filter((value) => (value as { t?: string }).t === '노래')).toHaveLength(1);
  expect(Object.values(renamed.fc as Record<string, string>)).toEqual(['pink']);
  // A photo, kept under its id on this PC, follows it too.
  await openEditor(page, music);
  await editor(page).locator('.card-thumb-part', { hasText: '이미지' }).click();
  await editor(page).locator('.card-thumb-file').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: solidPng(200, 100, [30, 200, 90]) });
  await expect(galleryTile(page, music).locator('.folder-cover')).toHaveAttribute('src', /^blob:/);
  // Moved into 공부: in its window, as it was; on 공부's tile, a paper in its color only.
  await serviceWorker.evaluate(([id, into]) => chrome.bookmarks.move(id!, { parentId: into }), [music, study]);
  await expect(galleryTile(page, music)).toHaveCount(0);
  const paper = galleryTile(page, study).locator('.folder-paper--folder').last();
  await expect(paper).toHaveAttribute('data-color', 'pink');
  await expect(paper.locator('img, .folder-glyph')).toHaveCount(0);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await galleryTile(page, study).locator('.folder-open').dblclick();
  const moved = folderTile(page.locator('#folder-window'), music);
  await expect(moved.locator('.folder-cover')).toHaveAttribute('src', /^blob:/);
  await expect(moved.locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
  // Kept after a reload: one look, one color.
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  const after = await synced(serviceWorker);
  expect(Object.keys(after).filter((name) => name.startsWith('fl.'))).toHaveLength(1);
  expect(Object.values(after).filter((value) => (value as { t?: string }).t === '노래')).toHaveLength(1);

  // A folder whose only value this version cannot read carries it too, as it is, when renamed.
  await serviceWorker.evaluate(async () => {
    const top = await chrome.bookmarks.create({ parentId: '1', title: '나중' });
    await chrome.bookmarks.create({ parentId: top.id, title: 'L1', url: 'https://l1.example/' });
  });
  await expect(page.locator('#cards .folder-card .card-title', { hasText: '나중' })).toBeVisible();
  const odd = (await synced(serviceWorker)) as Record<string, unknown>;
  const later = await page.evaluate(() => {
    // The key a folder of the bookmark bar named 나중 has (folder-colors.ts folderKey: FNV-1a of its place).
    let hash = 0x811c9dc5;
    for (const unit of new TextEncoder().encode(JSON.stringify(['0', '나중']))) {
      hash ^= unit;
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return `fl.${hash.toString(16).padStart(8, '0')}`;
  });
  await serviceWorker.evaluate((item) => chrome.storage.sync.set({ [item]: { s: 'later' } }), later);
  // Seen by a load with it (as each load notes which folders have one).
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await serviceWorker.evaluate(async () => {
    const [found] = await chrome.bookmarks.search({ title: '나중' });
    await chrome.bookmarks.update(found!.id, { title: '나중에' });
  });
  await expect(page.locator('#cards .folder-card .card-title', { hasText: '나중에' })).toBeVisible();
  await expect.poll(async () => Object.keys(await synced(serviceWorker))).not.toContain(later);
  const carried = Object.entries(await synced(serviceWorker)).filter(([name]) => !(name in odd) && name !== later);
  expect(carried).toEqual([[expect.stringMatching(/^fl\.[0-9a-f]{8}$/), { s: 'later' }]]);
});

test('a carrying over one store fails is tried again at the next load, though the other moved and changes came meanwhile', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { study, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  // 음악 with text ("fl") and a color ("fc").
  await openEditor(page, music);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('노래');
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect.poll(() => looks(serviceWorker)).toEqual([{ t: '노래' }]);
  const first = Object.keys(await synced(serviceWorker))[0]!.slice(3);
  await serviceWorker.evaluate((key) => chrome.storage.sync.set({ fc: { [key]: 'pink' } }), first);
  await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
  /**
   * What this PC keeps of the folders with a look ("folderLookIds") or a color (057's "folderColorIds"),
   * one record per store: folder `id`'s key.
   */
  const kept = (id = music, item = 'folderLookIds') =>
    serviceWorker.evaluate(
      async ([id, item]) => ((await chrome.storage.local.get(item!))[item!] as Record<string, string> | undefined)?.[id!],
      [id, item],
    );
  await expect.poll(() => kept()).toBe(first);
  await expect.poll(() => kept(music, 'folderColorIds')).toBe(first);
  type SyncSet = (items: Record<string, unknown>) => Promise<void>;
  /**
   * Writes to storage.sync on this page of the items starting with `prefix`: failing, a second late,
   * failing a second late, or as they are (also once the page is opened again).
   */
  const writes = (how: 'fail' | 'slow' | 'slowFail' | 'normal', prefix = 'fl.') =>
    page.evaluate(
      ([how, prefix]) => {
        const sync = chrome.storage.sync as unknown as { set: SyncSet; plainSet?: SyncSet };
        const set = (sync.plainSet ??= sync.set.bind(sync));
        sync.set = (items) => {
          if (how === 'normal' || !Object.keys(items).some((item) => item.startsWith(prefix!))) return set(items);
          if (how === 'fail') return Promise.reject(new Error('막힘'));
          const late = new Promise((done) => setTimeout(done, 1000));
          return how === 'slow' ? late.then(() => set(items)) : late.then(() => Promise.reject(new Error('막힘')));
        };
      },
      [how, prefix] as const,
    );
  const rename = (title: string, id = music) => serviceWorker.evaluate(([id, title]) => chrome.bookmarks.update(id!, { title }), [id, title]);
  const failed = page.locator('#status', { hasText: '폴더의 색과 썸네일을 새 자리로 옮기지 못했습니다: 막힘' });
  /** Applies text `text` to folder `id` in the dock. */
  const apply = async (id: string, text: string) => {
    await openEditor(page, id);
    await part(page, '글자·색').click();
    await editor(page).locator('.card-thumb-text').fill(text);
    await editor(page).locator('.card-thumb-look-apply').click();
    await expect(galleryTile(page, id).locator('.folder-glyph')).toHaveText(text);
  };

  for (const [prefix, title, item] of [
    ['fl.', 'Music', 'folderLookIds'],
    ['fc', '음악 모음', 'folderColorIds'],
  ] as const) {
    const before = (await kept())!;
    await writes('fail', prefix);
    await rename(title);
    await expect(failed).toBeVisible();
    // The other store moved; a change after it (another PC's look for a folder not here) changes nothing
    // kept of the store that failed.
    await serviceWorker.evaluate(() => chrome.storage.sync.set({ 'fl.00000000': { t: '남' } }));
    await page.waitForTimeout(300);
    expect(await kept(music, item)).toBe(before);
    // Opened again (writes work): carried over now, both of them.
    await page.reload();
    await expect(page.locator('body[data-ready="true"]')).toBeVisible();
    await expect(galleryTile(page, music).locator('.card-title')).toHaveText(title);
    await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('노래');
    await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
    await expect.poll(() => kept(music, item)).not.toBe(before);
    const now = (await kept())!;
    expect(await kept(music, 'folderColorIds')).toBe(now);
    const after = await synced(serviceWorker);
    expect(after[`fl.${now}`]).toEqual({ t: '노래' });
    expect(after[`fl.${before}`]).toBeUndefined();
    expect(after.fc).toEqual({ [now]: 'pink' });
  }

  // After a failure, a look applied here to the folder left to carry (음악) stands: what was left under its
  // old key is not carried over it (it stays there, as a deleted folder's).
  const left = (await kept())!;
  await writes('fail');
  await rename('음악');
  await expect(failed).toBeVisible();
  await writes('normal');
  await apply(music, '가');
  await expect.poll(() => kept()).not.toBe(left);
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('가');
  const settled = await synced(serviceWorker);
  expect(settled[`fl.${await kept()}`]).toEqual({ t: '가' });
  expect(settled[`fl.${left}`]).toEqual({ t: '노래' });

  // While a carrying is left to do, a look applied to another folder (공부) is kept as any other: it goes
  // with the folder when it is renamed (and 음악's is carried at that load).
  await writes('fail');
  await rename('Music');
  await expect(failed).toBeVisible();
  await writes('normal');
  await apply(study, '책');
  await rename('공부2', study);
  await expect(galleryTile(page, study).locator('.card-title')).toHaveText('공부2');
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(galleryTile(page, study).locator('.folder-glyph')).toHaveText('책');
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('가');
  const both = await synced(serviceWorker);
  expect(both[`fl.${await kept(study)}`]).toEqual({ t: '책' });
  expect(both[`fl.${await kept()}`]).toEqual({ t: '가' });

  // Names swapped (in one go) while looks cannot be written: the colors are swapped at once, and the
  // looks once the page is opened again, each folder's to it (the colors not swapped back).
  const swap = (names: readonly [string, string]) =>
    serviceWorker.evaluate(
      async ([music, study, [musicName, studyName]]) => {
        await chrome.bookmarks.update(music!, { title: '잠깐' });
        await chrome.bookmarks.update(study!, { title: studyName });
        await chrome.bookmarks.update(music!, { title: musicName });
      },
      [music, study, names] as const,
    );
  await writes('fail');
  await swap(['공부2', 'Music']);
  await expect(failed).toBeVisible();
  await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(galleryTile(page, music).locator('.card-title')).toHaveText('공부2');
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('가');
  await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
  await expect(galleryTile(page, study).locator('.folder-glyph')).toHaveText('책');
  await expect(galleryTile(page, study).locator('.folder-thumb')).not.toHaveAttribute('data-color', /./);

  // Swapped back while looks cannot be written, and then a look applied to 음악 (where 공부's text was
  // left to carry): it stands, and 공부's is not carried over it (what was under that key is 음악's now).
  await writes('fail');
  await swap(['Music', '공부2']);
  await expect(failed).toBeVisible();
  await writes('normal');
  await apply(music, '다');
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('다');
  await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
  await expect(galleryTile(page, study).locator('.folder-glyph')).not.toHaveText('다');
  expect((await looks(serviceWorker)).filter((look) => (look as { t?: string }).t === '다')).toHaveLength(1);

  // Renamed again while the last carrying is still being written (a slow storage): carried on.
  await writes('slow');
  await rename('음악');
  await page.waitForTimeout(300);
  await rename('Musik');
  await expect(galleryTile(page, music).locator('.card-title')).toHaveText('Musik');
  await expect
    .poll(async () => (await synced(serviceWorker))[`fl.${await kept()}`], { timeout: 10_000 })
    .toEqual({ t: '다' });
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('다');
  expect((await looks(serviceWorker)).filter((look) => (look as { t?: string }).t === '다')).toHaveLength(1);

  // Renamed again while the last carrying is being written, and both fail late: the look is carried
  // once the page is opened again (the color, written at once, already is), none left on the way.
  await writes('slowFail');
  await rename('Music');
  await page.waitForTimeout(300);
  await rename('Musik2');
  await expect(galleryTile(page, music).locator('.card-title')).toHaveText('Musik2');
  await expect(failed).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(1500);
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('다');
  await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
  await expect.poll(() => kept()).toBe(await kept(music, 'folderColorIds'));
  const last = await synced(serviceWorker);
  expect(last[`fl.${await kept()}`]).toEqual({ t: '다' });
  expect((await looks(serviceWorker)).filter((look) => (look as { t?: string }).t === '다')).toHaveLength(1);

  // 글자·색 whose color cannot be written: the text applied with it goes back as it was stored.
  await writes('fail', 'fc');
  await openEditor(page, music);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('마');
  await editor(page).locator('.card-thumb-swatch').nth(1).click();
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(page.locator('#status')).toHaveText('썸네일을 바꾸지 못했습니다: 막힘');
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('다');
  await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
  expect((await synced(serviceWorker))[`fl.${await kept()}`]).toEqual({ t: '다' });

  // 공부's carrying fails; 음악, renamed to 공부's old name, shows what was left there. No text and a color
  // applied to it, the color not written: nothing changed, and 공부's look is carried at the next load.
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  const studyText = (await galleryTile(page, study).locator('.folder-glyph').textContent())!;
  await writes('fail');
  await rename('공부9', study);
  await expect(failed).toBeVisible();
  await rename('공부2');
  await expect(galleryTile(page, music).locator('.card-title')).toHaveText('공부2');
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText(studyText);
  await writes('fail', 'fc');
  await openEditor(page, music);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('');
  await editor(page).locator('.card-thumb-swatch').nth(1).click();
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(page.locator('#status')).toHaveText('썸네일을 바꾸지 못했습니다: 막힘');
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(galleryTile(page, study).locator('.card-title')).toHaveText('공부9');
  await expect(galleryTile(page, study).locator('.folder-glyph')).toHaveText(studyText);
  await expect(galleryTile(page, music).locator('.folder-glyph')).toHaveText('다');
});

test('the settings no longer choose a shape for every folder: a folder without one of its own is drawn in 기본 (069)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { study } = await seed(serviceWorker);
  const page = await context.newPage();
  // A shape chosen for every folder before 069 is left as it was, and not read.
  await page.addInitScript(() => localStorage.setItem('gallery.folderShape', 'box'));
  await openGallery(page, extensionId);
  await page.locator('#palette-button').click();
  await expect(page.locator('#palette')).toBeVisible();
  await expect(page.locator('#palette .folder-shape-icon')).toHaveCount(0);
  await expect(page.locator('#palette-shapes')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(galleryTile(page, study).locator('.folder-thumb')).toHaveAttribute('data-shape', 'classic');
  await expect(galleryTile(page, study).locator('.folder-paper--folder')).toHaveAttribute('data-shape', 'classic');
  await expect(galleryTile(page, study).locator('.card-thumb-edit')).toHaveAttribute('aria-label', '폴더 설정: 공부');
});

test('every shape fits in every view, the dock and the window, with text, an image, a color or its papers', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serveImages(context);
  const { study, music } = await seed(serviceWorker);
  const bar = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', title: '그림' })).id);
  await serviceWorker.evaluate((id) => chrome.bookmarks.create({ parentId: id, title: 'P1', url: 'https://p1.example/' }), bar);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  // 공부: 12 characters; 음악: an emoji and letters, in a color; 그림: an image.
  await openEditor(page, study);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('가나다라마바사아자차카타');
  await editor(page).locator('.card-thumb-look-apply').click();
  await openEditor(page, music);
  await part(page, '글자·색').click();
  await editor(page).locator('.card-thumb-text').fill('🎵 Music');
  await editor(page).locator('.card-thumb-swatch[data-color="yellow"]').click();
  await editor(page).locator('.card-thumb-look-apply').click();
  await openEditor(page, bar);
  await part(page, '이미지').click();
  await editor(page).locator('.card-thumb-url').fill('https://img.example/cover.png');
  await editor(page).locator('.card-thumb-apply').click();
  await expect(galleryTile(page, bar).locator('.folder-thumb')).toHaveClass(/folder-thumb--image/);
  /** The three folders in `shape`, of their own (069), drawn so. */
  const shapeAll = async (shape: string) => {
    await giveShape(serviceWorker, [study, music, bar], shape);
    for (const id of [study, music, bar]) await expect(galleryTile(page, id).locator('.folder-thumb')).toHaveAttribute('data-shape', shape);
  };

  /** Whether the text of each folder's glyph and its cover lie inside its picture (1px of rounding). */
  const fits = (scope: Locator) =>
    scope.evaluateAll((thumbs) =>
      thumbs.every((thumb) => {
        const outer = thumb.getBoundingClientRect();
        const inside = (box: DOMRect) =>
          box.width > 0 && box.left >= outer.left - 1 && box.right <= outer.right + 1 && box.top >= outer.top - 1 && box.bottom <= outer.bottom + 1;
        const glyph = thumb.querySelector('.folder-glyph');
        const cover = thumb.querySelector('.folder-cover');
        let ok = true;
        if (glyph && getComputedStyle(glyph).display !== 'none') {
          const range = document.createRange();
          range.selectNodeContents(glyph);
          ok &&= inside(range.getBoundingClientRect());
        }
        if (cover && getComputedStyle(cover).display !== 'none') ok &&= inside(cover.getBoundingClientRect());
        return ok;
      }),
    );
  /**
   * Whether each folder with text or an image (no papers) still shows as a folder, not as a bookmark's
   * picture (069): in 기본 its tab shows, and in 카드 the cards behind it, also inside the dock's preview,
   * which cuts off what is above it (`room`); in 격자 the mark of four squares; 캡슐 is a capsule.
   */
  const showsFolder = async (scope: Locator, shape: string, room?: Locator) => {
    const top = room ? (await room.boundingBox())!.y : null;
    return scope.evaluateAll(
      (thumbs, [shape, top]) =>
        thumbs
          .filter((thumb) => /folder-thumb--(glyph|image)/.test(thumb.className))
          .every((thumb) => {
            if (shape === 'classic' || shape === 'stack') {
              const tab = getComputedStyle(thumb, '::before');
              const height = parseFloat(tab.height);
              return tab.display !== 'none' && height >= 4 && (top === null || thumb.getBoundingClientRect().top - height >= (top as number) - 1);
            }
            const before = getComputedStyle(thumb, '::before');
            if (shape === 'grid') return before.display !== 'none' && parseFloat(before.width) >= 8;
            if (shape === 'bubble') return parseFloat(getComputedStyle(thumb).borderTopLeftRadius) >= thumb.getBoundingClientRect().height / 2 - 1;
            return false;
          }),
      [shape, top] as const,
    );
  };
  for (const theme of ['dark', 'light']) {
    await chooseTheme(page, theme);
    for (const shape of SHAPES) {
      await shapeAll(shape);
      for (const view of ['small', 'medium', 'large', 'list']) {
        await page.locator('#view').selectOption(view);
        await expect(galleryTile(page, bar).locator('.folder-thumb')).toHaveClass(/folder-thumb--image/);
        expect(await fits(page.locator('#cards .folder-thumb')), `${theme} ${shape} ${view}`).toBe(true);
        expect(await showsFolder(page.locator('#cards .folder-thumb'), shape), `${theme} ${shape} ${view} a folder`).toBe(true);
      }
      // The dock, for each.
      for (const id of [study, music, bar]) {
        await galleryTile(page, id).locator('.folder-open').focus();
        await expect(dockPicture(page)).toHaveClass(id === bar ? /folder-thumb--image/ : /folder-thumb--glyph/);
        expect(await fits(dockPicture(page)), `${theme} ${shape} dock ${id}`).toBe(true);
        expect(await showsFolder(dockPicture(page), shape, page.locator('#dock-preview')), `${theme} ${shape} dock ${id} a folder`).toBe(true);
      }
    }
  }

  // In a low dock (045) a folder keeps its proportions (074): its picture, with the room above it for
  // its tab (a small part of it, less in a low dock), is the largest 16:9 box the preview has room for,
  // in the middle, smaller rather than flatter, its text inside it, as large in 카드 as in 기본; with
  // its papers too, and with each shape chosen in 폴더 설정, which draws it on the dock's picture.
  const papers = await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '종이' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'Q1', url: 'https://q1.example/' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'Q2', url: 'https://q2.example/' });
    return folder.id;
  });
  /** Whether the dock's picture is in that box, as the preview is now: how far off, by what. */
  const inBox = async (label: string) => {
    const preview = (await page.locator('#dock-preview').boundingBox())!;
    const picture = (await dockPicture(page).boundingBox())!;
    const tab = await dockPicture(page).evaluate((thumb) => parseFloat(getComputedStyle(thumb).marginTop));
    expect(picture.width / (picture.height + tab), `${label} 16:9`).toBeCloseTo(16 / 9, 1);
    expect(Math.abs(picture.height + tab - preview.height), `${label} as tall as the preview`).toBeLessThan(1);
    expect(Math.abs(picture.x + picture.width / 2 - (preview.x + preview.width / 2)), `${label} in the middle`).toBeLessThan(1);
    expect(tab, `${label} its tab's room`).toBeLessThanOrEqual(preview.height * 0.1);
    expect(await fits(dockPicture(page)), `${label} its text inside`).toBe(true);
    return preview;
  };
  await page.setViewportSize({ width: 1440, height: 560 });
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  const low: number[] = [];
  for (const shape of SHAPES) {
    await giveShape(serviceWorker, [study, music, bar, papers], shape);
    for (const id of [study, music, bar, papers]) {
      await expect(galleryTile(page, id).locator('.folder-thumb')).toHaveAttribute('data-shape', shape);
      await galleryTile(page, id).locator('.folder-open').focus();
      await expect(dockPicture(page)).toHaveAttribute('data-shape', shape);
      expect((await inBox(`low ${shape} ${id}`)).height).toBeLessThan(60);
      if (id === music && (shape === 'classic' || shape === 'stack')) {
        low.push(await dockPicture(page).locator('.folder-glyph').evaluate((glyph) => parseFloat(getComputedStyle(glyph).fontSize)));
      }
    }
  }
  expect(low[1]).toBe(low[0]);
  // 폴더 설정 in a dock less low (where the editor has no picture of its own: windows over 720px high).
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await openEditor(page, papers);
  for (const shape of SHAPES) {
    await editor(page).locator(`.card-thumb-shape-option[data-shape="${shape}"]`).click();
    await expect(dockPicture(page)).toHaveAttribute('data-shape', shape);
    const preview = await inBox(`폴더 설정 ${shape}`);
    expect(preview.height).toBeLessThan((preview.width * 9) / 16 - 10);
  }
  await page.keyboard.press('Escape');
});

test('a shape no longer there (074: 필름, 클립보드, 서랍) is drawn in 기본, and goes when the folder shapes are next written', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { study, music } = await seed(serviceWorker);
  await giveShape(serviceWorker, [study, music], 'film');
  const page = await context.newPage();
  await openGallery(page, extensionId);
  for (const id of [study, music]) await expect(galleryTile(page, id).locator('.folder-thumb')).toHaveAttribute('data-shape', 'classic');
  await openEditor(page, music);
  await expect(editor(page).locator('.card-thumb-shape-option[aria-checked="true"]')).toHaveText('기본');
  await editor(page).locator('.card-thumb-shape-option', { hasText: '카드' }).click();
  await editor(page).locator('.card-thumb-shape-apply').click();
  await expect(galleryTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-shape', 'stack');
  await expect(galleryTile(page, study).locator('.folder-thumb')).toHaveAttribute('data-shape', 'classic');
  await expect
    .poll(() => serviceWorker.evaluate(async () => Object.values(((await chrome.storage.sync.get('fs')).fs ?? {}) as Record<string, string>)))
    .toEqual(['stack']);
});

test('a folder’s thumbnail and the shapes in English', async ({ context, extensionId, serviceWorker }) => {
  const { study } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('gallery.language', 'en'));
  await openGallery(page, extensionId);
  await galleryTile(page, study).locator('.folder-open').focus();
  await expect(page.locator('#dock .dock-action > span')).toHaveText(['Open', 'Rename', 'Folder settings', 'Move to folder', 'Delete']);
  await expect(galleryTile(page, study).locator('.card-thumb-edit')).toHaveAttribute('aria-label', 'Folder settings: 공부');
  await dockButton(page, 'Folder settings').click();
  await expect(editor(page).locator('.editor-title')).toHaveText('Folder settings');
  await expect(editor(page).locator('.card-thumb-part')).toHaveText(['Shape', 'Automatic', 'Image', 'Text & color']);
  await expect(editor(page).locator('.card-thumb-about')).toHaveText('The folder shows its first items as papers.');
  await part(page, 'Text & color').click();
  await expect(editor(page).locator('.card-thumb-swatches')).toHaveAttribute('aria-label', 'Folder color');
  await expect(editor(page).locator('.card-thumb-swatch').first()).toHaveAttribute('aria-label', 'Default (by name)');
  await part(page, 'Shape').click();
  await expect(editor(page).locator('.card-thumb-shapes')).toHaveAttribute('aria-label', 'This folder’s shape');
  await expect(editor(page).locator('.card-thumb-shape-option')).toHaveText(['Classic', 'Cards', 'Grid', 'Capsule']);
  await page.keyboard.press('Escape');
});

test('a folder has a shape of its own, chosen in its 폴더 설정: synced, carried along when renamed, the others in 기본 (067, 069)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { study, inner, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const shapeOf = (id: string) => galleryTile(page, id).locator('.folder-thumb');
  const shapesSynced = () => serviceWorker.evaluate(async () => Object.values(((await chrome.storage.sync.get('fs')).fs ?? {}) as Record<string, string>));
  await openEditor(page, study);
  await expect(part(page, '모양')).toHaveAttribute('aria-selected', 'true');
  const options = editor(page).locator('.card-thumb-shape-option');
  await expect(options).toHaveText(['기본', '카드', '격자', '캡슐']);
  await expect(options.locator('.folder-shape-icon')).toHaveCount(4);
  await expect(editor(page).locator('.card-thumb-shape-option[aria-checked="true"]')).toHaveText('기본');
  // Shown on the dock's picture while chosen (by the arrow keys too), drawn again with as many places
  // as the shape has: 공부 has S1 and 안쪽, so 격자's other two places are empty, as is 카드's third card.
  await options.nth(2).click();
  await expect(dockPicture(page)).toHaveAttribute('data-shape', 'grid');
  await expect(dockPicture(page).locator('.folder-paper')).toHaveCount(4);
  await expect(dockPicture(page).locator('.folder-paper--empty')).toHaveCount(2);
  await expect(shapeOf(study)).toHaveAttribute('data-shape', 'classic');
  await page.keyboard.press('ArrowLeft');
  await expect(dockPicture(page)).toHaveAttribute('data-shape', 'stack');
  await expect(dockPicture(page).locator('.folder-paper')).toHaveCount(3);
  await expect(dockPicture(page).locator('.folder-paper--empty')).toHaveCount(1);
  await page.keyboard.press('ArrowRight');
  await editor(page).locator('.card-thumb-shape-apply').click();
  await expect(editor(page)).toHaveCount(0);
  await expect(shapeOf(study)).toHaveAttribute('data-shape', 'grid');
  await expect(shapeOf(study).locator('.folder-paper')).toHaveCount(4);
  await expect(shapeOf(music)).toHaveAttribute('data-shape', 'classic');
  expect(await shapesSynced()).toEqual(['grid']);

  // Renamed (here, or on another PC: Chrome's bookmarks), the folder keeps it.
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: '공부 노트' }), study);
  await expect(galleryTile(page, study).locator('.folder-name')).toHaveText('공부 노트');
  await expect(shapeOf(study)).toHaveAttribute('data-shape', 'grid');
  await expect.poll(shapesSynced).toEqual(['grid']);

  // 기본: its own goes.
  await openEditor(page, study);
  await expect(editor(page).locator('.card-thumb-shape-option[aria-checked="true"]')).toHaveText('격자');
  await options.first().click();
  await expect(dockPicture(page)).toHaveAttribute('data-shape', 'classic');
  await editor(page).locator('.card-thumb-shape-apply').click();
  await expect(shapeOf(study)).toHaveAttribute('data-shape', 'classic');
  await expect.poll(shapesSynced).toEqual([]);

  // A folder inside, in a place: its color with a folder's mark, whatever its own shape.
  await giveShape(serviceWorker, [study, inner], 'grid');
  await expect(shapeOf(study)).toHaveAttribute('data-shape', 'grid');
  const place = shapeOf(study).locator('.folder-paper--folder');
  await expect(place).toHaveAttribute('data-shape', 'grid');
  expect(await place.evaluate((paper) => getComputedStyle(paper, '::before').display)).toBe('block');
});
