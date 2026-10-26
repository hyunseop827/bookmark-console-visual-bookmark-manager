import type { Locator, Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

/** Bookmark bar: 🎵 음악/[재즈/[J1]], 공부 (no icon), A. */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '🎵 음악' });
    const jazz = await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    await chrome.bookmarks.create({ parentId: jazz.id, title: 'J1', url: 'https://j1.example/' });
    const study = await chrome.bookmarks.create({ parentId: '1', title: '공부' });
    await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    return { music: music.id, jazz: jazz.id, study: study.id };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

function tileOf(scope: Page | Locator, id: string) {
  return scope.locator(`.folder-card[data-folder-id="${id}"]`);
}

async function titleOf(worker: Worker, id: string) {
  return worker.evaluate(async (folderId) => (await chrome.bookmarks.get(folderId))[0]!.title, id);
}

async function openPicker(tile: Locator) {
  await tile.hover();
  await tile.locator('.folder-icon-edit').click();
  await expect(tile.locator('.folder-icon-picker')).toBeVisible();
}

test('the emoji a folder name starts with shows as its icon, not in its name', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  const musicTile = tileOf(page, music);
  await expect(musicTile.locator('.folder-icon')).toHaveText('🎵');
  await expect(musicTile.locator('.folder-name')).toHaveText('음악');
  await expect(musicTile.locator('.folder-icon-edit')).toHaveText('🎵');
  await expect(musicTile.locator('.folder-icon-edit')).toHaveAttribute('aria-label', '폴더 아이콘 바꾸기: 음악');
  await expect(musicTile.locator('.folder-open')).toHaveAttribute('aria-label', '폴더 열기: 음악');
  await expect(tileOf(page, study).locator('.folder-icon')).toHaveText('📁');
  await expect(tileOf(page, study).locator('.folder-name')).toHaveText('공부');

  // The folder window's path shows the icon before the name.
  await musicTile.locator('.folder-open').click();
  await expect(page.locator('#folder-path')).toHaveText('🎵 음악');
  await page.keyboard.press('Escape');

  // The delete message names it with its icon.
  await musicTile.hover();
  await musicTile.locator('.card-delete').click();
  await expect(page.locator('#confirm-message')).toHaveText('‘🎵 음악’ 폴더와 안의 북마크 1개, 폴더 1개를 모두 지울까요?');
  await page.keyboard.press('Escape');

  // A change made elsewhere (another PC, Chrome's bookmark manager) shows too.
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: '🦊여우' }), study);
  await expect(tileOf(page, study).locator('.folder-icon')).toHaveText('🦊');
  await expect(tileOf(page, study).locator('.folder-name')).toHaveText('여우');
});

test('renaming edits the name alone and keeps the icon in front', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tile = tileOf(page, music);
  await tile.hover();
  await tile.locator('.card-edit').click();
  const field = page.locator('.card-rename-input');
  await expect(field).toHaveValue('음악');
  await field.fill('노래');
  await field.press('Enter');
  await expect(tile.locator('.folder-name')).toHaveText('노래');
  await expect(tile.locator('.folder-icon')).toHaveText('🎵');
  expect(await titleOf(serviceWorker, music)).toBe('🎵 노래');

  // A blank name leaves the icon alone.
  await tile.hover();
  await tile.locator('.card-edit').click();
  await field.fill('');
  await field.press('Enter');
  await expect(tile.locator('.folder-name')).toHaveText('이름 없는 폴더');
  expect(await titleOf(serviceWorker, music)).toBe('🎵');
});

test('the icon picker sets, replaces and removes the icon in Chrome', async ({ context, extensionId, serviceWorker }) => {
  const { study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tile = tileOf(page, study);
  const picker = tile.locator('.folder-icon-picker');

  await openPicker(tile);
  await expect(picker.locator('.folder-icon-choice')).toHaveCount(28);
  // No icon yet: the first cell (none, shown as 📁) is pressed and has focus.
  const none = picker.locator('.folder-icon-choice').first();
  await expect(none).toHaveText('📁');
  await expect(none).toHaveAttribute('aria-label', '없음 (기본 📁)');
  await expect(none).toHaveAttribute('aria-pressed', 'true');
  await expect(none).toBeFocused();
  // The tile's other buttons wait while the picker is open.
  await expect(tile.locator('.card-edit')).toBeDisabled();

  await picker.getByRole('button', { name: '책', exact: true }).click();
  await expect(picker).toHaveCount(0);
  await expect(tile.locator('.folder-icon')).toHaveText('📚');
  await expect(tile.locator('.folder-name')).toHaveText('공부');
  await expect(tile.locator('.folder-icon-edit')).toBeFocused();
  expect(await titleOf(serviceWorker, study)).toBe('📚 공부');
  // Chrome's onChanged redraws the tiles a moment later; focus stays on the icon button.
  await page.waitForTimeout(1000);
  await expect(tileOf(page, study).locator('.folder-icon-edit')).toBeFocused();

  await openPicker(tile);
  const book = picker.getByRole('button', { name: '책', exact: true });
  await expect(book).toHaveAttribute('aria-pressed', 'true');
  await expect(book).toBeFocused();
  await picker.getByRole('button', { name: '게임', exact: true }).click();
  await expect(tile.locator('.folder-icon')).toHaveText('🎮');
  expect(await titleOf(serviceWorker, study)).toBe('🎮 공부');

  await openPicker(tile);
  await picker.getByRole('button', { name: '없음 (기본 📁)' }).click();
  await expect(tile.locator('.folder-icon')).toHaveText('📁');
  expect(await titleOf(serviceWorker, study)).toBe('공부');
});

test('the picker works by keyboard; Escape and pressing outside close it without a change', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tile = tileOf(page, music);
  const picker = tile.locator('.folder-icon-picker');
  const cells = picker.locator('.folder-icon-choice');

  await tile.locator('.folder-icon-edit').focus();
  await page.keyboard.press('Enter');
  // 🎵 is the second cell, after none.
  await expect(cells.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(cells.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(cells.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(cells.nth(7)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(cells.nth(8)).toBeFocused();
  await page.keyboard.press('End');
  await expect(cells.nth(27)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(cells.nth(27)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(cells.nth(0)).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(picker).toHaveCount(0);
  await expect(tile.locator('.folder-icon-edit')).toBeFocused();
  expect(await titleOf(serviceWorker, music)).toBe('🎵 음악');

  await openPicker(tile);
  await page.mouse.click(4, 4);
  await expect(picker).toHaveCount(0);
  expect(await titleOf(serviceWorker, music)).toBe('🎵 음악');

  // Choosing the icon it already has writes nothing.
  await openPicker(tile);
  await page.keyboard.press('Enter');
  await expect(picker).toHaveCount(0);
  expect(await titleOf(serviceWorker, music)).toBe('🎵 음악');

  // Enter on another cell saves it.
  await openPicker(tile);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect(tile.locator('.folder-icon')).toHaveText('🎧');
  expect(await titleOf(serviceWorker, music)).toBe('🎧 음악');
});

test('the picker works in the folder window, and Escape there closes only the picker', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, jazz } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tileOf(page, music).locator('.folder-open').click();
  const dialog = page.locator('#folder-window');
  const tile = tileOf(dialog, jazz);

  await openPicker(tile);
  await page.keyboard.press('Escape');
  await expect(tile.locator('.folder-icon-picker')).toHaveCount(0);
  await expect(dialog).toBeVisible();

  await openPicker(tile);
  await tile.getByRole('button', { name: '음악', exact: true }).click();
  await expect(tile.locator('.folder-icon')).toHaveText('🎵');
  expect(await titleOf(serviceWorker, jazz)).toBe('🎵 재즈');
  await tile.locator('.folder-open').click();
  await expect(page.locator('#folder-path .folder-path-step')).toHaveText(['🎵 음악']);
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('🎵 재즈');
});
