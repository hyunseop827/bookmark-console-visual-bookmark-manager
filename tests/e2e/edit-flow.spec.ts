// The editing flow (046): messages as a toast that can undo a delete, focus kept on the tiles after
// an edit or a delete, and keys for the chosen tile (F2, Delete, Shift+F10 to the dock).
import type { Page, Worker } from '@playwright/test';
import { chooseShow, expect, passSaveDelay, redrawnSince, test } from './fixtures';

async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    await chrome.bookmarks.create({ parentId: music.id, title: 'M1', url: 'https://m1.example/' });
    const jazz = await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    await chrome.bookmarks.create({ parentId: jazz.id, title: 'J1', url: 'https://j1.example/' });
    for (const title of ['A', 'B', 'C']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
    return { music: music.id };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const tile = (page: Page, title: string) =>
  page.locator('#cards').locator('.card, .folder-card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });

/** Chooses the tile (a first press only chooses it) and presses the dock's button `label` for it. */
async function dockAction(page: Page, title: string, label: string) {
  const target = tile(page, title);
  await target.locator('.card-link, .folder-open').first().click();
  await expect(page.locator('#dock-title')).toHaveText(title);
  await page.locator('#dock .dock-action', { hasText: label }).click();
}

function tree(worker: Worker, id: string) {
  return worker.evaluate(async (id) => {
    const walk = (node: chrome.bookmarks.BookmarkTreeNode): unknown =>
      node.url !== undefined ? node.title : { [node.title]: (node.children ?? []).map(walk) };
    const [root] = await chrome.bookmarks.getSubTree(id);
    return (root!.children ?? []).map(walk);
  }, id);
}

test('a deleted bookmark or folder can be put back from the toast, where it was, with what was inside', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const before = await tree(serviceWorker, '1');

  await dockAction(page, 'B', '지우기');
  await page.locator('#confirm .confirm-delete').click();
  const status = page.locator('#status');
  await expect(status).toContainText('‘B’ 북마크를 지웠습니다.');
  // A toast above the key guide, out of the page's flow, not in the warning color.
  expect(await status.evaluate((element) => getComputedStyle(element).position)).toBe('fixed');
  await expect(status).not.toHaveClass(/gallery-status--error/);
  await expect(tile(page, 'B')).toHaveCount(0);
  await status.getByRole('button', { name: '되돌리기' }).click();
  await expect(status).toHaveText('되돌렸습니다.');
  await expect.poll(() => tree(serviceWorker, '1')).toEqual(before);
  await expect(tile(page, 'B')).toHaveCount(1);

  // A folder, with its bookmarks and folders inside.
  await dockAction(page, '음악', '지우기');
  await page.locator('#confirm .confirm-delete').click();
  await expect(status).toContainText('‘음악’ 폴더를 지웠습니다.');
  await status.getByRole('button', { name: '되돌리기' }).click();
  await expect.poll(() => tree(serviceWorker, '1')).toEqual(before);
});

test('a message about a problem shows in the warning color; a toast goes away by itself', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  // Deleting a bookmark that Chrome no longer has fails.
  await page.evaluate(() => {
    const original = chrome.bookmarks.remove;
    chrome.bookmarks.remove = (() => Promise.reject(new Error('막힘'))) as typeof original;
  });
  await dockAction(page, 'A', '지우기');
  await page.locator('#confirm .confirm-delete').click();
  await expect(page.locator('#status')).toHaveText('지우지 못했습니다: 막힘');
  await expect(page.locator('#status')).toHaveClass(/gallery-status--error/);
  await page.clock.runFor(6500);
  await expect(page.locator('#status')).toHaveText('');
  await expect(page.locator('#status')).toBeHidden();
});

test('F2 renames the tile with focus, and focus comes back to it once saved', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, 'A').locator('.card-link').focus();
  await page.keyboard.press('F2');
  const input = tile(page, 'A').locator('.card-rename-input');
  await expect(input).toBeFocused();
  await input.fill('새 이름');
  await input.press('Enter');
  await expect(tile(page, '새 이름').locator('.card-link')).toBeFocused();
  // A folder too.
  await tile(page, '음악').locator('.folder-open').focus();
  await page.keyboard.press('F2');
  const folderInput = tile(page, '음악').locator('.card-rename-input');
  await expect(folderInput).toBeFocused();
  await folderInput.fill('노래');
  await folderInput.press('Enter');
  await expect(tile(page, '노래').locator('.folder-open')).toBeFocused();
});

test('Delete deletes the tile with focus after asking; focus goes to the tile now in its place, which the dock shows', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, 'B').locator('.card-link').focus();
  await page.keyboard.press('Delete');
  await expect(page.locator('#confirm')).toBeVisible();
  await page.locator('#confirm .confirm-delete').click();
  await expect(tile(page, 'B')).toHaveCount(0);
  await expect(tile(page, 'C').locator('.card-link')).toBeFocused();
  await expect(page.locator('#dock-title')).toHaveText('C');
  // The last tile: the one before it.
  await page.keyboard.press('Delete');
  await page.locator('#confirm .confirm-delete').click();
  await expect(tile(page, 'C')).toHaveCount(0);
  await expect(tile(page, 'A').locator('.card-link')).toBeFocused();
  // From the dock's 지우기 as well.
  await page.locator('#dock .dock-action', { hasText: '지우기' }).click();
  await page.locator('#confirm .confirm-delete').click();
  await expect(tile(page, 'A')).toHaveCount(0);
  await expect(page.locator('#cards .folder-card .folder-open').first()).toBeFocused();
});

test('Shift+F10 goes from the tile to the dock buttons, which show the keys; Escape comes back', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, 'A').locator('.card-link').focus();
  await page.keyboard.press('Shift+F10');
  await expect(page.locator('#dock .dock-action').first()).toBeFocused();
  await expect(page.locator('#dock .dock-action', { hasText: '이름 바꾸기' }).locator('kbd')).toHaveText('F2');
  await expect(page.locator('#dock .dock-action', { hasText: '지우기' }).locator('kbd')).toHaveText('Del');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(tile(page, 'A').locator('.card-link')).toBeFocused();
});

test('in 태그 없음, a tile tagged leaves the list and focus goes to the next one', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'untagged');
  const first = page.locator('#cards .card').first();
  const second = await page.locator('#cards .card').nth(1).locator('.card-title').textContent();
  await first.locator('.card-link').focus();
  await page.locator('#dock .dock-action', { hasText: '태그' }).click();
  await page.locator('.card-tags-form-input').fill('정리 ');
  await page.locator('.card-tags-form-input').press('Enter');
  await expect(page.locator('#cards .card').first().locator('.card-title')).toHaveText(second!);
  await expect(page.locator('#cards .card').first().locator('.card-link')).toBeFocused();
});

test('a folder renamed in the folder window keeps focus there, even once redrawn, while it also shows in the gallery', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  // 폴더 shows every folder: 재즈 is in the gallery and in the window of 음악.
  await chooseShow(page, 'folders');
  await tile(page, '음악').locator('.folder-open').dblclick();
  const inWindow = page.locator('#folder-cards .folder-card').filter({ has: page.locator('.card-title', { hasText: /^재즈$/ }) });
  await inWindow.locator('.folder-open').focus();
  await page.keyboard.press('F2');
  await inWindow.locator('.card-rename-input').fill('블루스');
  await inWindow.locator('.card-rename-input').press('Enter');
  const renamed = page.locator('#folder-cards .folder-card').filter({ has: page.locator('.card-title', { hasText: /^블루스$/ }) });
  await expect(renamed.locator('.folder-open')).toBeFocused();
  // Chrome's change comes back and the tiles are drawn again.
  await expect(tile(page, '블루스')).toHaveCount(1);
  await redrawnSince(page, serviceWorker);
  await expect(renamed.locator('.folder-open')).toBeFocused();
});

test('in 태그 없음 with the folder window open, a tile tagged leaves focus in 태그 없음, on the tile now in its place', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  await tile(page, '음악').locator('.folder-open').dblclick();
  await chooseShow(page, 'untagged');
  // M1 is in 태그 없음 and in the window of 음악.
  const outside = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^M1$/ }) });
  const list = page.locator('#cards .card .card-title');
  const titles = await list.allTextContents();
  const next = titles[titles.indexOf('M1') + 1]!;
  await outside.locator('.card-link').focus();
  await page.locator('#dock .dock-action', { hasText: '태그' }).click();
  await page.locator('.card-tags-form-input').fill('정리 ');
  await page.locator('.card-tags-form-input').press('Enter');
  const after = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${next}$`) }) });
  await expect(after.locator('.card-link')).toBeFocused();
  // Kept there once the tag is saved too, a moment later.
  await passSaveDelay(page);
  await page.waitForTimeout(300);
  await expect(after.locator('.card-link')).toBeFocused();
});
