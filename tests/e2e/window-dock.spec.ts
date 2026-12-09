// The dock shows the folder of a folder window (060): chosen by a press on the window (not on one of
// its tiles), by focus coming into it, when a folder opens, when a window shows another folder or
// comes to the front in place of one closed; and its buttons act on that folder.
import type { Locator, Page, Worker } from '@playwright/test';
import { expect, placeFolderWindow, test } from './fixtures';

/** Bookmark bar: A, 음악/[M1, 재즈/[J1]], 공부/[S1]. */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const a = await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    await chrome.bookmarks.create({ parentId: music.id, title: 'M1', url: 'https://m1.example/' });
    const jazz = await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    await chrome.bookmarks.create({ parentId: jazz.id, title: 'J1', url: 'https://j1.example/' });
    const study = await chrome.bookmarks.create({ parentId: '1', title: '공부' });
    await chrome.bookmarks.create({ parentId: study.id, title: 'S1', url: 'https://s1.example/' });
    return { a: a.id, music: music.id, jazz: jazz.id, study: study.id };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const windows = (page: Page) => page.locator('dialog.folder-window[open]');
const windowOf = (page: Page, name: string) => windows(page).filter({ has: page.locator('.folder-path-current', { hasText: new RegExp(`^${name}$`) }) });
const folderTile = (scope: Page | Locator, id: string) => scope.locator(`.folder-card[data-folder-id="${id}"]`).first();
const actionNames = (page: Page) => page.locator('#dock .dock-action > span');
const action = (page: Page, name: string) => page.locator(`#dock .dock-action[data-action="${name}"]`);

test('a press on a folder window, not on its tiles, shows its folder in the dock', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  // Opened: the dock shows the open folder, with its picture, and what can be done to it.
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await expect(page.locator('#dock-title')).toHaveText('음악');
  await expect(page.locator('#dock-sub')).toHaveText('북마크 1 · 폴더 1');
  await expect(page.locator('#dock-path')).toBeHidden();
  await expect(page.locator('#dock-preview .folder-thumb .folder-paper')).toHaveCount(2);
  await expect(actionNames(page)).toHaveText(['이름 바꾸기', '썸네일 바꾸기', '폴더로 옮기기', '지우기', '창 닫기']);
  await expect(action(page, 'close').locator('kbd')).toHaveText('Esc');
  await expect(page.locator('#dock .dock-action--main')).toHaveCount(0);
  await expect(action(page, 'rename')).toHaveAttribute('aria-label', '이름 바꾸기: 음악');
  await expect(page.locator('.tile--selected')).toHaveCount(0);

  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  await expect(page.locator('#dock-title')).toHaveText('공부');
  // The title bar of the one behind: it comes to the front, and the dock shows it.
  await windowOf(page, '음악').locator('.folder-window-header').click({ position: { x: 120, y: 15 } });
  await expect(windowOf(page, '음악')).toHaveClass(/folder-window--active/);
  await expect(page.locator('#dock-title')).toHaveText('음악');
  // The room below the tiles of the other.
  const second = (await windowOf(page, '공부').boundingBox())!;
  await page.mouse.click(second.x + 100, second.y + second.height - 20);
  await expect(windowOf(page, '공부')).toHaveClass(/folder-window--active/);
  await expect(page.locator('#dock-title')).toHaveText('공부');
  // A tile of it is chosen as before; the room around it again, the window.
  const s1 = windowOf(page, '공부').locator('.card');
  await s1.locator('.card-link').click();
  await expect(s1).toHaveClass(/tile--selected/);
  await expect(page.locator('#dock-title')).toHaveText('S1');
  await page.mouse.click(second.x + 100, second.y + second.height - 20);
  await expect(page.locator('#dock-title')).toHaveText('공부');
  await expect(page.locator('.tile--selected')).toHaveCount(0);
  // A press on the dock keeps it; the gallery's background lets it go.
  await page.locator('#dock-title').click();
  await expect(page.locator('#dock-title')).toHaveText('공부');
  await page.mouse.click(20, 300);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'gallery');
  await expect(page.locator('#dock-library')).toBeVisible();
});

test('the dock follows the folder shown: brought to the front, gone into another, the window in front after a close', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, jazz, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  await expect(page.locator('#dock-title')).toHaveText('공부');
  // Opened again from the gallery: its window comes to the front, and the dock shows it.
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await expect(windows(page)).toHaveCount(2);
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await expect(page.locator('#dock-title')).toHaveText('음악');
  // Into 재즈 in the same window: the dock shows 재즈, below 음악.
  await folderTile(windowOf(page, '음악'), jazz).locator('.folder-open').dblclick();
  await expect(windowOf(page, '재즈')).toBeVisible();
  await expect(page.locator('#dock-title')).toHaveText('재즈');
  await expect(page.locator('#dock-path')).toHaveText('음악');
  // Back up by its path.
  await windowOf(page, '재즈').locator('.folder-path-step', { hasText: '음악' }).click();
  await expect(page.locator('#dock-title')).toHaveText('음악');
  await expect(page.locator('#dock-path')).toBeHidden();
  // 재즈 with Ctrl, and by the dock's 새 창으로 열기: a new window each time, which the dock shows.
  await folderTile(windowOf(page, '음악'), jazz).locator('.folder-open').click({ modifiers: ['ControlOrMeta'] });
  await expect(windows(page)).toHaveCount(3);
  await expect(page.locator('#dock-title')).toHaveText('재즈');
  await windowOf(page, '재즈').locator('.folder-close:not(.folder-maximize)').click();
  await expect(page.locator('#dock-title')).toHaveText('음악');
  await folderTile(windowOf(page, '음악'), jazz).locator('.folder-open').click();
  await expect(page.locator('#dock-kind')).toHaveText('폴더');
  await action(page, 'apart').click();
  await expect(windows(page)).toHaveCount(3);
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await expect(page.locator('#dock-title')).toHaveText('재즈');
  await windowOf(page, '재즈').locator('.folder-close:not(.folder-maximize)').click();
  await expect(page.locator('#dock-title')).toHaveText('음악');
  // Closed by its ×: the one now in front is shown. The last one closed, focus goes back to the tile
  // it was opened from (as before 060), which is chosen.
  await windowOf(page, '음악').locator('.folder-close:not(.folder-maximize)').click();
  await expect(windows(page)).toHaveCount(1);
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await expect(page.locator('#dock-title')).toHaveText('공부');
  await windowOf(page, '공부').locator('.folder-close:not(.folder-maximize)').click();
  await expect(windows(page)).toHaveCount(0);
  await expect(folderTile(page.locator('#cards'), study)).toHaveClass(/tile--selected/);
  await expect(page.locator('#dock-kind')).toHaveText('폴더');
});

test('the dock’s buttons act on the window’s folder: rename, thumbnail, move, delete and close', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  await expect(page.locator('#dock-title')).toHaveText('공부');

  // 이름 바꾸기 asks in the name dialog, starting from its name; from the keyboard, focus comes back.
  await action(page, 'rename').focus();
  await page.keyboard.press('Enter');
  const nameDialog = page.locator('#folder-name-dialog');
  await expect(nameDialog).toBeVisible();
  await expect(page.locator('#folder-name-label')).toHaveText('폴더 이름');
  await expect(page.locator('#folder-name-create')).toHaveText('바꾸기');
  await expect(page.locator('#folder-name-input')).toHaveValue('공부');
  await page.keyboard.type('공부 노트');
  await page.keyboard.press('Enter');
  await expect(page.locator('#dock-title')).toHaveText('공부 노트');
  await expect(windowOf(page, '공부 노트')).toBeVisible();
  await expect(folderTile(page.locator('#cards'), study).locator('.folder-name')).toHaveText('공부 노트');
  expect(await serviceWorker.evaluate(async (id) => (await chrome.bookmarks.get(id))[0]!.title, study)).toBe('공부 노트');
  await expect(action(page, 'rename')).toBeFocused();
  // A new folder is still asked as one.
  await windowOf(page, '공부 노트').locator('.new-folder').click();
  await expect(page.locator('#folder-name-label')).toHaveText('새 폴더 이름');
  await expect(page.locator('#folder-name-create')).toHaveText('만들기');
  await expect(page.locator('#folder-name-input')).toHaveValue('새 폴더');
  await page.keyboard.press('Escape');
  await expect(nameDialog).toBeHidden();
  await expect(page.locator('#dock-title')).toHaveText('공부 노트');

  // 썸네일 바꾸기 (064; 057's 색 바꾸기): edited in the dock, the window's folder takes the color.
  await action(page, 'thumb').click();
  await expect(page.locator('#dock-editor .card-thumb-editor')).toBeVisible();
  await expect(page.locator('#dock-title')).toHaveText('공부 노트');
  await page.locator('#dock-editor .card-thumb-part', { hasText: '글자·색' }).click();
  await page.locator('#dock-editor .card-thumb-swatch').nth(1).click();
  await page.locator('#dock-editor .card-thumb-look-apply').click();
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(windowOf(page, '공부 노트')).toHaveAttribute('data-color', /.+/);
  await expect(page.locator('#dock-preview .folder-thumb')).toHaveAttribute('data-color', /.+/);

  // 폴더로 옮기기: into 음악, so the dock shows it below 음악.
  await action(page, 'move').click();
  await page.locator('#move-list .move-option', { has: page.locator('.move-option-name', { hasText: /^음악$/ }) }).click();
  await expect(page.locator('#dock-path')).toHaveText('음악');
  await expect(page.locator('#dock-title')).toHaveText('공부 노트');

  // 지우기 asks, then the window closes with its folder; the one in front is shown, and focus (on the
  // dock's button) stays in the dock.
  await action(page, 'delete').click();
  await expect(page.locator('#confirm')).toBeVisible();
  await page.locator('#confirm .confirm-delete').click();
  await expect(windows(page)).toHaveCount(1);
  await expect(page.locator('#dock-title')).toHaveText('음악');
  await expect(action(page, 'rename')).toBeFocused();
  expect(await serviceWorker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), music)).toEqual(['M1', '재즈']);

  // 창 닫기.
  await action(page, 'close').click();
  await expect(windows(page)).toHaveCount(0);
  await expect(page.locator('#dock-library')).toBeVisible();
});

test('other bookmarks offer only its thumbnail and close; focus into a window shows it, Escape in the dock goes back to it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, study } = await seed(serviceWorker);
  // Other bookmarks shows when it holds something.
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '2', title: 'O1', url: 'https://o1.example/' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), '2').locator('.folder-open').dblclick();
  await expect(page.locator('#dock-title')).toHaveText('기타 북마크');
  await expect(actionNames(page)).toHaveText(['썸네일 바꾸기', '창 닫기']);

  // A gallery tile chosen by focus; then focus comes into the window, not onto a tile.
  const a = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  await a.locator('.card-link').focus();
  await expect(page.locator('#dock-title')).toHaveText('A');
  await page.locator('#folder-window .folder-maximize').focus();
  await expect(page.locator('#dock-title')).toHaveText('기타 북마크');
  // Also right after a press on the gallery tile (focus a press gives is left to the press, not this).
  for (let round = 0; round < 5; round += 1) {
    await a.locator('.card-link').click();
    await page.locator('#folder-window .folder-maximize').focus();
    await expect(page.locator('#dock-title')).toHaveText('기타 북마크');
  }
  // Escape in the dock goes back to the window (its close button), and the dock stays on it.
  await action(page, 'thumb').focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('#folder-window .folder-close:not(.folder-maximize)')).toBeFocused();
  await expect(page.locator('#dock-title')).toHaveText('기타 북마크');
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(0);

  // 창 닫기 from the keyboard: focus goes into the window then in front, whose first tile is chosen.
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  await action(page, 'close').focus();
  await page.keyboard.press('Enter');
  await expect(windows(page)).toHaveCount(1);
  await expect(windowOf(page, '음악').locator('.card .card-link', { hasText: 'M1' })).toBeFocused();
  await expect(page.locator('#dock-title')).toHaveText('M1');
});

test('any button chooses a window; 썸네일 바꾸기 from the keyboard keeps focus on it; a name only trimmed is not changed', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, study } = await seed(serviceWorker);
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: ' 공부 ' }), study);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  // A gallery tile chosen; the right button on the window behind, the middle one on the other.
  const a = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  await a.locator('.card-link').click();
  await expect(page.locator('#dock-title')).toHaveText('A');
  await windowOf(page, '음악').locator('.folder-window-header').click({ button: 'right', position: { x: 120, y: 15 } });
  await expect(page.locator('#dock-title')).toHaveText('음악');
  const second = (await windowOf(page, '공부').boundingBox())!;
  await page.mouse.click(second.x + 100, second.y + second.height - 20, { button: 'middle' });
  await expect(page.locator('#dock-title')).toHaveText('공부');

  /** In the dock's thumbnail editor (064), from the keyboard: 글자·색 (before 모양, 067), the color after 기본, 적용. */
  const firstColor = async () => {
    await expect(page.locator('#dock-editor .card-thumb-editor')).toBeVisible();
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Tab');
    await expect(page.locator('#dock-editor .card-thumb-look-apply')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#dock-editor')).toBeHidden();
  };
  // 썸네일 바꾸기 from the keyboard, for the window: back on the button once the editor closes (by 적용,
  // or by Escape after trying a color), and still there once the color is kept.
  await action(page, 'thumb').focus();
  await page.keyboard.press('Enter');
  await firstColor();
  await expect(action(page, 'thumb')).toBeFocused();
  await expect(windowOf(page, '공부')).toHaveAttribute('data-color', /.+/);
  await page.waitForTimeout(500);
  await expect(action(page, 'thumb')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#dock-editor .card-thumb-editor')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(action(page, 'thumb')).toBeFocused();
  // And for a folder tile chosen in the gallery.
  await folderTile(page.locator('#cards'), music).locator('.folder-open').focus();
  await expect(page.locator('#dock-kind')).toHaveText('폴더');
  await action(page, 'thumb').focus();
  await page.keyboard.press('Enter');
  await firstColor();
  await expect(action(page, 'thumb')).toBeFocused();
  await expect(folderTile(page.locator('#cards'), music)).toHaveAttribute('data-color', /.+/);
  await page.waitForTimeout(500);
  await expect(action(page, 'thumb')).toBeFocused();

  // Its name has spaces around it (set before the page opened); left as it is, it is not written
  // (only trimmed, as a tile's own field).
  await windowOf(page, '공부').locator('.folder-window-header').click({ position: { x: 200, y: 15 } });
  await expect(page.locator('#dock-title')).toHaveText('공부');
  await action(page, 'rename').click();
  await expect(page.locator('#folder-name-input')).toHaveValue(' 공부 ');
  await page.keyboard.press('Enter');
  await expect(page.locator('#folder-name-dialog')).toBeHidden();
  await page.waitForTimeout(500);
  expect(await serviceWorker.evaluate(async (id) => (await chrome.bookmarks.get(id))[0]!.title, study)).toBe(' 공부 ');
});

test('an open folder in the dock speaks English too', async ({ context, extensionId, serviceWorker }) => {
  const { study } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('gallery.language', 'en'));
  await openGallery(page, extensionId);
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  await expect(page.locator('#dock-kind')).toHaveText('Open folder');
  await expect(page.locator('#dock-sub')).toHaveText('1 bookmark');
  await expect(actionNames(page)).toHaveText(['Rename', 'Change thumbnail', 'Move to folder', 'Delete', 'Close window']);
  await action(page, 'rename').click();
  await expect(page.locator('#folder-name-label')).toHaveText('Folder name');
  await expect(page.locator('#folder-name-create')).toHaveText('Rename');
  await page.keyboard.press('Escape');
});
