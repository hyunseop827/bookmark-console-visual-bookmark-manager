import type { Locator, Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

/**
 * Bookmark bar: A, 음악/[힙합 영상, 재즈/[J1]]. Other bookmarks: O1. Mobile bookmarks stays empty.
 * Returns the ids and the titles Chrome gives the top-level folders.
 */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const a = await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    const hiphop = await chrome.bookmarks.create({ parentId: music.id, title: '힙합 영상', url: 'https://hiphop.example/' });
    const jazz = await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    const j1 = await chrome.bookmarks.create({ parentId: jazz.id, title: 'J1', url: 'https://j1.example/' });
    const o1 = await chrome.bookmarks.create({ parentId: '2', title: 'O1', url: 'https://o1.example/' });
    const [other] = await chrome.bookmarks.get('2');
    return { a: a.id, music: music.id, hiphop: hiphop.id, jazz: jazz.id, j1: j1.id, o1: o1.id, otherTitle: other!.title };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

function folderTile(scope: Page | Locator, name: string) {
  const page = 'page' in scope ? scope.page() : scope;
  return scope.locator('.folder-card').filter({ has: page.locator('.folder-name', { hasText: new RegExp(`^${name}$`) }) });
}

async function openFolder(page: Page, name: string) {
  await folderTile(page, name).locator('.folder-open').click();
  await expect(page.locator('#folder-window')).toBeVisible();
}

function titlesIn(page: Page, root: string) {
  return page.locator(`${root} .card-title`).allTextContents();
}

async function bookmarkTitles(worker: Worker, parentId: string) {
  return worker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), parentId);
}

test('the outer view shows the bookmark bar opened, then other non-empty top-level folders', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { otherTitle } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  expect(await titlesIn(page, '#cards')).toEqual(['A', '음악', otherTitle]);
  await expect(page.locator('#cards .card')).toHaveCount(1);
  await expect(page.locator('#cards .folder-card')).toHaveCount(2);
  await expect(page.locator('#count')).toHaveText('북마크 4개');
  await expect(folderTile(page, '음악').locator('.card-meta')).toHaveText('북마크 1 · 폴더 1');
  await expect(folderTile(page, otherTitle).locator('.card-meta')).toHaveText('북마크 1');
  // Top-level folders cannot be renamed or deleted; other folders can.
  await expect(folderTile(page, otherTitle).locator('.card-action')).toHaveCount(0);
  await expect(folderTile(page, '음악').locator('.card-edit')).toHaveAttribute('aria-label', '폴더 이름 바꾸기: 음악');
  await expect(folderTile(page, '음악').locator('.card-delete')).toHaveAttribute('aria-label', '폴더 지우기: 음악');
  await expect(folderTile(page, '음악').locator('.folder-open')).toHaveAttribute('aria-label', '폴더 열기: 음악');
});

test('a folder opens in a window over the gallery: subfolders open inside, the path goes back, three ways close it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { otherTitle } = await seed(serviceWorker);
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: '빈' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const dialog = page.locator('#folder-window');
  const path = page.locator('#folder-path');

  await openFolder(page, '음악');
  await expect(path).toHaveText('음악');
  expect(await titlesIn(page, '#folder-cards')).toEqual(['힙합 영상', '재즈']);
  // The gallery stays behind, untouched.
  await expect(page.locator('#cards .folder-card')).toHaveCount(3);

  await folderTile(dialog, '재즈').locator('.folder-open').click();
  await expect(path.locator('.folder-path-step')).toHaveText(['음악']);
  await expect(path.locator('.folder-path-current')).toHaveText('재즈');
  expect(await titlesIn(page, '#folder-cards')).toEqual(['J1']);
  await path.locator('.folder-path-step', { hasText: '음악' }).click();
  expect(await titlesIn(page, '#folder-cards')).toEqual(['힙합 영상', '재즈']);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await openFolder(page, '음악');
  await page.locator('#folder-close').click();
  await expect(dialog).toBeHidden();
  await openFolder(page, '음악');
  await page.mouse.click(4, 4);
  await expect(dialog).toBeHidden();

  // Another top-level folder starts its path with its own name.
  await openFolder(page, otherTitle);
  await expect(path).toHaveText(otherTitle);
  expect(await titlesIn(page, '#folder-cards')).toEqual(['O1']);
  await page.keyboard.press('Escape');

  await openFolder(page, '빈');
  await expect(page.locator('#folder-cards .cards-empty')).toHaveText('빈 폴더입니다.');
});

test('new folder makes a "새 폴더" folder and opens its name field, in the bar or in the open folder', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  await page.locator('#new-folder').click();
  const field = page.locator('.card-rename-input');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('새 폴더');
  await field.fill('공부');
  await field.press('Enter');
  await expect(folderTile(page, '공부')).toBeVisible();
  expect(await bookmarkTitles(serviceWorker, '1')).toEqual(['A', '음악', '공부']);

  // In the folder window; Escape keeps the name and leaves the window open.
  await openFolder(page, '음악');
  await page.locator('#folder-new').click();
  await expect(page.locator('#folder-cards .card-rename-input')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#folder-window')).toBeVisible();
  await expect(folderTile(page.locator('#folder-cards'), '새 폴더')).toBeVisible();
  expect(await bookmarkTitles(serviceWorker, music)).toEqual(['힙합 영상', '재즈', '새 폴더']);
});

test('a folder is renamed in Chrome from its ✎', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tile = folderTile(page, '음악');
  await tile.hover();
  await tile.locator('.card-edit').click();
  const field = page.locator('.card-rename-input');
  await expect(field).toHaveValue('음악');
  await field.fill('노래');
  await field.press('Enter');
  await expect(folderTile(page, '노래')).toBeVisible();
  expect(await serviceWorker.evaluate(async (id) => (await chrome.bookmarks.get(id))[0]!.title, music)).toBe('노래');
});

test('deleting asks first: cancel and Escape keep it, delete removes it from Chrome', async ({ context, extensionId, serviceWorker }) => {
  const { a, music } = await seed(serviceWorker);
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: '빈' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const confirm = page.locator('#confirm');
  const card = page.locator('#cards .card').first();

  await card.hover();
  await card.locator('.card-delete').click();
  await expect(confirm).toBeVisible();
  await expect(page.locator('#confirm-message')).toHaveText('‘A’ 북마크를 지울까요?');
  await expect(page.locator('.confirm-cancel')).toBeFocused();
  await page.locator('.confirm-cancel').click();
  await expect(confirm).toBeHidden();
  await card.hover();
  await card.locator('.card-delete').click();
  await page.keyboard.press('Escape');
  await expect(confirm).toBeHidden();
  // Enter on the focused cancel button does not delete either.
  await card.hover();
  await card.locator('.card-delete').click();
  await page.keyboard.press('Enter');
  await expect(confirm).toBeHidden();
  expect(await bookmarkTitles(serviceWorker, '1')).toEqual(['A', '음악', '빈']);

  await card.hover();
  await card.locator('.card-delete').click();
  await page.locator('.confirm-delete').click();
  await expect(page.locator('#cards .card')).toHaveCount(0);
  expect(await serviceWorker.evaluate((id) => chrome.bookmarks.get(id).then(() => true, () => false), a)).toBe(false);

  // An empty folder, then a folder with contents (counted all the way down).
  const empty = folderTile(page, '빈');
  await empty.hover();
  await empty.locator('.card-delete').click();
  await expect(page.locator('#confirm-message')).toHaveText('‘빈’ 폴더를 지울까요?');
  await page.locator('.confirm-delete').click();
  await expect(folderTile(page, '빈')).toHaveCount(0);

  const tile = folderTile(page, '음악');
  await tile.hover();
  await tile.locator('.card-delete').click();
  await expect(page.locator('#confirm-message')).toHaveText('‘음악’ 폴더와 안의 북마크 2개, 폴더 1개를 모두 지울까요?');
  await page.locator('.confirm-delete').click();
  await expect(folderTile(page, '음악')).toHaveCount(0);
  expect(await serviceWorker.evaluate((id) => chrome.bookmarks.get(id).then(() => true, () => false), music)).toBe(false);
  expect(await bookmarkTitles(serviceWorker, '1')).toEqual([]);
});

test('bookmarks are deleted, renamed and tagged inside the folder window too', async ({ context, extensionId, serviceWorker }) => {
  const { jazz } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await openFolder(page, '음악');
  const window = page.locator('#folder-cards');

  // Rename; Escape in the field cancels the rename and keeps the window open.
  const card = window.locator('.card').first();
  await card.hover();
  await card.locator('.card-edit').click();
  await page.locator('.card-rename-input').press('Escape');
  await expect(page.locator('#folder-window')).toBeVisible();
  await card.hover();
  await card.locator('.card-edit').click();
  await page.locator('.card-rename-input').fill('랩');
  await page.locator('.card-rename-input').press('Enter');
  await expect(window.locator('.card-title').first()).toHaveText('랩');

  // Tags.
  await window.locator('.card').first().hover();
  await window.locator('.card').first().locator('.card-tags-edit').click();
  await page.locator('.card-tags-form-input').fill('힙합 ');
  await page.locator('.card-tags-form-input').press('Escape');
  await expect(page.locator('#folder-window')).toBeVisible();
  await expect(window.locator('.card').first().locator('.card-tag')).toHaveText(['#힙합']);

  // Delete inside a subfolder.
  await folderTile(window, '재즈').locator('.folder-open').click();
  await window.locator('.card').first().hover();
  await window.locator('.card').first().locator('.card-delete').click();
  await page.locator('.confirm-delete').click();
  await expect(window.locator('.cards-empty')).toHaveText('빈 폴더입니다.');
  await expect(page.locator('#folder-window')).toBeVisible();
  expect(await bookmarkTitles(serviceWorker, jazz)).toEqual([]);
});

test('searching shows every matching bookmark, folders included, without folder tiles', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  // Tag J1 (two folders down) from the folder window.
  await openFolder(page, '음악');
  await folderTile(page.locator('#folder-cards'), '재즈').locator('.folder-open').click();
  const j1 = page.locator('#folder-cards .card').first();
  await j1.hover();
  await j1.locator('.card-tags-edit').click();
  await page.locator('.card-tags-form-input').fill('재즈곡 ');
  await page.locator('.card-tags-form-input').press('Enter');
  await page.keyboard.press('Escape');
  await expect(page.locator('#folder-window')).toBeHidden();

  await page.locator('#search').fill('재즈');
  await expect(page.locator('#cards .folder-card')).toHaveCount(0);
  expect(await page.locator('#cards .card:not([hidden]) .card-title').allTextContents()).toEqual(['J1']);
  await expect(page.locator('#count')).toHaveText('북마크 4개 중 1개');

  await page.locator('#search').fill('');
  await expect(page.locator('#cards .folder-card')).toHaveCount(2);
  expect(await titlesIn(page, '#cards')).toContain('음악');
});

test('changes made elsewhere show in the open folder window, which closes if its folder goes away', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await openFolder(page, '음악');

  await serviceWorker.evaluate((id) => chrome.bookmarks.create({ parentId: id, title: '새 곡', url: 'https://new.example/' }), music);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['힙합 영상', '재즈', '새 곡']);
  await expect(folderTile(page, '음악').locator('.card-meta')).toHaveText('북마크 2 · 폴더 1');

  await serviceWorker.evaluate((id) => chrome.bookmarks.removeTree(id), music);
  await expect(page.locator('#folder-window')).toBeHidden();
  await expect(folderTile(page, '음악')).toHaveCount(0);
});
