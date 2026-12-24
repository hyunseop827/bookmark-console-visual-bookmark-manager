// Undoing the last change with the keys (080: Ctrl+Z, ⌘Z on a Mac), its toast still there or not, the
// toast that waits while it is pointed at or focused, and moving a tile to a folder where there is no dock.
import type { Locator, Page, Worker } from '@playwright/test';
import { chooseShow, expect, installModule, placeFolderWindow, test } from './fixtures';
import { solidPng } from './png';

const UNDO = 'ControlOrMeta+z';

/** The bookmark bar: A, B, C, 음악/[M1, M2, M3], 공부 (empty). */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const ids: Record<string, string> = {};
    for (const title of ['A', 'B', 'C']) ids[title] = (await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` })).id;
    ids.music = (await chrome.bookmarks.create({ parentId: '1', title: '음악' })).id;
    for (const title of ['M1', 'M2', 'M3']) ids[title] = (await chrome.bookmarks.create({ parentId: ids.music, title, url: `https://${title.toLowerCase()}.example/` })).id;
    ids.study = (await chrome.bookmarks.create({ parentId: '1', title: '공부' })).id;
    return ids as { A: string; B: string; C: string; music: string; M1: string; M2: string; M3: string; study: string };
  });
}

async function openGallery(page: Page, extensionId: string, width = 1000) {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const inFolder = (worker: Worker, parentId: string) =>
  worker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), parentId);

const tile = (page: Page, id: string) => page.locator(`#cards [data-id="${id}"], #cards [data-folder-id="${id}"]`).first();

/** Another PC gives the bookmark of `url`, or of each of them, its tags. */
async function tagElsewhere(worker: Worker, url: string | string[], tags: string[]) {
  await installModule(worker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
  await worker.evaluate(
    async ({ urls, tags }) => {
      const g = globalThis as unknown as { storeModule: typeof import('../../src/storage/metadata-store'); urlKeyModule: typeof import('../../src/storage/url-key') };
      const store = await g.storeModule.MetadataStore.open();
      for (const url of urls) store.setTags(await g.urlKeyModule.urlKey(url), tags);
      await store.flush();
    },
    { urls: [url].flat(), tags },
  );
}

test('the keys undo a delete long after its toast is gone, then have nothing to undo', async ({ context, extensionId, serviceWorker }) => {
  const { B } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  const status = page.locator('#status');

  await tile(page, B).locator('.card-link').focus();
  await page.keyboard.press('Delete');
  await page.locator('#confirm .confirm-delete').click();
  await expect(status).toContainText('‘B’ 북마크를 지웠습니다.');
  await page.mouse.move(5, 400);
  await page.clock.runFor(8_100);
  await expect(status).toBeHidden();

  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('되돌렸습니다: ‘B’ 지우기');
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);

  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('되돌릴 것이 없습니다.');
  // Nor with Shift, which redoes elsewhere.
  await page.clock.runFor(6_100);
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(status).toBeHidden();
});

test('the keys undo a move by dragging, a new name, tags and a new folder', async ({ context, extensionId, serviceWorker }) => {
  const { A, B, C, music, M1 } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const status = page.locator('#status');

  // Along its own folder, forward and back: each to the very place it had.
  const drag = async (from: string, to: string, fraction: number) => {
    const box = (await tile(page, to).boundingBox())!;
    await tile(page, from).dragTo(tile(page, to), { targetPosition: { x: box.width * fraction, y: box.height / 2 } });
  };
  await drag(A, C, 0.9);
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['B', 'C', 'A', '음악', '공부']);
  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('되돌렸습니다: ‘A’ 옮기기');
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  await expect(page.locator('#cards .card-title')).toHaveText(['A', 'B', 'C', '음악', '공부']);
  await drag(C, A, 0.1);
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['C', 'A', 'B', '음악', '공부']);
  await page.keyboard.press(UNDO);
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  await expect(page.locator('#cards .card-title')).toHaveText(['A', 'B', 'C', '음악', '공부']);

  // Into a folder, and moved on from there elsewhere since: it stays where it is.
  await drag(B, music, 0.5);
  await expect.poll(() => inFolder(serviceWorker, music)).toEqual(['M1', 'M2', 'M3', 'B']);
  await page.keyboard.press(UNDO);
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  await expect(page.locator('#cards .card-title')).toHaveText(['A', 'B', 'C', '음악', '공부']);
  await drag(B, music, 0.5);
  await expect.poll(() => inFolder(serviceWorker, music)).toEqual(['M1', 'M2', 'M3', 'B']);
  await serviceWorker.evaluate((id) => chrome.bookmarks.move(id, { parentId: '2' }), B);
  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('그 뒤에 다시 바뀌어 되돌릴 것이 없습니다.');
  expect(await inFolder(serviceWorker, '2')).toEqual(['B']);
  // Or within the folder it was moved to; others come and gone there do not count.
  await expect(page.locator('#cards .card-title')).toHaveText(['A', 'C', '음악', '공부', '기타 북마크']);
  await drag(A, C, 0.9);
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['C', 'A', '음악', '공부']);
  await serviceWorker.evaluate((id) => chrome.bookmarks.move(id, { parentId: '1', index: 4 }), A);
  await expect(page.locator('#cards .card-title')).toHaveText(['C', '음악', '공부', 'A', '기타 북마크']);
  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('그 뒤에 다시 바뀌어 되돌릴 것이 없습니다.');
  expect(await inFolder(serviceWorker, '1')).toEqual(['C', '음악', '공부', 'A']);
  await drag(A, C, 0.1);
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['A', 'C', '음악', '공부']);
  await serviceWorker.evaluate(async () => {
    const { id } = await chrome.bookmarks.create({ parentId: '1', index: 0, title: 'Z', url: 'https://z.example/' });
    await chrome.bookmarks.remove(id);
  });
  await page.keyboard.press(UNDO);
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['C', '음악', '공부', 'A']);
  await serviceWorker.evaluate((id) => chrome.bookmarks.move(id, { parentId: '1', index: 0 }), A);
  await expect(page.locator('#cards .card-title')).toHaveText(['A', 'C', '음악', '공부', '기타 북마크']);

  // A name typed on the tile: a bookmark's and a folder's.
  for (const [id, name] of [[A, 'A'], [music, '음악']] as const) {
    await tile(page, id).locator('.card-link').focus();
    await page.keyboard.press('F2');
    // In the field the keys are the field's own.
    await page.keyboard.type('새 이름');
    await page.keyboard.press(UNDO);
    await expect(tile(page, id).locator('.card-rename-input')).toBeVisible();
    await tile(page, id).locator('.card-rename-input').fill('새 이름');
    await page.keyboard.press('Enter');
    await expect(tile(page, id).locator('.card-title')).toHaveText('새 이름');
    await expect(tile(page, id).locator('.card-rename-input')).toHaveCount(0);
    await page.keyboard.press(UNDO);
    await expect(status).toHaveText(`되돌렸습니다: ‘${name}’ 이름 바꾸기`);
    await expect(tile(page, id).locator('.card-title')).toHaveText(name);
  }

  // Tags given in one edit go together.
  await tile(page, C).hover();
  await tile(page, C).locator('.card-tags-edit').click();
  await page.locator('.card-tags-form-input').fill('재즈 힙합 ');
  await page.locator('.card-tags-form-input').press('Enter');
  await expect(tile(page, C).locator('.card-tag')).toHaveText(['#재즈', '#힙합']);
  await expect(page.locator('.card-tags-form')).toHaveCount(0);
  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('되돌렸습니다: ‘C’ 태그 편집');
  await expect(tile(page, C).locator('.card-tag')).toHaveCount(0);

  // A new folder, while it is empty.
  const add = async (name: string) => {
    await page.locator('#new-folder').click();
    await page.locator('#folder-name-input').fill(name);
    await page.locator('#folder-name-input').press('Enter');
    await expect(page.locator('#cards .folder-name', { hasText: name })).toBeVisible();
  };
  await add('빈 폴더');
  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('되돌렸습니다: 새 폴더 ‘빈 폴더’');
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['A', 'C', '음악', '공부']);
  await add('쓰는 폴더');
  await serviceWorker.evaluate(async (id) => {
    const made = (await chrome.bookmarks.getChildren('1')).at(-1)!;
    await chrome.bookmarks.move(id, { parentId: made.id });
  }, M1);
  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('‘쓰는 폴더’ 폴더에 든 것이 있어 그대로 두었습니다.');
  expect(await inFolder(serviceWorker, '1')).toEqual(['A', 'C', '음악', '공부', '쓰는 폴더']);
  expect(await inFolder(serviceWorker, music)).toEqual(['M2', 'M3']);
});

test('tags changed elsewhere while a tag editor is open are not what the keys undo', async ({ context, extensionId, serviceWorker }) => {
  const { A, B } = await seed(serviceWorker);
  const elsewhere = (tags: string[]) => tagElsewhere(serviceWorker, 'https://a.example/', tags);
  const page = await context.newPage();
  await openGallery(page, extensionId, 1440);
  const status = page.locator('#status');
  const editor = page.locator('#dock-editor');
  const chips = editor.locator('.card-tags-form-chip > span');
  const openTags = async () => {
    await tile(page, A).locator('.card-link').click();
    await page.locator('#dock-actions .dock-action', { hasText: '태그' }).click();
    await expect(editor.locator('.card-tags-form-input')).toBeFocused();
  };
  await tile(page, B).locator('.card-link').focus();
  await page.keyboard.press('Delete');
  await page.locator('#confirm .confirm-delete').click();
  await expect(status).toContainText('지웠습니다.');

  // Only shown here: the last change of this tab is still the delete.
  await openTags();
  await elsewhere(['남']);
  await expect(chips).toHaveText(['#남']);
  await page.keyboard.press('Escape');
  await expect(editor).toBeHidden();
  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('되돌렸습니다: ‘B’ 지우기');
  await expect(tile(page, A).locator('.card-tag')).toHaveText(['#남']);

  // Between two tags given here: those two go, that one stays.
  await openTags();
  await editor.locator('.card-tags-form-input').fill('하나 ');
  await expect(tile(page, A).locator('.card-tag')).toHaveText(['#남', '#하나']);
  await expect.poll(() => serviceWorker.evaluate(async () => JSON.stringify(await chrome.storage.sync.get(null)))).toContain('하나');
  await elsewhere(['남', '하나', '둘']);
  await expect(chips).toHaveText(['#남', '#하나', '#둘']);
  await editor.locator('.card-tags-form-input').fill('셋 ');
  await expect(chips).toHaveText(['#남', '#하나', '#둘', '#셋']);
  await page.keyboard.press('Escape');
  await expect(editor).toBeHidden();
  await page.keyboard.press(UNDO);
  await expect(status).toHaveText('되돌렸습니다: ‘A’ 태그 편집');
  await expect(tile(page, A).locator('.card-tag')).toHaveText(['#남', '#둘']);
});

test('the open tag gone with the edit undone, what was undone is said, and focus is not lost', async ({ context, extensionId, serviceWorker }) => {
  const { A } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, A).hover();
  await tile(page, A).locator('.card-tags-edit').click();
  await tile(page, A).locator('.card-tags-form-input').fill('재즈 ');
  await page.keyboard.press('Escape');
  await expect(tile(page, A).locator('.card-tag')).toHaveText(['#재즈']);
  await chooseShow(page, 'tags');
  await page.locator('#tag-cloud .tag-tile[data-tag-key="재즈"]').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#재즈 · 북마크 1개 · 폴더 1곳');
  await page.keyboard.press(UNDO);
  await expect(page.locator('#tag-detail')).toBeHidden();
  await expect(page.locator('#status')).toHaveText('되돌렸습니다: ‘A’ 태그 편집');
  // The last tag: none is left to have the focus.
  await expect(page.locator('#search')).toBeFocused();
});

test('a tile the search finds no more, undone, edited or changed elsewhere, leaves its focus to the one in its place', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { A, B, C, M1 } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const found = page.locator('#cards .card:not([hidden]) .card-title');
  const tagEditor = async (id: string) => {
    await tile(page, id).hover();
    await tile(page, id).locator('.card-tags-edit').click();
    return tile(page, id).locator('.card-tags-form-input');
  };
  for (const id of [A, B, C]) {
    await (await tagEditor(id)).fill('재즈 ');
    await page.keyboard.press('Escape');
    await expect(tile(page, id).locator('.card-tag')).toHaveText(['#재즈']);
  }
  await page.locator('#search').fill('재즈');
  await expect(found).toHaveText(['A', 'B', 'C']);
  await tile(page, C).locator('.card-link').focus();
  await page.keyboard.press(UNDO);
  await expect(found).toHaveText(['A', 'B']);
  await expect(page.locator('#status')).toHaveText('되돌렸습니다: ‘C’ 태그 편집');
  // The last one went: the one before it. The keys go on from there, not in the search field.
  await expect(tile(page, B).locator('.card-link')).toBeFocused();
  await page.keyboard.press(UNDO);
  await expect(page.locator('#status')).toHaveText('되돌릴 것이 없습니다.');
  await expect(page.locator('#search')).toHaveValue('재즈');

  const input = await tagEditor(A);
  await input.press('Backspace');
  await input.press('Backspace');
  await page.keyboard.press('Escape');
  await expect(found).toHaveText(['B']);
  await expect(tile(page, B).locator('.card-link')).toBeFocused();

  await tagElsewhere(serviceWorker, 'https://m1.example/', ['재즈']);
  await expect(found).toHaveText(['B', 'M1']);
  await tile(page, M1).locator('.card-link').focus();
  await tagElsewhere(serviceWorker, 'https://m1.example/', []);
  await expect(found).toHaveText(['B']);
  await expect(tile(page, B).locator('.card-link')).toBeFocused();
});

test('focus on a button of a bookmarklet’s tile, which has no link, goes to the tile in its place as well', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { A, B } = await seed(serviceWorker);
  const J = await serviceWorker.evaluate(
    async () => (await chrome.bookmarks.create({ parentId: '1', index: 1, title: 'J', url: 'javascript:void 0' })).id,
  );
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const found = page.locator('#cards .card:not([hidden]) .card-title');
  for (const id of [A, B, J]) {
    await tile(page, id).hover();
    await tile(page, id).locator('.card-tags-edit').click();
    await tile(page, id).locator('.card-tags-form-input').fill('재즈 ');
    await page.keyboard.press('Escape');
    await expect(tile(page, id).locator('.card-tag')).toHaveText(['#재즈']);
  }
  await page.locator('#search').fill('재즈');
  await expect(found).toHaveText(['A', 'J', 'B']);
  await tile(page, J).locator('.card-tags-edit').focus();
  await page.keyboard.press(UNDO);
  await expect(found).toHaveText(['A', 'B']);
  await expect(tile(page, B).locator('.card-link')).toBeFocused();
});

test('the page stays where it was scrolled to as focus moves among tiles out of sight', async ({ context, extensionId, serviceWorker }) => {
  const ids = await serviceWorker.evaluate(async () => {
    const made: string[] = [];
    for (let n = 10; n < 70; n++) made.push((await chrome.bookmarks.create({ parentId: '1', title: `북 ${n}`, url: `https://n${n}.example/` })).id);
    return made;
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#search').fill('북');
  const link = (n: number) => tile(page, ids[n]!).locator('.card-link');
  const scrolled = () => page.evaluate(() => Math.round(window.scrollY));
  const toEnd = async () => {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const at = await scrolled();
    expect(at).toBeGreaterThan(1000);
    return at;
  };
  // Its name changed on another PC: found no more.
  await link(4).focus();
  let at = await toEnd();
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: '다른 이름' }), ids[4]!);
  await expect(link(5)).toBeFocused();
  expect(Math.abs((await scrolled()) - at)).toBeLessThan(400);
  // The editor on it closed by a press on the page's background, far from it.
  await page.keyboard.press('F2');
  await expect(tile(page, ids[5]!).locator('.card-rename-input')).toBeFocused();
  at = await toEnd();
  await page.mouse.click(996, 780);
  await expect(link(5)).toBeFocused();
  expect(await scrolled()).toBe(at);
  // In sight again with the arrow keys.
  await page.keyboard.press('ArrowRight');
  await expect(link(6)).toBeFocused();
  await expect(link(6)).toBeInViewport();
});

test('a change that cannot be undone keeps the keys from undoing the one before it', async ({ context, extensionId, serviceWorker }) => {
  const { A, B } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, A).locator('.card-link').focus();
  await page.keyboard.press('Delete');
  await page.locator('#confirm .confirm-delete').click();
  await expect(page.locator('#status')).toContainText('지웠습니다.');
  await tile(page, B).hover();
  await tile(page, B).locator('.card-thumb-edit').click();
  await page.locator('.card-thumb-editor .card-thumb-part', { hasText: '글자·색' }).click();
  await page.locator('.card-thumb-text').fill('비');
  await page.locator('.card-thumb-editor').getByRole('button', { name: '적용' }).click();
  await expect(tile(page, B).locator('.card-text-art')).toHaveText('비');
  await expect(page.locator('.card-thumb-editor')).toHaveCount(0);
  await tile(page, B).locator('.card-link').focus();
  await page.keyboard.press(UNDO);
  await expect(page.locator('#status')).toHaveText('되돌릴 것이 없습니다.');
  expect(await inFolder(serviceWorker, '1')).toEqual(['B', 'C', '음악', '공부']);
});

test('the toast stays while focus or the pointer is on it; pressed by the keyboard, focus goes back to the tile', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { B, C } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  const status = page.locator('#status');
  const undo = status.getByRole('button', { name: '되돌리기' });
  const remove = async () => {
    await tile(page, B).locator('.card-link').focus();
    await page.keyboard.press('Delete');
    await page.locator('#confirm .confirm-delete').click();
    await expect(undo).toBeVisible();
    await page.mouse.move(5, 400);
    await expect(tile(page, C).locator('.card-link')).toBeFocused();
  };
  await remove();
  await undo.focus();
  // Another window in front and this one again, as Chrome tells the button of it.
  await undo.evaluate((button) => {
    for (const type of ['focusout', 'focusin']) button.dispatchEvent(new FocusEvent(type, { bubbles: true }));
  });
  await page.clock.runFor(30_000);
  await expect(undo).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('되돌렸습니다.');
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  await expect(tile(page, C).locator('.card-link')).toBeFocused();
  await expect(page.locator('#cards .card-title')).toHaveText(['A', 'B', 'C', '음악', '공부']);

  // Under the pointer, then for its whole time once the pointer is off it. (Put back, B has another id.)
  const again = page.locator('#cards .card').nth(1);
  await again.locator('.card-link').focus();
  await page.keyboard.press('Delete');
  await page.locator('#confirm .confirm-delete').click();
  await expect(undo).toBeVisible();
  await undo.hover();
  await page.clock.runFor(30_000);
  await expect(undo).toBeVisible();
  await page.mouse.move(5, 400);
  await page.clock.runFor(7_000);
  await expect(undo).toBeVisible();
  await page.clock.runFor(1_200);
  await expect(status).toBeHidden();

  // The keys leave focus where it is: nowhere, after a press beside the tiles.
  await page.mouse.click(5, 400);
  await page.keyboard.press(UNDO);
  await expect(status).toContainText('되돌렸습니다: ‘');
  await expect(page.locator('#cards .card-title')).toHaveText(['A', 'B', 'C', '음악', '공부']);
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
});

test('the toast’s 되돌리기 pressed with an editor open undoes the change, and focus goes to the tile edited', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { A, music, M1 } = await seed(serviceWorker);
  const page = await context.newPage();
  const status = page.locator('#status');
  const undo = status.getByRole('button', { name: '되돌리기' });
  const link = (id: string) => tile(page, id).locator('.card-link');
  /** B deleted, then put back by the toast's button, pressed for as long as a finger does once `edit` opened an editor. */
  const undone = async (edit: () => Promise<void>, now: string[], pressed = async () => {}) => {
    // Put back, B has another id.
    await page.locator('#cards .card').nth(1).locator('.card-link').focus();
    await page.keyboard.press('Delete');
    await page.locator('#confirm .confirm-delete').click();
    await expect(undo).toBeVisible();
    await expect(page.locator('#cards .card')).toHaveCount(2);
    await edit();
    await undo.hover();
    await page.mouse.down();
    await page.waitForTimeout(90);
    await pressed();
    await page.mouse.up();
    await expect(status).toHaveText('되돌렸습니다.');
    await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(now);
    await expect(page.locator('#cards .card-title')).toHaveText(now);
  };
  const rename = async (typed = '') => {
    await link(A).focus();
    await page.keyboard.press('F2');
    await page.keyboard.type(typed);
  };

  await openGallery(page, extensionId);
  await undone(rename, ['A', 'B', 'C', '음악', '공부']);
  await expect(link(A)).toBeFocused();
  // A new name is saved, and does not take the toast from under the press.
  await undone(() => rename('A2'), ['A2', 'B', 'C', '음악', '공부']);
  await expect(link(A)).toBeFocused();
  await undone(async () => {
    await tile(page, A).hover();
    await tile(page, A).locator('.card-tags-edit').click();
    await page.keyboard.type('재즈');
  }, ['A2', 'B', 'C', '음악', '공부']);
  await expect(tile(page, A).locator('.card-tag')).toHaveText(['#재즈']);
  await expect(link(A)).toBeFocused();
  // The editors apart from the tile, floating by it and in the dock.
  await undone(async () => {
    await tile(page, A).hover();
    await tile(page, A).locator('.card-thumb-edit').click();
    await expect(page.locator('.editor-float')).toBeVisible();
  }, ['A2', 'B', 'C', '음악', '공부']);
  await expect(link(A)).toBeFocused();
  await expect(page.locator('.editor-float')).toHaveCount(0);
  await openGallery(page, extensionId, 1440);
  await undone(async () => {
    await tile(page, A).locator('.card-title').click();
    await page.locator('#dock-actions .dock-action[data-action="tags"]').click();
    await expect(page.locator('#dock-editor .card-tags-form-input')).toBeFocused();
  }, ['A2', 'B', 'C', '음악', '공부']);
  await expect(link(A)).toBeFocused();
  // Drawn again under the press (renamed on another PC), the same tile.
  await undone(() => link(A).focus(), ['A3', 'B', 'C', '음악', '공부'], async () => {
    await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: 'A3' }), A);
    await expect(tile(page, A).locator('.card-title')).toHaveText('A3');
  });
  await expect(link(A)).toBeFocused();
  // In a folder window, the tile there.
  const inWindow = page.locator(`#folder-cards [data-id="${M1}"]`);
  await undone(async () => {
    await tile(page, music).locator('.folder-open').focus();
    await page.keyboard.press('Enter');
    await inWindow.locator('.card-link').focus();
    await page.keyboard.press('F2');
    await expect(inWindow.locator('.card-rename-input')).toBeFocused();
  }, ['A3', 'B', 'C', '음악', '공부']);
  await expect(inWindow.locator('.card-link')).toBeFocused();
});

test('scrolled on once focus is on the toast, the page stays there as its 되돌리기 gives focus back to a tile', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const ids = await serviceWorker.evaluate(async () => {
    const made: string[] = [];
    for (let n = 10; n < 70; n++) made.push((await chrome.bookmarks.create({ parentId: '1', title: `북 ${n}`, url: `https://n${n}.example/` })).id);
    return made;
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const status = page.locator('#status');
  const undo = status.getByRole('button', { name: '되돌리기' });
  const link = (n: number) => tile(page, ids[n]!).locator('.card-link');
  const scrolled = () => page.evaluate(() => Math.round(window.scrollY));
  /** The last tile deleted, focus taken to the toast from `from` by a press let go beside it, then the keyboard there, far down. */
  const undone = async (from: () => Promise<void>, meanwhile = async () => {}) => {
    const left = (await page.locator('#cards .card').count()) - 1;
    await page.locator('#cards .card').last().locator('.card-link').focus();
    await page.keyboard.press('Delete');
    await page.locator('#confirm .confirm-delete').click();
    await expect(page.locator('#cards .card')).toHaveCount(left);
    await page.evaluate(() => window.scrollTo(0, 0));
    await from();
    await undo.hover();
    await page.mouse.down();
    await page.mouse.move(5, 300);
    await page.mouse.up();
    await expect(undo).toBeFocused();
    await expect(page.locator('.card-rename')).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, 1500));
    await meanwhile();
    const at = await scrolled();
    expect(at).toBeGreaterThan(1000);
    await page.keyboard.press('Enter');
    await expect(status).toHaveText('되돌렸습니다.');
    await expect(page.locator('#cards .card-title').last()).toHaveText('북 69');
    expect(await scrolled()).toBe(at);
  };
  // From its name's field, the tile edited.
  await undone(async () => {
    await link(4).focus();
    await page.keyboard.press('F2');
    await page.keyboard.type('북 14 다시');
  });
  await expect(link(4)).toBeFocused();
  // Its tile deleted on another PC, the one in its place.
  await undone(
    () => link(4).focus(),
    async () => {
      await serviceWorker.evaluate((id) => chrome.bookmarks.remove(id), ids[4]!);
      await expect(link(4)).toHaveCount(0);
    },
  );
  await expect(link(5)).toBeFocused();
  // That was for what is undone: deleted next, half under the header, the tile leaves its focus to one that is brought into view.
  const fromHeader = (n: number, end: 'top' | 'bottom') =>
    tile(page, ids[n]!).evaluate((element, end) => element.getBoundingClientRect()[end] - document.querySelector('header')!.getBoundingClientRect().bottom, end);
  await page.evaluate((by) => window.scrollBy(0, by), (await fromHeader(5, 'bottom')) - 30);
  await expect.poll(() => fromHeader(5, 'bottom')).toBeLessThan(40);
  await page.keyboard.press('Delete');
  await page.locator('#confirm .confirm-delete').click();
  await expect(link(6)).toBeFocused();
  expect(await fromHeader(6, 'top')).toBeGreaterThanOrEqual(0);
});

test('a tile that leaves from under the focus as its move is undone does not move the page, by 되돌리기 or the keys', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const ids = await serviceWorker.evaluate(async () => {
    const folder = (await chrome.bookmarks.create({ parentId: '1', title: '가' })).id;
    const inside = (await chrome.bookmarks.create({ parentId: folder, title: '북 40 다음', url: 'https://x.example/' })).id;
    const others: string[] = [];
    for (let n = 10; n < 70; n++) others.push((await chrome.bookmarks.create({ parentId: '1', title: `북 ${n}`, url: `https://n${n}.example/` })).id);
    return { folder, inside, others };
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#sort').selectOption({ label: '이름' });
  const undo = page.locator('#status').getByRole('button', { name: '되돌리기' });
  const moved = page.locator(`#cards [data-id="${ids.inside}"]`);
  const [before, after] = [tile(page, ids.others[30]!), tile(page, ids.others[31]!)];
  const top = (of: typeof before) => of.evaluate((element) => Math.round(element.getBoundingClientRect().top));
  for (const way of ['되돌리기', 'the keys']) {
    await tile(page, ids.folder).locator('.folder-open').focus();
    await page.keyboard.press('Enter');
    const inWindow = page.locator(`.folder-window [data-id="${ids.inside}"]`);
    await inWindow.hover();
    await inWindow.locator('.card-move').click();
    await page.locator('#move-list [role="option"]', { hasText: '맨 위' }).click();
    await expect(undo).toBeVisible();
    await page.locator('.folder-window[open] .folder-close:not(.folder-maximize)').click();
    await moved.locator('.card-link').focus();
    await moved.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 400));
    await expect.poll(() => top(moved)).toBe(400);
    const was = await top(before);
    if (way === '되돌리기') await undo.click();
    else await page.keyboard.press(UNDO);
    await expect(moved, way).toHaveCount(0);
    await expect(after.locator('.card-link'), way).toBeFocused();
    await expect.poll(async () => Math.abs((await top(before)) - was), way).toBeLessThanOrEqual(1);
  }
});

test('what comes and goes above what shows leaves it where it is on the screen, in the page, a search’s results and a folder window', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const ids = await serviceWorker.evaluate(async () => {
    const make = async (parentId: string, title: string) => (await chrome.bookmarks.create({ parentId, title, url: `https://${title.replace(/\D/g, parentId === '1' ? 'n' : 'i')}.example/` })).id;
    const folder = (await chrome.bookmarks.create({ parentId: '1', title: '가' })).id;
    const [others, inside]: string[][] = [[], []];
    for (let n = 10; n < 70; n++) others!.push(await make('1', `북 ${n}`));
    for (let n = 10; n < 50; n++) inside!.push(await make(folder, `안 ${n}`));
    return { folder, others: others!, inside: inside! };
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const cards = page.locator('#cards');
  /** Where on the screen each tile of `list` that shows is. */
  const places = (list: Locator) =>
    list.evaluate((list) => {
      const from = Math.max(list.getBoundingClientRect().top, document.querySelector('header')!.getBoundingClientRect().bottom);
      const shown = ([...list.children] as HTMLElement[]).filter((tile) => tile.getBoundingClientRect().bottom > from && tile.getBoundingClientRect().top < window.innerHeight);
      return Object.fromEntries(shown.map((tile) => [tile.dataset.id ?? tile.dataset.folderId!, tile.getBoundingClientRect().top]));
    });
  /** Makes `change` elsewhere, waits until it shows (`tiles` in `list`, by then), and returns how many of those that showed stay where they were. */
  const staying = async (list: Locator, change: () => Promise<unknown>, tiles: number) => {
    const was = await places(list);
    await change();
    await expect(list.locator(':scope > :not([hidden])')).toHaveCount(tiles);
    await page.waitForTimeout(200);
    const now = await places(list);
    const all = Object.entries(was);
    return all.filter(([id, top]) => Math.abs((now[id] ?? Infinity) - top) <= 1).length / all.length;
  };
  const remove = (gone: string[]) => serviceWorker.evaluate(async (gone) => void (await Promise.all(gone.map((id) => chrome.bookmarks.remove(id)))), gone);
  const add = (parentId: string, count: number) =>
    serviceWorker.evaluate(
      async ({ parentId, count }) => {
        for (let n = 0; n < count; n++) await chrome.bookmarks.create({ parentId, index: 1, title: `새 ${n}`, url: `https://new${n}.example/` });
      },
      { parentId, count },
    );
  const inSight = tile(page, ids.others[30]!);
  await inSight.locator('.card-link').focus();
  await inSight.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 400));
  await page.waitForTimeout(200);
  // The folder's tile, built anew with one more in it: nothing moves.
  expect(await staying(cards, () => add(ids.folder, 1), 61)).toBe(1);
  // One gone: the others move up by one place, those first in their rows alone to the row before.
  expect(await staying(cards, () => remove([ids.others[5]!]), 60)).toBeGreaterThan(0.6);
  // In a list of rows all of them stay, however many come or go.
  await page.locator('#view').selectOption('list');
  await inSight.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 400));
  await page.waitForTimeout(200);
  expect(await staying(cards, () => remove(ids.others.slice(6, 16)), 50)).toBe(1);
  expect(await staying(cards, () => add('1', 10), 60)).toBe(1);
  await expect(inSight.locator('.card-link')).toBeFocused();
  // Nor do the results of a search, which others join and leave as their tags change.
  const urls = (from: number, to: number) => Array.from({ length: to - from }, (_, n) => `https://nn${from + n}.example/`);
  await tagElsewhere(serviceWorker, urls(30, 70), ['공부']);
  await page.locator('#search').fill('#공부');
  await expect(cards.locator(':scope > :not([hidden])')).toHaveCount(40);
  await inSight.locator('.card-link').focus();
  await inSight.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 400));
  await page.waitForTimeout(200);
  expect(await staying(cards, () => tagElsewhere(serviceWorker, urls(30, 33), []), 37)).toBe(1);
  expect(await staying(cards, () => tagElsewhere(serviceWorker, urls(26, 33), ['공부']), 44)).toBe(1);
  await expect(inSight.locator('.card-link')).toBeFocused();
  await page.locator('#search').fill('');

  await page.evaluate(() => window.scrollTo(0, 0));
  await tile(page, ids.folder).locator('.folder-open').focus();
  await page.keyboard.press('Enter');
  const list = page.locator('.folder-window[open] .folder-window-cards');
  await list.locator(`[data-id="${ids.inside[30]}"] .card-link`).focus();
  await list.evaluate((element) => element.scrollBy(0, 40));
  await page.waitForTimeout(200);
  expect(await staying(list, () => remove(ids.inside.slice(2, 12)), 31)).toBe(1);
  expect(await staying(list, () => add(ids.folder, 10), 41)).toBe(1);
});

test('a row that gets taller above what shows, its end under the header, leaves what shows where it is', async ({ context, extensionId, serviceWorker }) => {
  const ids = await serviceWorker.evaluate(async () => {
    const made: string[] = [];
    for (let n = 10; n < 100; n++) made.push((await chrome.bookmarks.create({ parentId: '1', title: `북 ${n}`, url: `https://n${n}.example/` })).id);
    return made;
  });
  const url = (n: number) => `https://n${n + 10}.example/`;
  // The rail shows from the start.
  await tagElsewhere(serviceWorker, url(89), ['팝']);
  const page = await context.newPage();
  await openGallery(page, extensionId, 1440);
  const covered = tile(page, ids[40]!);
  const tags = covered.locator('.card-tag');
  await covered.locator('.card-title').click();
  await covered.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().bottom - document.querySelector('header')!.getBoundingClientRect().bottom + 20));
  await page.waitForTimeout(200);
  /** Where the row after it starts, the first that shows, once `change` was drawn (`drawn` holds). */
  const top = (tileId: string) => tile(page, tileId).evaluate((element) => element.getBoundingClientRect().top);
  const next = await covered.evaluate((element) => {
    let tile = element as HTMLElement;
    while (tile.offsetTop === (element as HTMLElement).offsetTop) tile = tile.nextElementSibling as HTMLElement;
    return tile.dataset.id!;
  });
  const was = await top(next);
  const stays = async (what: string) => {
    await page.waitForTimeout(200);
    expect(Math.abs((await top(next)) - was), what).toBeLessThanOrEqual(1);
  };
  await tagElsewhere(serviceWorker, url(40), ['재즈']);
  await expect(tags).toHaveText('#재즈');
  await stays('a tag from another PC');
  await tagElsewhere(serviceWorker, url(40), []);
  await expect(tags).toHaveCount(0);
  await stays('taken off there');
  await page.locator('#dock-actions .dock-action[data-action="tags"]').click();
  await page.keyboard.type('재즈');
  await page.keyboard.press('Enter');
  await expect(tags).toHaveText('#재즈');
  await stays('one typed in the dock');
  await page.locator('#dock .editor-done').click();
  await page.keyboard.press(UNDO);
  await expect(tags).toHaveCount(0);
  await stays('undone');

  // Thumbnails one after another, of what shows and before it, then their tags: those tiles are built anew.
  await installModule(serviceWorker, 'src/storage/thumbnail-store.ts', 'thumbnailModule');
  const some = Array.from({ length: 30 }, (_, n) => url(30 + n));
  await serviceWorker.evaluate(async (urls) => {
    const g = globalThis as unknown as { thumbnailModule: typeof import('../../src/storage/thumbnail-store'); urlKeyModule: typeof import('../../src/storage/url-key') };
    const store = await g.thumbnailModule.ThumbnailStore.open();
    for (const url of urls) await store.setLook(await g.urlKeyModule.urlKey(url), { text: '글자', color: 'red' });
  }, some);
  await expect(tile(page, ids[59]!).locator('.card-thumb')).toContainText('글자');
  await stays('thumbnails');
  await tagElsewhere(serviceWorker, some, ['록']);
  await expect(tile(page, ids[59]!).locator('.card-tag')).toHaveText('#록');
  await stays('their tags');
});

test('the first row of a search’s results, scrolled a little, stays as the tag bar comes and goes over it and one comes in before it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const ids = await serviceWorker.evaluate(async () => {
    const made: string[] = [];
    for (let n = 10; n < 60; n++) made.push((await chrome.bookmarks.create({ parentId: '1', title: `북 ${n}`, url: `https://n${n}.example/` })).id);
    return made;
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#view').selectOption('list');
  await page.locator('#search').fill('북');
  const first = tile(page, ids[0]!);
  const top = () => first.evaluate((element) => element.getBoundingClientRect().top);
  // Its end alone shows under the header.
  const end = () => first.evaluate((element) => element.getBoundingClientRect().bottom - document.querySelector('header')!.getBoundingClientRect().bottom);
  await page.evaluate((by) => window.scrollBy(0, by), (await end()) - 10);
  await page.waitForTimeout(200);
  expect(Math.round(await end())).toBe(10);
  const was = await top();
  const stays = async (what: string) => {
    await page.waitForTimeout(200);
    expect(Math.abs((await top()) - was), what).toBeLessThanOrEqual(1);
  };
  await tagElsewhere(serviceWorker, 'https://n50.example/', ['재즈']);
  await expect(tile(page, ids[40]!).locator('.card-tag')).toHaveText('#재즈');
  await stays('the first tag');
  await tagElsewhere(serviceWorker, 'https://n50.example/', []);
  await expect(tile(page, ids[40]!).locator('.card-tag')).toHaveCount(0);
  await stays('the last one gone');
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', index: 0, title: '북 1', url: 'https://n1.example/' }));
  await expect(page.locator('#cards > :not([hidden])')).toHaveCount(51);
  await stays('one more before it');
  // At the very top the bar is seen to come.
  await page.evaluate(() => window.scrollTo(0, 0));
  await tagElsewhere(serviceWorker, 'https://n50.example/', ['재즈']);
  await expect(tile(page, ids[40]!).locator('.card-tag')).toHaveText('#재즈');
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('several new ones before the first row that shows at once, or one in a narrow window, leave that row where it is, with few tiles too', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const add = (count: number, name: string) =>
    serviceWorker.evaluate(
      ({ count, name }) =>
        Promise.all(Array.from({ length: count }, async (_, n) => (await chrome.bookmarks.create({ parentId: '1', index: 0, title: `북 ${name} ${n}`, url: `https://${name}${n}.example/` })).id)),
      { count, name },
    );
  const page = await context.newPage();
  const shown = page.locator('#cards > :not([hidden])');
  for (const [view, width, height, words, total, row, count] of [
    ['medium', 1000, 800, '북', 50, 0, 3],
    ['list', 700, 800, '북', 50, 0, 1],
    // Fewer tiles than Chrome keeps drawn above what shows or below: a search's results, and the second row without one.
    ['medium', 700, 400, '북', 3, 0, 4],
    ['small', 1366, 500, '', 11, 1, 2],
  ] as const) {
    const ids = await add(total, 'old');
    await openGallery(page, extensionId, width);
    await page.setViewportSize({ width, height });
    await page.locator('#view').selectOption(view);
    await page.locator('#search').fill(words);
    await expect(shown).toHaveCount(total);
    // The header covers a little of that row. By the tile in its middle: the others may go to the row above or below.
    const middle = await shown.evaluateAll((elements, row) => {
      const tiles = elements as HTMLElement[];
      const { offsetTop } = tiles.filter((tile, n) => tile.offsetTop !== tiles[n - 1]?.offsetTop)[row]!;
      const inRow = tiles.filter((tile) => tile.offsetTop === offsetTop);
      window.scrollBy(0, inRow[0]!.getBoundingClientRect().top - document.querySelector('header')!.getBoundingClientRect().bottom + 2);
      return inRow[Math.floor(inRow.length / 2)]!.dataset.id!;
    }, row);
    await page.waitForTimeout(200);
    const top = () => tile(page, middle).evaluate((element) => element.getBoundingClientRect().top);
    const was = await top();
    ids.push(...(await add(count, 'new')));
    await expect(shown).toHaveCount(total + count);
    await page.waitForTimeout(200);
    expect(Math.abs((await top()) - was), `${view}, ${total} of them`).toBeLessThanOrEqual(1);
    await serviceWorker.evaluate((ids) => Promise.all(ids.map((id) => chrome.bookmarks.remove(id))), ids);
  }
});

test('with words typed in 태그 and a tag open, the tags stay where they are as more of them come', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (let n = 10; n < 60; n++) await chrome.bookmarks.create({ parentId: '1', title: `북 ${n}`, url: `https://n${n}.example/` });
  });
  await tagElsewhere(
    serviceWorker,
    Array.from({ length: 40 }, (_, n) => `https://n${n + 10}.example/`),
    ['가요'],
  );
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  const open = page.locator('.tag-tile[data-tag-key="가요"]');
  await open.click();
  await page.locator('#search').fill('가');
  await page.evaluate(() => window.scrollTo(0, 30));
  await page.waitForTimeout(200);
  const cloud = () => page.locator('#tag-cloud').evaluate((element) => (element as HTMLElement).offsetHeight);
  const top = () => open.evaluate((element) => element.getBoundingClientRect().top);
  const [tall, was] = [await cloud(), await top()];
  // A row more of them: ten is the most one bookmark has.
  const more = [...'나다라마바사아자차카타파'].map((letter) => `가방${letter}`);
  await tagElsewhere(serviceWorker, 'https://n58.example/', more.slice(0, 6));
  await tagElsewhere(serviceWorker, 'https://n59.example/', more.slice(6));
  await expect(page.locator('.tag-tile')).toHaveCount(13);
  await page.waitForTimeout(200);
  expect(await cloud()).toBeGreaterThan(tall);
  expect(await page.evaluate(() => window.scrollY)).toBe(30);
  expect(Math.abs((await top()) - was)).toBeLessThanOrEqual(1);
});

test('changes elsewhere one after another above what shows do not add up to a move, in the page or a small folder window', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const seedMany = (parentId: string, count: number) =>
    serviceWorker.evaluate(
      async ({ parentId, count }) => {
        const made: string[] = [];
        for (let n = 10; n < 10 + count; n++) made.push((await chrome.bookmarks.create({ parentId, title: `북 ${n}`, url: `https://n${n}.example/` })).id);
        return made;
      },
      { parentId, count },
    );
  const ids = await seedMany('1', 90);
  await installModule(serviceWorker, 'src/storage/thumbnail-store.ts', 'thumbnailModule');
  await installModule(serviceWorker, 'src/storage/url-key.ts', 'urlKeyModule');
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#view').selectOption('large');
  // The row of 60 ends under the header; the one after it shows whole.
  const above = tile(page, ids[60]!);
  for (let n = 0; n < 2; n++) {
    await above.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().bottom - document.querySelector('header')!.getBoundingClientRect().bottom + 20));
    await page.waitForTimeout(150);
  }
  const topOf = (shown: Locator) => shown.evaluate((element) => element.getBoundingClientRect().top);
  const seen = tile(page, ids[64]!);
  let was = await topOf(seen);
  for (let at = 36; at < 52; at++) {
    await serviceWorker.evaluate(async (url) => {
      const g = globalThis as unknown as { thumbnailModule: typeof import('../../src/storage/thumbnail-store'); urlKeyModule: typeof import('../../src/storage/url-key') };
      const store = await g.thumbnailModule.ThumbnailStore.open();
      await store.setLook(await g.urlKeyModule.urlKey(url), { text: '글자', color: 'red' });
    }, `https://n${at + 10}.example/`);
    await expect(tile(page, ids[at]!).locator('.card-thumb')).toContainText('글자');
    await page.waitForTimeout(50);
  }
  expect(Math.abs((await topOf(seen)) - was), 'thumbnails, in the page').toBeLessThanOrEqual(1);

  // Chrome draws as far as the tab is tall in a folder window too, however small that is.
  const folder = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', index: 0, title: '폴더' })).id);
  const inside = await seedMany(folder, 130);
  await openGallery(page, extensionId, 1440);
  await page.setViewportSize({ width: 1440, height: 900 });
  await placeFolderWindow(page, { x: 40, y: 120, width: 520, height: 380 });
  await tile(page, folder).locator('.folder-open').focus();
  await page.keyboard.press('Enter');
  await page.locator('.folder-window[open] .folder-view').selectOption('small');
  const list = page.locator('.folder-window[open] .folder-window-cards');
  await page.waitForTimeout(200);
  // Straight down to the row of 110 or so, until it holds still for two frames.
  await list.locator(`[data-id="${inside[110]}"]`).evaluate(async (element) => {
    const list = element.closest('.folder-window-cards')!;
    for (let n = 0, off = Infinity; n < 8 && Math.abs(off) >= 1; n++) {
      off = element.getBoundingClientRect().bottom - list.getBoundingClientRect().top + 20;
      list.scrollBy(0, off);
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    }
  });
  await page.waitForTimeout(300);
  const first = list.locator(`[data-id="${inside[111]}"]`);
  was = await topOf(first);
  for (let at = 100; at > 90; at--) {
    await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: '새 이름' }), inside[at]!);
    await expect(list.locator(`[data-id="${inside[at]}"] .card-title`)).toHaveText('새 이름');
    await page.waitForTimeout(50);
  }
  expect(Math.abs((await topOf(first)) - was), 'names, in a folder window').toBeLessThanOrEqual(1);
});

test('from the settings, 되돌리기 gives focus back to their button; from a dock button gone meanwhile, to what the dock showed', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { B, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId, 1440);
  const status = page.locator('#status');
  const undo = status.getByRole('button', { name: '되돌리기' });
  const last = page.locator('#cards .card', { hasText: 'C' });
  const remove = async () => {
    await last.locator('.card-link').focus();
    await page.keyboard.press('Delete');
    await page.locator('#confirm .confirm-delete').click();
    await expect(undo).toBeVisible();
    await expect(last).toHaveCount(0);
  };
  const undone = async () => {
    await expect(status).toHaveText('되돌렸습니다.');
    await expect(last).toHaveCount(1);
  };
  await remove();
  await page.locator('#palette-button').click();
  await page.locator('#palette-language').focus();
  await undo.click();
  await undone();
  await expect(page.locator('#palette')).toBeHidden();
  await expect(page.locator('#palette-button')).toBeFocused();

  /** Focus goes from the dock's button to the toast's, by a press let go on the page's background: the dock lets go of what it shows. */
  const letGo = async (action: string) => {
    await page.locator(`#dock-actions .dock-action[data-action="${action}"]`).focus();
    await undo.hover();
    await page.mouse.down();
    await page.mouse.move(5, 500);
    await page.mouse.up();
    await expect(undo).toBeFocused();
    await expect(page.locator('#dock-actions')).toBeHidden();
    await page.keyboard.press('Enter');
    await undone();
  };
  await remove();
  await tile(page, B).locator('.card-link').focus();
  await letGo('rename');
  await expect(tile(page, B).locator('.card-link')).toBeFocused();
  await remove();
  await tile(page, music).locator('.folder-open').focus();
  await page.keyboard.press('Enter');
  const folderWindow = page.locator('.folder-window[open]');
  // Its empty part pressed, the dock shows the window's folder.
  await folderWindow.locator('.folder-window-header').click({ position: { x: 300, y: 8 } });
  await expect(page.locator('#dock-title')).toHaveText('음악');
  await letGo('rename');
  await expect(folderWindow.locator('.folder-close:not(.folder-maximize)')).toBeFocused();
});

test('되돌리기 pressed as the open tag, taken off its last bookmark, goes still undoes: held for long, or reached by Tab', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { A } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const undo = page.locator('#status').getByRole('button', { name: '되돌리기' });
  for (const way of ['held', 'Tab']) {
    await chooseShow(page, 'all');
    await tagElsewhere(serviceWorker, 'https://a.example/', ['재즈']);
    await page.locator('#cards .card', { hasText: 'b.example' }).locator('.card-link').focus();
    await page.keyboard.press('Delete');
    await page.locator('#confirm .confirm-delete').click();
    await expect(undo).toBeVisible();
    await chooseShow(page, 'tags');
    await page.locator('#tag-cloud [data-tag-key="재즈"]').click();
    await tile(page, A).hover();
    await tile(page, A).locator('.card-tags-edit').click();
    await tile(page, A).locator('.card-tags-form-remove').click();
    if (way === 'held') {
      await undo.hover();
      await page.mouse.down();
    } else {
      await page.mouse.move(5, 500);
      await page.keyboard.press('Tab');
      await expect(undo).toBeFocused();
    }
    await expect(page.locator('#tag-detail')).toBeHidden();
    await expect(undo).toBeVisible();
    if (way === 'held') await page.mouse.up();
    else await page.keyboard.press('Enter');
    await expect(page.locator('#status'), way).toHaveText('되돌렸습니다.');
    await expect.poll(() => inFolder(serviceWorker, '1'), way).toEqual(['A', 'B', 'C', '음악', '공부']);
  }
});

test('a tag’s new name undone while a photo is saved, and the next editor asked for, goes back once that one closes', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { A, B } = await seed(serviceWorker);
  await tagElsewhere(serviceWorker, 'https://a.example/', ['재즈']);
  await tagElsewhere(serviceWorker, 'https://b.example/', ['재즈']);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  // A photo is read only once told to, as a big one takes a while.
  await page.evaluate(() => {
    const read = window.createImageBitmap.bind(window);
    window.createImageBitmap = (async (image: ImageBitmapSource) => {
      await new Promise((go) => window.addEventListener('read-photo', go, { once: true }));
      return read(image);
    }) as typeof window.createImageBitmap;
  });
  const status = page.locator('#status');
  await chooseShow(page, 'tags');
  await page.locator('#tag-cloud [data-tag-key="재즈"]').click();
  await page.locator('#tag-rename').click();
  await page.locator('#folder-name-input').fill('째즈');
  await page.locator('#folder-name-input').press('Enter');
  await expect(status).toContainText('째즈');
  await tile(page, A).hover();
  await tile(page, A).locator('.card-thumb-edit').click();
  const editor = page.locator('.editor-float .card-thumb-editor');
  await editor.locator('.card-thumb-file').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: solidPng(300, 200) });
  await expect(editor.locator('.card-thumb-url')).toBeDisabled();
  await tile(page, B).hover();
  await tile(page, B).locator('.card-thumb-edit').click();
  await status.getByRole('button', { name: '되돌리기' }).click();
  await page.evaluate(() => window.dispatchEvent(new Event('read-photo')));
  await expect(tile(page, A).locator('img.card-image')).toHaveAttribute('src', /^blob:/);
  await expect(editor.locator('.card-thumb-url')).toBeEnabled();
  await expect(tile(page, B).locator('.card-tags')).toHaveText('#째즈');
  await page.keyboard.press('Escape');
  await expect(status).toHaveText('되돌렸습니다.');
  await expect(tile(page, B).locator('.card-tags')).toHaveText('#재즈');
});

test('from the search field, the keys undo a cleanup that left focus there, and the text typed otherwise', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '2', title: 'A 다시', url: 'https://a.example/#top' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#show-switch [data-scope="bookmarks"]').click();
  await page.locator('#bookmark-filter [data-scope="duplicates"]').click();
  await page.locator('#duplicates-clean').click();
  await page.locator('#confirm .confirm-delete').click();
  await expect(page.locator('#status')).toContainText('중복 1개를 지웠습니다.');
  await expect(page.locator('#search')).toBeFocused();
  await page.keyboard.press(UNDO);
  await expect(page.locator('#status')).toHaveText('되돌렸습니다: 중복 정리');
  await expect.poll(() => inFolder(serviceWorker, '2')).toEqual(['A 다시']);

  // Typed in since: the text's own undo.
  await page.locator('#search').focus();
  await page.keyboard.type('abc');
  await page.keyboard.press(UNDO);
  await expect(page.locator('#status')).not.toHaveText('되돌릴 것이 없습니다.');
  await expect(page.locator('#search')).not.toHaveValue('abc');
});

test('with no dock, a tile’s button moves it to a folder chosen; its buttons stay on the tile in every view', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { A, music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, A).hover();
  await tile(page, A).getByRole('button', { name: '폴더로 옮기기: A' }).click();
  await expect(page.locator('#move-title')).toHaveText('‘A’ 옮길 폴더');
  await page.locator('#move-filter').fill('음악');
  await page.keyboard.press('Enter');
  await expect(page.locator('#status')).toContainText('‘A’을(를) ‘음악’ 폴더로 옮겼습니다.');
  await expect.poll(() => inFolder(serviceWorker, music)).toEqual(['M1', 'M2', 'M3', 'A']);
  await page.locator('#status .gallery-status-action').click();
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);

  // A folder too, into another.
  await tile(page, study).hover();
  await tile(page, study).getByRole('button', { name: '폴더로 옮기기: 공부' }).click();
  await page.locator('#move-filter').fill('음악');
  await page.keyboard.press('Enter');
  await expect.poll(() => inFolder(serviceWorker, music)).toEqual(['M1', 'M2', 'M3', '공부']);
  await page.mouse.move(5, 400);
  await tile(page, music).locator('.card-link').focus();
  await page.keyboard.press(UNDO);
  await expect.poll(() => inFolder(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);

  // Every button of the bar within its tile, in the page and in a folder window, at narrow widths too.
  await placeFolderWindow(page, { x: 16, y: 300, width: 460, height: 400 });
  await tile(page, music).locator('.card-link').dblclick();
  const window = page.locator('.folder-window:not([hidden])');
  await expect(window.locator('.card')).toHaveCount(3);
  for (const width of [1000, 720, 560, 480]) {
    await page.setViewportSize({ width, height: 800 });
    for (const view of ['small', 'medium', 'large', 'list']) {
      await page.locator('#view').selectOption(view);
      await window.locator('.folder-view').selectOption(view);
      for (const kind of ['#cards .card', '#cards .folder-card', '.folder-window .card']) {
        const over = await page
          .locator(kind)
          .first()
          .evaluate((tile) => {
            const bar = tile.querySelector('.card-actions')!.getBoundingClientRect();
            const box = tile.getBoundingClientRect();
            const words = [...tile.querySelectorAll('.card-meta')].map((element) => element.getBoundingClientRect().right);
            return { left: bar.left - box.left, right: box.right - bar.right, clear: Math.max(...words) <= bar.left || bar.bottom <= tile.querySelector('.card-body')!.getBoundingClientRect().top };
          });
        expect(over.left, `${width} ${view} ${kind}`).toBeGreaterThanOrEqual(0);
        expect(over.right, `${width} ${view} ${kind}`).toBeGreaterThanOrEqual(0);
        expect(over.clear, `${width} ${view} ${kind}`).toBe(true);
      }
    }
  }

  // Beside the dock, which has it, no bar.
  await page.setViewportSize({ width: 1440, height: 900 });
  await tile(page, A).hover();
  await expect(tile(page, A).locator('.card-move')).toBeHidden();
});
