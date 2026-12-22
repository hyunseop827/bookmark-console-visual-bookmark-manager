// Editing in the dock (063): a bookmark's tags and thumbnail are edited in the dock while it shows (a
// window wider than 1000px), from its button or the tile's; thumbnails take typed text and a color
// too (synced as the image address is); without a dock, the thumbnail editor floats by its tile.
import type { Locator, Page, Worker } from '@playwright/test';
import { blockInternet, chooseTheme, expect, fakePermissions, installModule, placeFolderWindow, test } from './fixtures';
import { solidPng } from './png';

async function openGallery(page: Page, extensionId: string, size = { width: 1440, height: 1000 }) {
  await page.setViewportSize(size);
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** Bookmarks in the bookmark bar, in order: [title, url] (a folder: [title, [[title, url]...]]). */
async function seed(worker: Worker, entries: [string, string | [string, string][]][]) {
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
  await worker.evaluate(async (entries) => {
    for (const [title, content] of entries) {
      if (typeof content === 'string') {
        await chrome.bookmarks.create({ parentId: '1', title, url: content });
        continue;
      }
      const folder = await chrome.bookmarks.create({ parentId: '1', title });
      for (const [inner, url] of content) await chrome.bookmarks.create({ parentId: folder.id, title: inner, url });
    }
  }, entries);
}

/** The URL key of `url` (url-key.ts), as the gallery computes it. */
function keyOf(worker: Worker, url: string): Promise<string> {
  return worker.evaluate((target) => (globalThis as unknown as { urlKeyModule: { urlKey(url: string): Promise<string> } }).urlKeyModule.urlKey(target), url);
}

/** Thumbnails kept in storage.sync (th.*), as another PC would read them. */
function synced(worker: Worker) {
  return worker.evaluate(async () => Object.fromEntries(Object.entries(await chrome.storage.sync.get(null)).filter(([key]) => key.startsWith('th.'))));
}

const tile = (page: Page, title: string) =>
  page.locator('#cards').locator('.card, .folder-card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });

/** Chooses the tile (a first press only chooses it): the dock shows it. */
async function choose(page: Page, title: string) {
  await tile(page, title).locator('.card-link, .folder-open').first().click();
  await expect(page.locator('#dock-title')).toHaveText(title);
}

const dockButton = (page: Page, label: string) => page.locator('#dock-actions .dock-action', { hasText: label });
const dockEditor = (page: Page) => page.locator('#dock-editor');
const tagInput = (page: Page) => page.locator('#dock-editor .card-tags-form-input');
const thumbEditor = (page: Page) => page.locator('.card-thumb-editor');
const part = (page: Page, label: string) => thumbEditor(page).locator('.card-thumb-part', { hasText: label });
const hue = (thumb: Locator) => thumb.evaluate((element: HTMLElement) => element.style.getPropertyValue('--hue'));

/** Whether `inner`'s box lies inside `outer`'s (1px of rounding allowed). */
async function inside(inner: Locator, outer: Locator) {
  const a = (await inner.boundingBox())!;
  const b = (await outer.boundingBox())!;
  return a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.width <= b.x + b.width + 1 && a.y + a.height <= b.y + b.height + 1;
}

test('tags are edited in the dock from its button or the tile’s: chips, suggestions and limits, saved and shown at once, and closing', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    ['A', 'https://a.example/'],
    ['B', 'https://b.example/'],
    ['C', 'https://c.example/'],
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  // Tags in use, to be offered.
  await choose(page, 'B');
  await dockButton(page, '태그').click();
  await tagInput(page).fill('힙합 재즈 ');
  await tagInput(page).press('Enter');
  await expect(dockEditor(page)).toBeHidden();

  await choose(page, 'A');
  await dockButton(page, '태그').click();
  // In the dock, in the place of its buttons; its picture, name and address stay; the tile keeps its
  // text, marked only as the chosen one, and is locked.
  await expect(dockEditor(page)).toBeVisible();
  await expect(page.locator('#dock-actions')).toBeHidden();
  await expect(dockEditor(page).locator('.editor-title')).toHaveText('태그 편집');
  await expect(dockEditor(page).locator('.editor-done')).toHaveText('완료');
  await expect(tagInput(page)).toBeFocused();
  await expect(page.locator('#dock-preview .dock-picture')).toBeVisible();
  await expect(page.locator('#dock-title')).toHaveText('A');
  await expect(page.locator('#dock-sub')).toHaveText('a.example');
  await expect(tile(page, 'A')).toHaveClass(/tile--selected/);
  await expect(tile(page, 'A')).toHaveClass(/card--editing-apart/);
  await expect(tile(page, 'A')).not.toHaveClass(/card--editing(\s|$)/);
  await expect(tile(page, 'A').locator('.card-title')).toBeVisible();
  await expect(tile(page, 'A').locator('.card-tags-edit')).toBeDisabled();
  await expect(page.locator('#cards .card-tags-form')).toHaveCount(0);
  expect(await inside(dockEditor(page), page.locator('#dock'))).toBe(true);

  // Suggestions, whole (the dock is wide); Tab takes one. Each change is saved and shows on the tile
  // and in the dock's tag row at once.
  const offered = dockEditor(page).locator('.card-tags-suggestion');
  await expect(offered).toHaveText(['#재즈', '#힙합']);
  for (const option of await offered.all()) expect(await inside(option, page.locator('#dock'))).toBe(true);
  await tagInput(page).fill('재');
  await expect(offered).toHaveText(['#재즈']);
  await tagInput(page).press('Tab');
  await expect(dockEditor(page).locator('.card-tags-form-chip > span')).toHaveText(['#재즈']);
  await expect(tile(page, 'A').locator('.card-tag')).toHaveText(['#재즈']);
  await expect(page.locator('#dock-tags .dock-tag')).toHaveText(['#재즈']);
  await tagInput(page).fill('공부 ');
  await expect(tile(page, 'A').locator('.card-tag')).toHaveText(['#재즈', '#공부']);
  await expect(page.locator('#dock-tags .dock-tag')).toHaveText(['#재즈', '#공부']);
  // × removes a chip and keeps the field focused.
  await dockEditor(page).locator('.card-tags-form-remove').last().click();
  await expect(tile(page, 'A').locator('.card-tag')).toHaveText(['#재즈']);
  await expect(tagInput(page)).toBeFocused();
  // The limits and their bubble, under the box in the dock: the heading and 완료 stay in sight.
  await tagInput(page).fill(`${'x'.repeat(26)} `);
  const bubble = dockEditor(page).locator('.card-tags-bubble');
  await expect(bubble).toHaveText('태그는 25자까지 붙일 수 있습니다.');
  const field = (await dockEditor(page).locator('.card-tags-form-field').boundingBox())!;
  expect((await bubble.boundingBox())!.y).toBeGreaterThanOrEqual(field.y + field.height);
  const head = (await dockEditor(page).locator('.editor-head').boundingBox())!;
  expect(head.y + head.height).toBeLessThanOrEqual(field.y);
  expect(await inside(bubble, page.locator('#dock'))).toBe(true);
  await tagInput(page).fill('t1 t2 t3 t4 t5 t6 t7 t8 t9 t10 ');
  await expect(bubble).toHaveText('태그는 10개까지 붙일 수 있습니다.');
  await expect(dockEditor(page).locator('.card-tags-form-chip')).toHaveCount(10);

  // Enter in the empty field closes it: the dock's buttons are back, focus on the one that opened it.
  await tagInput(page).fill('');
  await tagInput(page).press('Enter');
  await expect(dockEditor(page)).toBeHidden();
  await expect(page.locator('#dock-actions')).toBeVisible();
  await expect(dockButton(page, '태그')).toBeFocused();
  await expect(tile(page, 'A')).not.toHaveClass(/card--editing/);
  await expect(tile(page, 'A').locator('.card-tag')).toHaveCount(10);

  // Escape, and 완료.
  await dockButton(page, '태그').click();
  await tagInput(page).press('Escape');
  await expect(dockEditor(page)).toBeHidden();
  await expect(dockButton(page, '태그')).toBeFocused();
  await dockButton(page, '태그').click();
  await dockEditor(page).locator('.editor-done').click();
  await expect(dockEditor(page)).toBeHidden();
  await expect(dockButton(page, '태그')).toBeFocused();
  // With something changed too, drawn again as the press ends; and again as the keys undo it (080).
  await tagInput(page).waitFor({ state: 'detached' });
  await dockButton(page, '태그').click();
  await dockEditor(page).locator('.card-tags-form-remove').last().click();
  await expect(tile(page, 'A').locator('.card-tag')).toHaveCount(9);
  await dockEditor(page).locator('.editor-done').click();
  await expect(dockEditor(page)).toBeHidden();
  await expect(dockButton(page, '태그')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(page.locator('#status')).toHaveText('되돌렸습니다: ‘A’ 태그 편집');
  await expect(tile(page, 'A').locator('.card-tag')).toHaveCount(10);
  await expect(dockButton(page, '태그')).toBeFocused();
  // 완료 reached by Shift+Tab, then Escape there.
  await dockButton(page, '태그').press('Enter');
  await expect(tagInput(page)).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dockEditor(page).locator('.editor-done')).toBeFocused();
  await expect(dockEditor(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dockEditor(page)).toBeHidden();
  await expect(dockButton(page, '태그')).toBeFocused();
  // Tab past its last control (the field) goes to the browser's own controls: that is leaving it too.
  await dockButton(page, '태그').press('Enter');
  await expect(tagInput(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dockEditor(page)).toBeHidden();
  await expect(page.locator('#dock-actions')).toBeVisible();
  await expect(tile(page, 'A')).not.toHaveClass(/card--editing/);

  // Focus leaving the dock closes it, keeping what was typed; focus stays where it went.
  await dockButton(page, '태그').click();
  await tagInput(page).fill('남은것');
  await page.locator('#search').click();
  await expect(dockEditor(page)).toBeHidden();
  await expect(page.locator('#search')).toBeFocused();
  await expect(tile(page, 'A').locator('.card-tag').last()).toHaveText('#t9');
  await expect(page.locator('#dock-title')).toHaveText('A');

  // From the tile's own button (hidden beside the dock, pressed by a script): in the dock as well. Its
  // button cannot take focus back, so the tile does.
  await choose(page, 'C');
  await tile(page, 'C').locator('.card-tags-edit').dispatchEvent('click');
  await expect(tagInput(page)).toBeFocused();
  await expect(page.locator('#dock-title')).toHaveText('C');
  await tagInput(page).fill('새것 ');
  await expect(tile(page, 'C').locator('.card-tag')).toHaveText(['#새것']);
  await tagInput(page).press('Escape');
  await expect(dockEditor(page)).toBeHidden();
  await expect(tile(page, 'C').locator('.card-link')).toBeFocused();
  // The tag bar follows once the edit ends.
  await expect(page.locator('#tag-bar')).toContainText('#새것');

  // Pressing a dock button whose tile is not chosen yet: the tile's button chooses it for the dock.
  await choose(page, 'A');
  await tile(page, 'B').locator('.card-tags-edit').dispatchEvent('click');
  await expect(page.locator('#dock-title')).toHaveText('B');
  await expect(tagInput(page)).toBeFocused();
  // A tag wider than the dock (25 wide letters) is offered whole, on two lines, inside it.
  await tagInput(page).fill(`${'W'.repeat(25)} `);
  await tagInput(page).press('Escape');
  await choose(page, 'C');
  await dockButton(page, '태그').click();
  await tagInput(page).fill('WW');
  await expect(offered).toHaveText([`#${'W'.repeat(25)}`]);
  expect(await inside(offered.first(), page.locator('#dock'))).toBe(true);
  await tagInput(page).press('Escape');
});

test('the dock’s editor stays in the dock: a low dock scrolls to it', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [['A', 'https://a.example/']]);
  const page = await context.newPage();
  await openGallery(page, extensionId, { width: 1280, height: 560 });
  await choose(page, 'A');
  await dockButton(page, '썸네일').click();
  await part(page, '글자·색').click();
  const item = page.locator('#dock-item');
  expect(await item.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  await thumbEditor(page).locator('.card-thumb-look-apply').scrollIntoViewIfNeeded();
  expect(await inside(thumbEditor(page).locator('.card-thumb-look-apply'), item)).toBe(true);
  // Its picture is small here (or scrolled away): the editor's own, beside the field, shows the look
  // too; the dock's still does, the text inside its low picture.
  await thumbEditor(page).locator('.card-thumb-text').fill('낮음');
  await expect(thumbEditor(page).locator('.card-thumb-look-preview')).toBeVisible();
  await expect(thumbEditor(page).locator('.card-thumb-look-preview .card-text-art')).toHaveText('낮음');
  await expect(page.locator('#dock-preview .card-text-art')).toHaveText('낮음');
  expect(
    await page.locator('#dock-preview .card-text-art').evaluate((art: HTMLElement) => art.offsetHeight <= art.parentElement!.clientHeight),
  ).toBe(true);
  // Never wider than the dock.
  for (const element of await thumbEditor(page).locator('.card-thumb-parts, .card-thumb-swatches, .card-thumb-text').all()) {
    const box = (await element.boundingBox())!;
    const dock = (await page.locator('#dock').boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(dock.x);
    expect(box.x + box.width).toBeLessThanOrEqual(dock.x + dock.width);
  }
  expect(await page.locator('#dock').evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
});

test('the thumbnail editor in the dock: three parts starting on the way chosen, text and color shown as they are chosen, applied everywhere', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await blockInternet(context);
  await fakePermissions(context);
  await seed(serviceWorker, [
    ['A', 'https://a.example/'],
    ['F', [['A in F', 'https://a.example/#f']]],
    ['B', 'https://b.example/'],
  ]);
  const keyA = await keyOf(serviceWorker, 'https://a.example/');
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const before = await hue(tile(page, 'A').locator('.card-thumb'));

  await choose(page, 'A');
  await dockButton(page, '썸네일').click();
  const editor = thumbEditor(page);
  await expect(dockEditor(page).locator('.card-thumb-editor')).toBeVisible();
  await expect(page.locator('#dock-actions')).toBeHidden();
  await expect(editor.locator('.editor-title')).toHaveText('썸네일 바꾸기');
  await expect(editor.locator('.editor-close')).toHaveText('닫기');
  // Nothing chosen: it starts on 자동, which says what shows (previews are off) and offers them.
  await expect(editor.locator('.card-thumb-part')).toHaveText(['자동', '이미지', '글자·색']);
  await expect(part(page, '자동')).toHaveAttribute('aria-selected', 'true');
  await expect(part(page, '자동')).toBeFocused();
  await expect(editor.locator('.card-thumb-about')).toHaveText(/미리보기가 꺼져 있어 첫 글자 그림을/);
  await expect(editor.locator('.card-thumb-previews')).toHaveText('미리보기 켜기');
  await expect(editor.locator('.card-thumb-reset')).toBeDisabled();
  // ←→ move between the parts.
  await page.keyboard.press('ArrowRight');
  await expect(part(page, '이미지')).toBeFocused();
  await expect(part(page, '이미지')).toHaveAttribute('aria-selected', 'true');
  await expect(editor.locator('.card-thumb-url')).toBeVisible();
  await expect(editor.locator('.card-thumb-upload')).toHaveText('사진 올리기');
  // The page's view as a thumbnail (037): said, as the gallery cannot take it; under the app's own item
  // of the right-click menu (078), as Chrome shows it.
  await expect(editor.locator('.card-thumb-capture')).toContainText('우클릭');
  await expect(editor.locator('.card-thumb-capture')).toContainText('‘북마크 콘솔’ › ‘이 화면을 북마크 썸네일로 쓰기’');
  await expect(editor.locator('.card-thumb-about')).toBeHidden();

  // 글자·색: the dock's picture shows them as they are typed and chosen; the tile not yet.
  await page.keyboard.press('ArrowRight');
  await expect(part(page, '글자·색')).toHaveAttribute('aria-selected', 'true');
  const swatches = editor.locator('.card-thumb-swatch');
  await expect(swatches).toHaveCount(9);
  expect(await swatches.evaluateAll((all) => all.map((swatch) => swatch.getAttribute('aria-label')))).toEqual([
    '기본 (사이트에 따라)',
    '빨강',
    '주황',
    '노랑',
    '초록',
    '청록',
    '파랑',
    '보라',
    '분홍',
  ]);
  await expect(swatches.first()).toHaveAttribute('aria-checked', 'true');
  const dockPicture = page.locator('#dock-preview .dock-picture');
  await editor.locator('.card-thumb-text').fill('  공부  ');
  await expect(dockPicture.locator('.card-text-art')).toHaveText('공부');
  await expect(tile(page, 'A').locator('.card-text-art')).toHaveCount(0);
  // A dock this high shows its picture large: the editor has no picture of its own.
  await expect(editor.locator('.card-thumb-look-preview')).toBeHidden();
  await editor.locator('.card-thumb-swatch[data-color="green"]').click();
  await expect.poll(() => hue(dockPicture)).toBe('140');
  expect(await hue(tile(page, 'A').locator('.card-thumb'))).toBe(before);
  // Another part shows the picture as it is; back, the look again.
  await part(page, '자동').click();
  await expect(dockPicture.locator('.card-text-art')).toHaveCount(0);
  await part(page, '글자·색').click();
  await expect(dockPicture.locator('.card-text-art')).toHaveText('공부');
  // Up to 12 characters (as they show): more are cut, and it says so.
  await editor.locator('.card-thumb-text').fill('가나다라마바사아자차카타파');
  await expect(editor.locator('.card-thumb-text')).toHaveValue('가나다라마바사아자차카타');
  await expect(editor.locator('.card-thumb-warning')).toHaveText('글자는 12자까지 넣을 수 있습니다.');
  // A warning is about its part: another part shown, it goes.
  await part(page, '이미지').click();
  await expect(editor.locator('.card-thumb-warning')).toBeHidden();
  await part(page, '글자·색').click();
  await editor.locator('.card-thumb-text').fill('공부');
  // The arrow keys move between the colors and choose.
  await editor.locator('.card-thumb-swatch[data-color="green"]').press('ArrowRight');
  await expect(editor.locator('.card-thumb-swatch[data-color="teal"]')).toHaveAttribute('aria-checked', 'true');
  await expect.poll(() => hue(dockPicture)).toBe('180');
  await editor.locator('.card-thumb-swatch[data-color="teal"]').press('ArrowLeft');

  // 적용: saved (synced), shown on the tile, on the folder's paper of the same page, in the dock; the
  // editor closes, focus back on the dock's button.
  await editor.locator('.card-thumb-look-apply').click();
  await expect(dockEditor(page)).toBeHidden();
  await expect(dockButton(page, '썸네일')).toBeFocused();
  await expect.poll(() => synced(serviceWorker)).toEqual({ [`th.${keyA}`]: { t: '공부', c: 'green' } });
  await expect(tile(page, 'A').locator('.card-text-art')).toHaveText('공부');
  expect(await hue(tile(page, 'A').locator('.card-thumb'))).toBe('140');
  await expect(tile(page, 'F').locator('.folder-paper .card-text-art')).toHaveText('공부');
  await expect(dockPicture.locator('.card-text-art')).toHaveText('공부');
  await expect.poll(() => hue(dockPicture)).toBe('140');

  // Opened again: on 글자·색, with them. A change not applied is dropped by Escape and by 닫기.
  await dockButton(page, '썸네일').click();
  await expect(part(page, '글자·색')).toHaveAttribute('aria-selected', 'true');
  await expect(editor.locator('.card-thumb-text')).toHaveValue('공부');
  await expect(editor.locator('.card-thumb-text')).toBeFocused();
  await expect(editor.locator('.card-thumb-swatch[data-color="green"]')).toHaveAttribute('aria-checked', 'true');
  await editor.locator('.card-thumb-text').fill('딴것');
  await expect(dockPicture.locator('.card-text-art')).toHaveText('딴것');
  await editor.locator('.card-thumb-text').press('Escape');
  await expect(dockEditor(page)).toBeHidden();
  await expect(dockButton(page, '썸네일')).toBeFocused();
  await expect(dockPicture.locator('.card-text-art')).toHaveText('공부');
  await dockButton(page, '썸네일').click();
  await editor.locator('.card-thumb-swatch[data-color="red"]').click();
  await editor.locator('.editor-close').click();
  await expect(dockEditor(page)).toBeHidden();
  await expect(dockButton(page, '썸네일')).toBeFocused();
  await expect.poll(() => hue(dockPicture)).toBe('140');
  // So does Tab past its last control (적용: the browser's own controls are next).
  await dockButton(page, '썸네일').click();
  await editor.locator('.card-thumb-swatch[data-color="red"]').click();
  await editor.locator('.card-thumb-look-apply').focus();
  await page.keyboard.press('Tab');
  await expect(dockEditor(page)).toBeHidden();
  await expect(tile(page, 'A')).not.toHaveClass(/card--editing/);
  await expect.poll(() => hue(dockPicture)).toBe('140');
  expect(await synced(serviceWorker)).toEqual({ [`th.${keyA}`]: { t: '공부', c: 'green' } });

  // A color alone (R5): the first letter, in that color. No text and 기본 is not a look to apply.
  await dockButton(page, '썸네일').click();
  await editor.locator('.card-thumb-text').fill('');
  await editor.locator('.card-thumb-swatch[data-color=""]').click();
  await editor.locator('.card-thumb-look-apply').click();
  await expect(editor.locator('.card-thumb-warning')).toHaveText('글자를 넣거나 색을 골라 주세요.');
  await editor.locator('.card-thumb-swatch[data-color="blue"]').click();
  await editor.locator('.card-thumb-look-apply').click();
  await expect(dockEditor(page)).toBeHidden();
  await expect.poll(() => synced(serviceWorker)).toEqual({ [`th.${keyA}`]: { c: 'blue' } });
  await expect(tile(page, 'A').locator('.card-initial')).toHaveText('A');
  await expect(tile(page, 'A').locator('.card-text-art')).toHaveCount(0);
  expect(await hue(tile(page, 'A').locator('.card-thumb'))).toBe('214');

  // 자동으로 removes the look (and anything else chosen): back to the site's color and first letter.
  await dockButton(page, '썸네일').click();
  await part(page, '자동').click();
  await expect(editor.locator('.card-thumb-reset')).toBeEnabled();
  await editor.locator('.card-thumb-reset').click();
  await expect(dockEditor(page)).toBeHidden();
  await expect.poll(() => synced(serviceWorker)).toEqual({});
  expect(await hue(tile(page, 'A').locator('.card-thumb'))).toBe(before);

  // Text alone: on the bookmark's own color.
  await dockButton(page, '썸네일').click();
  await part(page, '글자·색').click();
  await editor.locator('.card-thumb-text').fill('메모');
  await editor.locator('.card-thumb-text').press('Enter');
  await expect(tile(page, 'A').locator('.card-text-art')).toHaveText('메모');
  expect(await hue(tile(page, 'A').locator('.card-thumb'))).toBe(before);
  await expect.poll(() => synced(serviceWorker)).toEqual({ [`th.${keyA}`]: { t: '메모' } });
});

test('the edit ends when the dock moves on, dropping a look not applied; drawn again meanwhile, it goes on', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await blockInternet(context);
  await fakePermissions(context);
  await seed(serviceWorker, [
    ['A', 'https://a.example/'],
    ['B', 'https://b.example/'],
    ['F', [['F1', 'https://f1.example/']]],
  ]);
  const keyA = await keyOf(serviceWorker, 'https://a.example/');
  const keyB = await keyOf(serviceWorker, 'https://b.example/');
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const editor = thumbEditor(page);

  // Another tile chosen: the edit ends, the look typed is dropped, the dock shows the other tile.
  await choose(page, 'A');
  await dockButton(page, '썸네일').click();
  await part(page, '글자·색').click();
  await editor.locator('.card-thumb-text').fill('안 씀');
  await expect(page.locator('#dock-preview .card-text-art')).toHaveText('안 씀');
  await tile(page, 'B').locator('.card-link').click();
  await expect(page.locator('#dock-title')).toHaveText('B');
  await expect(dockEditor(page)).toBeHidden();
  await expect(page.locator('#dock-actions')).toBeVisible();
  await expect(page.locator('#dock-preview .card-text-art')).toHaveCount(0);
  await expect(tile(page, 'A')).not.toHaveClass(/card--editing/);
  expect(await synced(serviceWorker)).toEqual({});

  // Tags: what was typed is kept (saved as it goes) when a press on the background lets the tile go.
  await choose(page, 'A');
  await dockButton(page, '태그').click();
  await tagInput(page).fill('남김 ');
  await page.mouse.click(700, 900);
  await expect(page.locator('#dock-library')).toBeVisible();
  await expect(dockEditor(page)).toBeHidden();
  await expect(tile(page, 'A').locator('.card-tag')).toHaveText(['#남김']);

  // A folder window chosen (a press on it) ends it too.
  await placeFolderWindow(page, { x: 560, y: 480, width: 420, height: 320 });
  await choose(page, 'A');
  await dockButton(page, '썸네일').click();
  await tile(page, 'F').locator('.folder-open').dblclick();
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await choose(page, 'A');
  await dockButton(page, '썸네일').click();
  await page.locator('#folder-window .folder-window-header').click({ position: { x: 120, y: 10 } });
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await expect(dockEditor(page)).toBeHidden();
  await page.locator('#folder-close').click();

  // Drawn again while editing (previews turned on from the editor itself: every tile is rebuilt): the
  // edit goes on, the tile edited keeps its place and lock, and 자동 says they are on.
  await choose(page, 'A');
  await dockButton(page, '썸네일').click();
  await page.evaluate(() => {
    for (const card of document.querySelectorAll('#cards .card, #cards .card-thumb')) (card as unknown as { kept: boolean }).kept = true;
  });
  // What they do is told first (080): not now, the edit is as it was, focus back on the button.
  await editor.locator('.card-thumb-previews').click();
  await expect(page.locator('#previews-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#previews-dialog')).toBeHidden();
  await expect(editor.locator('.card-thumb-previews')).toBeFocused();
  await editor.locator('.card-thumb-previews').click();
  await page.locator('#previews-go').click();
  await expect(page.locator('#web-previews')).toHaveText('미리보기 끄기');
  await expect(editor.locator('.card-thumb-about')).toHaveText(/미리보기가 켜져 있어/);
  await expect(editor.locator('.card-thumb-previews')).toBeHidden();
  await expect(part(page, '자동')).toBeFocused();
  const kept = () =>
    page.evaluate(() =>
      ['A', 'B'].map((title) => {
        const card = [...document.querySelectorAll<HTMLElement>('#cards .card')].find((each) => each.querySelector('.card-title')?.textContent === title)!;
        return [(card as unknown as { kept?: boolean }).kept === true, (card.querySelector('.card-thumb') as unknown as { kept?: boolean }).kept === true];
      }),
    );
  // A: the same card, its picture drawn anew; B: a new card.
  await expect.poll(kept).toEqual([
    [true, false],
    [false, false],
  ]);
  await expect(dockEditor(page).locator('.card-thumb-editor')).toBeVisible();
  await expect(tile(page, 'A')).toHaveClass(/card--editing-apart/);
  await expect(tile(page, 'A').locator('.card-tags-edit')).toBeDisabled();
  await expect(tile(page, 'A')).toHaveClass(/tile--selected/);

  // A look chosen on another PC meanwhile (its own and another's): shown now, the edit going on.
  await part(page, '글자·색').click();
  await editor.locator('.card-thumb-text').fill('여기');
  await serviceWorker.evaluate(
    ([a, b]) => chrome.storage.sync.set({ [`th.${a}`]: { t: '저기', c: 'pink' }, [`th.${b}`]: { t: '비' } }),
    [keyA, keyB],
  );
  await expect(tile(page, 'B').locator('.card-text-art')).toHaveText('비');
  await expect(tile(page, 'A').locator('.card-text-art')).toHaveText('저기');
  await expect(editor.locator('.card-thumb-text')).toBeFocused();
  await expect(editor.locator('.card-thumb-text')).toHaveValue('여기');
  await expect(tile(page, 'A')).toHaveClass(/card--editing-apart/);
  // The dock's picture keeps showing the look being chosen.
  await expect(page.locator('#dock-preview .card-text-art')).toHaveText('여기');
  await editor.locator('.card-thumb-text').press('Enter');
  await expect.poll(() => synced(serviceWorker)).toEqual({ [`th.${keyA}`]: { t: '여기' }, [`th.${keyB}`]: { t: '비' } });
  await expect(tile(page, 'A').locator('.card-text-art')).toHaveText('여기');

  // Tags being edited while the tiles are drawn again: the edit goes on.
  await dockButton(page, '태그').click();
  await tagInput(page).fill('하나 ');
  await serviceWorker.evaluate((b) => chrome.storage.sync.set({ [`th.${b}`]: { t: '다시' } }), keyB);
  await expect(tile(page, 'B').locator('.card-text-art')).toHaveText('다시');
  await expect(tagInput(page)).toBeFocused();
  await tagInput(page).fill('둘 ');
  await expect(tile(page, 'A').locator('.card-tag')).toHaveText(['#남김', '#하나', '#둘']);
  await tagInput(page).press('Escape');
  await expect(dockButton(page, '태그')).toBeFocused();

  // The window made narrow (no dock): the edit ends with it, focus going to the tile.
  await dockButton(page, '태그').click();
  await expect(tagInput(page)).toBeFocused();
  await page.setViewportSize({ width: 1000, height: 1000 });
  await expect(tile(page, 'A')).not.toHaveClass(/card--editing/);
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(tile(page, 'A').locator('.card-link')).toBeFocused();
});

/** Looks typed on another PC for every length and kind of text, then shown in each view. */
const LOOKS: [string, string, { t?: string; c?: string }][] = [
  ['One', 'https://one.example/', { t: '가', c: 'red' }],
  ['Two', 'https://two.example/', { t: 'AB' }],
  ['Four', 'https://four.example/', { t: '할 일', c: 'yellow' }],
  ['Six', 'https://six.example/', { t: '음악 모음집', c: 'teal' }],
  ['Eight', 'https://eight.example/', { t: 'Read me!', c: 'purple' }],
  ['Wide', 'https://wide.example/', { t: 'WWWWWWWWWWWW', c: 'blue' }],
  ['Korean', 'https://korean.example/', { t: '가나다라마바사아자차카타', c: 'green' }],
  ['Emoji', 'https://emoji.example/', { t: '🎵🎧🎸🎹🎺🎻🥁🎤🎼🎷📻💿', c: 'orange' }],
  ['Color', 'https://color.example/', { c: 'pink' }],
];

test('typed text fits its picture in every view, on folders’ papers and in the dock; a color alone colors the first letter', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    ...LOOKS.map(([title, url]): [string, string] => [title, url]),
    [
      'Papers',
      [
        ['P1', 'https://korean.example/#p'],
        ['P2', 'https://wide.example/#p'],
        ['P3', 'https://one.example/#p'],
      ],
    ],
  ]);
  const keys = await Promise.all(LOOKS.map(([, url]) => keyOf(serviceWorker, url)));
  await serviceWorker.evaluate(
    (entries) => chrome.storage.sync.set(Object.fromEntries(entries)),
    LOOKS.map(([, , look], index) => [`th.${keys[index]}`, look] as [string, unknown]),
  );
  const page = await context.newPage();
  await openGallery(page, extensionId, { width: 1440, height: 1200 });
  await expect(page.locator('#cards .card .card-text-art')).toHaveCount(8);

  /** Every text on a picture (cards, papers, the dock's) fits it: not cut, inside its picture. */
  const fits = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.card-text-art')]
        .filter((art) => art.offsetParent !== null)
        .map((art) => {
          const picture = art.parentElement!;
          const fitsText = art.scrollWidth <= art.clientWidth + 1;
          const fitsPicture = art.offsetWidth <= picture.clientWidth && art.offsetHeight <= picture.clientHeight;
          return fitsText && fitsPicture ? 'ok' : `${art.textContent} in ${picture.className}: ${art.scrollWidth}/${art.clientWidth}, ${art.offsetWidth}x${art.offsetHeight} in ${picture.clientWidth}x${picture.clientHeight}`;
        })
        .filter((result) => result !== 'ok'),
    );
  for (const view of ['small', 'medium', 'large', 'list']) {
    await page.locator('#view').selectOption(view);
    await expect(page.locator('#cards')).toHaveAttribute('data-view', view);
    expect(await fits(), view).toEqual([]);
  }
  await expect(tile(page, 'Papers').locator('.folder-paper .card-text-art')).toHaveCount(3);
  // In the dock: the longest ones.
  for (const title of ['Wide', 'Korean', 'Emoji', 'One']) {
    await choose(page, title);
    await expect(page.locator('#dock-preview .card-text-art')).toBeVisible();
    expect(await fits(), title).toEqual([]);
  }
  // The text is large when short: a character of One takes much of its picture's height.
  await page.locator('#view').selectOption('medium');
  const one = tile(page, 'One');
  const [art, picture] = [(await one.locator('.card-text-art').boundingBox())!, (await one.locator('.card-thumb').boundingBox())!];
  expect(art.height).toBeGreaterThan(picture.height * 0.4);

  // The colors' hues (057's), and a color alone on the first letter.
  expect(await hue(one.locator('.card-thumb'))).toBe('2');
  expect(await hue(tile(page, 'Korean').locator('.card-thumb'))).toBe('140');
  await expect(tile(page, 'Color').locator('.card-initial')).toHaveText('C');
  expect(await hue(tile(page, 'Color').locator('.card-thumb'))).toBe('322');
  await expect(tile(page, 'Color').locator('.card-thumb')).toHaveAttribute('data-color', 'pink');

  // A low dock gives up its picture's height first (045): the text follows the height too.
  await page.setViewportSize({ width: 1366, height: 680 });
  for (const title of ['One', 'Korean', 'Emoji']) {
    await choose(page, title);
    expect(await fits(), `${title} in a low dock`).toEqual([]);
  }

  // In the dark theme, typed text on a color has a deeper color under it than a color alone, to read.
  await chooseTheme(page, 'dark');
  const lightness = (title: string) =>
    tile(page, title)
      .locator('.card-thumb')
      .evaluate((thumb) => [getComputedStyle(thumb).getPropertyValue('--art-l1').trim(), getComputedStyle(thumb).getPropertyValue('--art-l2').trim()]);
  expect(await lightness('One')).toEqual(['34%', '22%']);
  expect(await lightness('Color')).toEqual(['47%', '31%']);
});

test('photo, then image address or look, then previews: a look asks for no preview, old or unknown values are left alone', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await blockInternet(context);
  await fakePermissions(context, { granted: true });
  const asked: string[] = [];
  await context.route('https://site.example/**', (route) => {
    asked.push(new URL(route.request().url()).pathname);
    return route.fulfill({
      contentType: 'text/html; charset=utf-8',
      headers: { 'access-control-allow-origin': '*' },
      body: '<html><head><meta property="og:image" content="https://img.example/og.png"></head></html>',
    });
  });
  const youtube: string[] = [];
  await context.route('https://i.ytimg.com/**', (route) => {
    youtube.push(route.request().url());
    return route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) });
  });
  await context.route('https://img.example/**', (route) => route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) }));
  const oembed: string[] = [];
  await context.route(/^https:\/\/www\.youtube\.com\/oembed/, (route) => {
    oembed.push(route.request().url());
    return route.fulfill({
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ thumbnail_url: 'https://i.ytimg.com/vi/listlistlis/hqdefault.jpg' }),
    });
  });
  await seed(serviceWorker, [
    ['Look', 'https://site.example/look'],
    ['Color', 'https://site.example/color'],
    ['Plain', 'https://site.example/plain'],
    ['Video', 'https://www.youtube.com/watch?v=bbbbbbbbbbb'],
    ['List', 'https://www.youtube.com/playlist?list=PLabcdefghijklmnop'],
    ['Url', 'https://site.example/url'],
    ['Old1', 'https://site.example/old1'],
    ['Old2', 'https://site.example/old2'],
    ['Old3', 'https://site.example/old3'],
  ]);
  const key = Object.fromEntries(
    await Promise.all(
      ['look', 'color', 'url', 'old1', 'old2', 'old3'].map(async (name) => [name, await keyOf(serviceWorker, `https://site.example/${name}`)] as const),
    ),
  );
  const videoKey = await keyOf(serviceWorker, 'https://www.youtube.com/watch?v=bbbbbbbbbbb');
  const listKey = await keyOf(serviceWorker, 'https://www.youtube.com/playlist?list=PLabcdefghijklmnop');
  const stored = {
    [`th.${key.look}`]: { t: '글' },
    [`th.${key.color}`]: { c: 'teal' },
    [`th.${videoKey}`]: { t: '영상' },
    [`th.${listKey}`]: { t: '목록' },
    [`th.${key.url}`]: 'https://img.example/url.png',
    // Values this version does not know: ignored (the automatic picture), never removed.
    [`th.${key.old1}`]: { t: 5, c: 'magenta' },
    [`th.${key.old2}`]: ['글'],
    [`th.${key.old3}`]: { s: 'circle' },
  };
  await serviceWorker.evaluate((items) => chrome.storage.sync.set(items), stored);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  // Previews are asked for the pages without a choice (and the unknown values), not for a look.
  await expect.poll(() => [...asked].sort()).toEqual(['/old1', '/old2', '/old3', '/plain']);
  await expect(tile(page, 'Plain').locator('img.card-image')).toHaveAttribute('src', 'https://img.example/og.png');
  for (const title of ['Old1', 'Old2', 'Old3']) {
    await expect(tile(page, title).locator('img.card-image')).toHaveAttribute('src', 'https://img.example/og.png');
    await expect(tile(page, title).locator('.card-initial')).toHaveCount(1);
  }
  await expect(tile(page, 'Look').locator('.card-text-art')).toHaveText('글');
  await expect(tile(page, 'Look').locator('img')).toHaveCount(0);
  await expect(tile(page, 'Color').locator('img')).toHaveCount(0);
  // A YouTube video with a look: no YouTube thumbnail either.
  await expect(tile(page, 'Video').locator('.card-text-art')).toHaveText('영상');
  await expect(tile(page, 'Video').locator('img')).toHaveCount(0);
  expect(youtube).toEqual([]);
  // Nor a playlist's (its oEmbed request).
  await expect(tile(page, 'List').locator('.card-text-art')).toHaveText('목록');
  expect(oembed).toEqual([]);
  await expect(tile(page, 'Url').locator('img.card-image')).toHaveAttribute('src', 'https://img.example/url.png');

  // A photo on this PC goes over a look.
  await choose(page, 'Look');
  await dockButton(page, '썸네일').click();
  await expect(part(page, '글자·색')).toHaveAttribute('aria-selected', 'true');
  await thumbEditor(page).locator('.card-thumb-file').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: solidPng(300, 200) });
  await expect(dockEditor(page)).toBeHidden();
  await expect(tile(page, 'Look').locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  await expect(tile(page, 'Look').locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  // With a photo, the editor starts on 이미지; a look applied removes the photo, without asking.
  await dockButton(page, '썸네일').click();
  await expect(part(page, '이미지')).toHaveAttribute('aria-selected', 'true');
  await part(page, '글자·색').click();
  await expect(thumbEditor(page).locator('.card-thumb-look .card-thumb-note')).toHaveText('적용하면 이미지 주소와 이 PC의 사진은 지워집니다.');
  await thumbEditor(page).locator('.card-thumb-look-apply').click();
  await expect(dockEditor(page)).toBeHidden();
  await expect(tile(page, 'Look').locator('img')).toHaveCount(0);
  await expect(tile(page, 'Look').locator('.card-text-art')).toHaveText('글');

  // A look in an address's place, and an address in a look's: one or the other.
  await choose(page, 'Url');
  await dockButton(page, '썸네일').click();
  await expect(part(page, '이미지')).toHaveAttribute('aria-selected', 'true');
  await part(page, '글자·색').click();
  await thumbEditor(page).locator('.card-thumb-text').fill('주소 대신');
  await thumbEditor(page).locator('.card-thumb-text').press('Enter');
  await expect(tile(page, 'Url').locator('.card-text-art')).toHaveText('주소 대신');
  await expect(tile(page, 'Url').locator('img')).toHaveCount(0);
  await choose(page, 'Color');
  await dockButton(page, '썸네일').click();
  await part(page, '이미지').click();
  await thumbEditor(page).locator('.card-thumb-url').fill('https://img.example/new.png');
  await thumbEditor(page).locator('.card-thumb-url').press('Enter');
  await expect(tile(page, 'Color').locator('img.card-image')).toHaveAttribute('src', 'https://img.example/new.png');
  await expect(tile(page, 'Color').locator('.card-thumb')).not.toHaveAttribute('data-color');
  await expect
    .poll(() => synced(serviceWorker))
    .toEqual({
      ...stored,
      [`th.${key.url}`]: { t: '주소 대신' },
      [`th.${key.color}`]: 'https://img.example/new.png',
    });

  // The look gone (자동으로), the automatic picture is asked for then: the playlist's, a page's preview.
  for (const title of ['List', 'Look']) {
    await choose(page, title);
    await dockButton(page, '썸네일').click();
    await part(page, '자동').click();
    await thumbEditor(page).locator('.card-thumb-reset').click();
    await expect(dockEditor(page)).toBeHidden();
  }
  await expect.poll(() => oembed.length).toBe(1);
  await expect(tile(page, 'List').locator('img.card-image')).toHaveAttribute('src', 'https://i.ytimg.com/vi/listlistlis/hqdefault.jpg');
  await expect(tile(page, 'Look').locator('img.card-image')).toHaveAttribute('src', 'https://img.example/og.png');
  expect([...asked].sort()).toEqual(['/look', '/old1', '/old2', '/old3', '/plain']);
});

test('without a dock, tags are edited on the tile and the thumbnail editor floats by it, on the screen', async ({ context, extensionId, serviceWorker }) => {
  await seed(
    serviceWorker,
    Array.from({ length: 14 }, (_, index): [string, string] => [`T${index + 1}`, `https://t${index + 1}.example/`]),
  );
  const page = await context.newPage();
  await openGallery(page, extensionId, { width: 1000, height: 800 });
  await expect(page.locator('#dock')).toBeHidden();

  // Tags: on the tile, as before.
  await tile(page, 'T1').hover();
  await tile(page, 'T1').locator('.card-tags-edit').click();
  await expect(tile(page, 'T1').locator('.card-tags-form-input')).toBeFocused();
  await expect(tile(page, 'T1')).toHaveClass(/card--editing(\s|$)/);
  await expect(page.locator('#dock-editor')).toBeHidden();
  await tile(page, 'T1').locator('.card-tags-form-input').press('Escape');
  await expect(tile(page, 'T1').locator('.card-tags-edit')).toBeFocused();

  /** The floating editor is on the screen whole, with the three parts. */
  const onScreen = async () => {
    const panel = page.locator('.editor-float');
    await expect(panel.locator('.card-thumb-editor')).toBeVisible();
    await expect(panel.locator('.card-thumb-part')).toHaveText(['자동', '이미지', '글자·색']);
    const box = (await panel.boundingBox())!;
    const size = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(size.width);
    expect(box.y + box.height).toBeLessThanOrEqual(size.height);
    return box;
  };
  // Under the tile when there is room; the tile keeps its text.
  await tile(page, 'T1').hover();
  await tile(page, 'T1').locator('.card-thumb-edit').click();
  let box = await onScreen();
  const t1 = (await tile(page, 'T1').boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(t1.y + t1.height);
  await expect(tile(page, 'T1').locator('.card-title')).toBeVisible();
  await expect(tile(page, 'T1')).toHaveClass(/card--editing-apart/);
  // 글자·색 shows on a picture of its own; applied, on the tile.
  await part(page, '글자·색').click();
  box = await onScreen();
  await thumbEditor(page).locator('.card-thumb-text').fill('작게');
  await expect(page.locator('.editor-float .card-thumb-look-preview .card-text-art')).toHaveText('작게');
  await thumbEditor(page).locator('.card-thumb-swatch[data-color="orange"]').click();
  await thumbEditor(page).locator('.card-thumb-look-apply').click();
  await expect(page.locator('.editor-float')).toHaveCount(0);
  await expect(tile(page, 'T1').locator('.card-thumb-edit')).toBeFocused();
  await expect(tile(page, 'T1').locator('.card-text-art')).toHaveText('작게');

  // A tile at the right, low on the screen: above it, or as low as fits, inside the window.
  const last = tile(page, 'T12');
  await last.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -10_000));
  await page.mouse.wheel(0, 0);
  await last.hover();
  await last.locator('.card-thumb-edit').click();
  await part(page, '글자·색').click();
  box = await onScreen();
  await page.keyboard.press('Escape');
  await expect(page.locator('.editor-float')).toHaveCount(0);

  // A phone's width.
  await page.setViewportSize({ width: 360, height: 640 });
  await tile(page, 'T2').hover();
  await tile(page, 'T2').locator('.card-thumb-edit').click();
  box = await onScreen();
  expect(box.width).toBeLessThanOrEqual(344);
  await part(page, '이미지').click();
  await onScreen();
  await part(page, '글자·색').click();
  await onScreen();
  expect(await page.locator('.editor-float').evaluate((panel) => panel.scrollWidth <= panel.clientWidth)).toBe(true);
  // A press outside closes it without a change.
  await page.mouse.click(4, 600);
  await expect(page.locator('.editor-float')).toHaveCount(0);
});

test('the floating thumbnail editor stays on the screen and clear of the top bar while the page scrolls; Tab out of it closes it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(
    serviceWorker,
    Array.from({ length: 40 }, (_, index): [string, string] => [`T${index + 1}`, `https://t${index + 1}.example/`]),
  );
  const page = await context.newPage();
  await openGallery(page, extensionId, { width: 1000, height: 800 });
  const panel = page.locator('.editor-float');
  const barBottom = async () => {
    const bar = (await page.locator('.gallery-header').boundingBox())!;
    return bar.y + bar.height;
  };
  /** The panel is whole on the screen, under the top bar. */
  const placed = async () => {
    const box = (await panel.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(await barBottom());
    expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    return box;
  };
  const bottomOf = async (title: string) => {
    const box = (await tile(page, title).boundingBox())!;
    return box.y + box.height;
  };

  await tile(page, 'T1').hover();
  await tile(page, 'T1').locator('.card-thumb-edit').click();
  await expect(panel).toHaveCount(1);
  // The wheel scrolls its tile far above the window: it stays at the top, under the bar, open and
  // holding focus; scrolled back, it is under its tile again.
  await page.mouse.move(600, 600);
  await page.mouse.wheel(0, 1200);
  await expect.poll(() => bottomOf('T1')).toBeLessThan(0);
  await expect.poll(async () => (await panel.boundingBox())!.y).toBe((await barBottom()) + 8);
  await placed();
  expect(await panel.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  await page.mouse.wheel(0, -5000);
  await expect.poll(async () => (await tile(page, 'T1').boundingBox())!.y).toBeGreaterThan(0);
  await expect.poll(async () => (await panel.boundingBox())!.y).toBeGreaterThanOrEqual(await bottomOf('T1'));
  await placed();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);

  // A low window and a tile on the second row: not over the top bar, above the tile or else as near it
  // as fits.
  await page.setViewportSize({ width: 1000, height: 560 });
  await tile(page, 'T5').hover();
  await tile(page, 'T5').locator('.card-thumb-edit').click();
  await part(page, '글자·색').click();
  await placed();

  // Tab past its last control (적용; the browser's own controls are next) closes it without a change.
  await thumbEditor(page).locator('.card-thumb-text').fill('안 씀');
  await thumbEditor(page).locator('.card-thumb-look-apply').focus();
  await page.keyboard.press('Tab');
  await expect(panel).toHaveCount(0);
  await expect(tile(page, 'T5')).not.toHaveClass(/card--editing/);
  await expect(tile(page, 'T5').locator('.card-text-art')).toHaveCount(0);
});

test('the dock’s editors in English', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [['A', 'https://a.example/']]);
  await context.addInitScript(() => localStorage.setItem('gallery.language', 'en'));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await choose(page, 'A');
  await dockButton(page, 'Tags').click();
  await expect(dockEditor(page).locator('.editor-title')).toHaveText('Edit tags');
  await expect(dockEditor(page).locator('.editor-done')).toHaveText('Done');
  await dockEditor(page).locator('.editor-done').click();
  await dockButton(page, 'Change thumbnail').click();
  const editor = thumbEditor(page);
  await expect(editor.locator('.editor-title')).toHaveText('Change thumbnail');
  await expect(editor.locator('.editor-close')).toHaveText('Close');
  await expect(editor.locator('.card-thumb-part')).toHaveText(['Automatic', 'Image', 'Text & color']);
  await expect(editor.locator('.card-thumb-about')).toHaveText(/^Previews are off/);
  await expect(editor.locator('.card-thumb-previews')).toHaveText('Turn on previews');
  // Told apart from the tab of the same part.
  await expect(editor.locator('.card-thumb-reset')).toHaveText('Reset to automatic');
  await part(page, 'Image').click();
  await expect(editor.locator('.card-thumb-capture')).toContainText('right-click a web page');
  // The menu's words are Chrome's language (Korean here), as the menu shows them.
  await expect(editor.locator('.card-thumb-capture')).toContainText('“북마크 콘솔” › “이 화면을 북마크 썸네일로 쓰기”');
  await part(page, 'Text & color').click();
  await expect(editor.locator('.card-thumb-text')).toHaveAttribute('placeholder', 'Text (up to 12 characters)');
  await expect(editor.locator('.card-thumb-swatch').first()).toHaveAttribute('aria-label', 'Default (by site)');
  await editor.locator('.card-thumb-look-apply').click();
  await expect(editor.locator('.card-thumb-warning')).toHaveText('Type some text or choose a color.');
});
