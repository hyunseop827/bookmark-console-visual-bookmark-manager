// Several folder windows at once (056): opening, bringing to the front, dragging between windows, the
// gallery made the active one by a press on it, and closing.
import type { Locator, Page, Worker } from '@playwright/test';
import { expect, placeFolderWindow, test } from './fixtures';

/** Bookmark bar: A, 음악/[M1, 재즈/[J1]], 공부/[S1]. */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const a = await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    const m1 = await chrome.bookmarks.create({ parentId: music.id, title: 'M1', url: 'https://m1.example/' });
    const jazz = await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    await chrome.bookmarks.create({ parentId: jazz.id, title: 'J1', url: 'https://j1.example/' });
    const study = await chrome.bookmarks.create({ parentId: '1', title: '공부' });
    await chrome.bookmarks.create({ parentId: study.id, title: 'S1', url: 'https://s1.example/' });
    return { a: a.id, music: music.id, m1: m1.id, jazz: jazz.id, study: study.id };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const windows = (page: Page) => page.locator('dialog.folder-window[open]');
const windowOf = (page: Page, name: string) => windows(page).filter({ has: page.locator('.folder-path-current', { hasText: new RegExp(`^${name}$`) }) });
const zOf = (window: Locator) => window.evaluate((element) => Number(getComputedStyle(element).zIndex));
const childTitles = (worker: Worker, id: string) => worker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), id);
const folderTile = (scope: Page | Locator, id: string) => scope.locator(`.folder-card[data-folder-id="${id}"]`).first();

test('folders open in windows of their own, side by side, the last one in front and active', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await expect(windows(page)).toHaveCount(1);
  // The page's own window first (its ids kept).
  await expect(page.locator('#folder-window')).toBeVisible();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  await expect(windows(page)).toHaveCount(2);
  const first = windowOf(page, '음악');
  const second = windowOf(page, '공부');
  await expect(second).toHaveAttribute('id', 'folder-window-2');
  // A step down and right of the one in front, the same size.
  const a = (await first.boundingBox())!;
  const b = (await second.boundingBox())!;
  expect([Math.round(b.x - a.x), Math.round(b.y - a.y), Math.round(b.width), Math.round(b.height)]).toEqual([32, 32, Math.round(a.width), Math.round(a.height)]);
  // The last one opened is in front and active; the other is not.
  expect(await zOf(second)).toBeGreaterThan(await zOf(first));
  await expect(second).toHaveClass(/folder-window--active/);
  await expect(first).not.toHaveClass(/folder-window--active/);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'window');
  // Each has its own list and title.
  await expect(second.locator('.folder-window-cards .card-title')).toHaveText(['S1']);
  await expect(second).toHaveAttribute('aria-labelledby', 'folder-window-title-2');
  await expect(page.locator('#folder-window-title-2')).toHaveText('공부');

  // Opening an open folder again brings its window to the front instead of another one.
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await expect(windows(page)).toHaveCount(2);
  expect(await zOf(first)).toBeGreaterThan(await zOf(second));
  await expect(first).toHaveClass(/folder-window--active/);
  // A press on a window brings it to the front.
  // (its lower part, which the first one does not cover)
  const secondBox = (await second.boundingBox())!;
  await page.mouse.click(secondBox.x + 100, secondBox.y + secondBox.height - 20);
  expect(await zOf(second)).toBeGreaterThan(await zOf(first));
  await expect(second).toHaveClass(/folder-window--active/);
});

test('a tile is dragged from one folder window into another', async ({ context, extensionId, serviceWorker }) => {
  const { music, study, m1 } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 20, y: 460, width: 480, height: 400 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  // Side by side: the second one moved by its title bar to the right of the first.
  const second = windowOf(page, '공부');
  const bar = (await second.locator('.folder-window-header').boundingBox())!;
  // (by its path's empty room, not its buttons)
  await page.mouse.move(bar.x + 120, bar.y + bar.height / 2);
  await page.mouse.down();
  await page.mouse.move(bar.x + 120 + 460, bar.y + bar.height / 2 - 32, { steps: 8 });
  await page.mouse.up();
  const first = windowOf(page, '음악');
  await first.locator(`.card[data-id="${m1}"]`).dragTo(second.locator('.folder-window-cards'));
  await expect.poll(() => childTitles(serviceWorker, study)).toEqual(['S1', 'M1']);
  await expect(second.locator('.folder-window-cards .card-title')).toHaveText(['S1', 'M1']);
  await expect(first.locator('.folder-window-cards .card-title')).toHaveText(['재즈']);
});

test('a press on the gallery makes it the active one: the windows stay, dimmed, and Escape closes none', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 380, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  const first = windowOf(page, '음악');
  const second = windowOf(page, '공부');

  // The gallery's heading, as the desktop: no window is active, all stay open, dimmed.
  await page.locator('#section-name').click();
  await expect(page.locator('body')).toHaveAttribute('data-front', 'gallery');
  await expect(first).not.toHaveClass(/folder-window--active/);
  await expect(second).not.toHaveClass(/folder-window--active/);
  await page.mouse.move(10, 10);
  await expect.poll(() => second.evaluate((element) => getComputedStyle(element).filter)).toContain('brightness');
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(2);

  // A press on a window makes it the active one again, in front: Escape closes it, and only it.
  await first.locator('.folder-window-header').click({ position: { x: 120, y: 20 } });
  await expect(first).toHaveClass(/folder-window--active/);
  await expect.poll(() => first.evaluate((element) => getComputedStyle(element).filter)).toBe('none');
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(1);
  await expect(second).toBeVisible();
  // A copy is removed once closed; the page's own window is kept, closed.
  await second.locator('.folder-close:not(.folder-maximize)').click();
  await expect(windows(page)).toHaveCount(0);
  await expect(page.locator('#folder-window-2')).toHaveCount(0);
  await expect(page.locator('#folder-window')).toHaveCount(1);
  await expect(page.locator('body')).not.toHaveAttribute('data-front', /./);
});

test('in a window a folder opens in that window; with Ctrl or from the dock, in a new one', async ({ context, extensionId, serviceWorker }) => {
  const { music, jazz } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 600, height: 420 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  const window = page.locator('#folder-window');
  // A plain open goes into it.
  await folderTile(window, jazz).locator('.folder-open').dblclick();
  await expect(windows(page)).toHaveCount(1);
  await expect(window.locator('.folder-path-current')).toHaveText('재즈');
  // Back by its path, then 재즈 with Ctrl: a new window.
  await window.locator('.folder-path-step', { hasText: '음악' }).click();
  await expect(window.locator('.folder-path-current')).toHaveText('음악');
  await folderTile(window, jazz).locator('.folder-open').click({ modifiers: ['ControlOrMeta'] });
  await expect(windows(page)).toHaveCount(2);
  await expect(windowOf(page, '재즈')).toHaveClass(/folder-window--active/);
  await windowOf(page, '재즈').locator('.folder-close:not(.folder-maximize)').click();
  // The dock offers 새 창으로 열기 for a folder in a window (not for one in the gallery). (The window
  // now in front is the one chosen, 060, so a press on 재즈 chooses it.)
  await folderTile(window, jazz).locator('.folder-open').click();
  await expect(page.locator('#dock .dock-action > span')).toHaveText(['열기', '새 창으로 열기', '이름 바꾸기', '썸네일 바꾸기', '폴더로 옮기기', '지우기']);
  await page.locator('#dock .dock-action', { hasText: '새 창으로 열기' }).click();
  await expect(windows(page)).toHaveCount(2);
  await expect(windowOf(page, '재즈')).toBeVisible();
  await folderTile(page.locator('#cards'), music).locator('.folder-open').focus();
  await expect(page.locator('#dock .dock-action > span')).toHaveText(['열기', '이름 바꾸기', '썸네일 바꾸기', '폴더로 옮기기', '지우기']);
});

test('N makes the new folder in the active window, or at the top level when the gallery is active', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  await windowOf(page, '음악').locator('.folder-window-header').click({ position: { x: 120, y: 20 } });
  await page.keyboard.press('n');
  await page.keyboard.type('새것');
  await page.keyboard.press('Enter');
  await expect.poll(() => childTitles(serviceWorker, music)).toContain('새것');
  await page.locator('#section-name').click();
  await page.keyboard.press('n');
  await page.keyboard.type('맨위것');
  await page.keyboard.press('Enter');
  await expect.poll(() => childTitles(serviceWorker, '1')).toContain('맨위것');
});

test('closing the active window makes the one in front active; from the keyboard, focus goes into it', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  const first = windowOf(page, '음악');
  const second = windowOf(page, '공부');
  // Escape on the active one (focus in it): the other is active, focus on its first tile.
  await second.locator('.card .card-link').first().focus();
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(1);
  await expect(first).toHaveClass(/folder-window--active/);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'window');
  await expect(first.locator('.folder-card .folder-open, .card .card-link').first()).toBeFocused();
  // Escape again closes it; with no window left, focus goes back to the gallery's folder tile.
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(0);
  await expect(folderTile(page.locator('#cards'), music).locator('.folder-open')).toBeFocused();

  // With the mouse too: the one in front becomes active, and Escape closes it.
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  await windowOf(page, '공부').locator('.folder-close:not(.folder-maximize)').click();
  await expect(windowOf(page, '음악')).toHaveClass(/folder-window--active/);
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(0);
});

test('a folder opened by a double press stays active; a press on the margin makes the gallery active', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 380, y: 460, width: 520, height: 360 });
  // Chosen first, so the first press of the double press opens it.
  const opener = folderTile(page.locator('#cards'), music).locator('.folder-open');
  await opener.focus();
  await opener.dblclick();
  await expect(windows(page)).toHaveCount(1);
  await expect(page.locator('#folder-window')).toHaveClass(/folder-window--active/);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'window');
  // The empty margin left of the tiles, and the gap before the dock, are the gallery's background.
  await page.mouse.click(20, 300);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'gallery');
  await page.locator('#folder-window .folder-window-header').click({ position: { x: 120, y: 20 } });
  await expect(page.locator('body')).toHaveAttribute('data-front', 'window');
  const dock = (await page.locator('#dock').boundingBox())!;
  await page.mouse.click(dock.x - 10, 300);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'gallery');
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(1);
});

test('Ctrl or the middle button opens a new window even when the folder is open in another', async ({ context, extensionId, serviceWorker }) => {
  const { music, jazz } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 600, height: 420 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  const window = page.locator('#folder-window');
  await folderTile(window, jazz).locator('.folder-open').click({ modifiers: ['ControlOrMeta'] });
  await expect(windows(page)).toHaveCount(2);
  await window.locator('.folder-window-header').click({ position: { x: 120, y: 20 } });
  await folderTile(window, jazz).locator('.folder-open').click({ modifiers: ['ControlOrMeta'] });
  await expect(windows(page)).toHaveCount(3);
  await window.locator('.folder-window-header').click({ position: { x: 120, y: 20 } });
  await folderTile(window, jazz).locator('.folder-open').click({ button: 'middle' });
  await expect(windows(page)).toHaveCount(4);
  await expect(windowOf(page, '재즈')).toHaveCount(3);
});

test('a window placed a step on keeps the place this PC kept, made large and back', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const kept = { x: 40, y: 400, width: 520, height: 360 };
  await placeFolderWindow(page, kept);
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  const second = windowOf(page, '공부');
  await second.locator('.folder-maximize').click();
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('gallery.folderWindow')))!)).toEqual({ ...kept, maximized: true });
  await second.locator('.folder-maximize').click();
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('gallery.folderWindow')))!)).toEqual({ ...kept, maximized: false });
});

test('a window opened from another closes cleanly: the one left is active and closes by Escape', async ({ context, extensionId, serviceWorker }) => {
  const { music, jazz, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 600, height: 420 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  const window = page.locator('#folder-window');
  await folderTile(window, jazz).locator('.folder-open').click({ modifiers: ['ControlOrMeta'] });
  await windowOf(page, '재즈').locator('.folder-close:not(.folder-maximize)').click();
  await expect(windows(page)).toHaveCount(1);
  await expect(window).toHaveClass(/folder-window--active/);
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(0);

  // Three: 음악, 재즈 from it, 공부 from the gallery. Closing 재즈 makes 공부 (in front of those left) active.
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(window, jazz).locator('.folder-open').click({ modifiers: ['ControlOrMeta'] });
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  const jazzWindow = windowOf(page, '재즈');
  const box = (await jazzWindow.boundingBox())!;
  await page.mouse.click(box.x + box.width - 30, box.y + box.height - 30);
  await jazzWindow.locator('.folder-close:not(.folder-maximize)').click();
  await expect(windowOf(page, '공부')).toHaveClass(/folder-window--active/);
  expect(await zOf(windowOf(page, '공부'))).toBeGreaterThan(await zOf(window));
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(0);
});

test('the dock’s buttons keep the window active; a path step opens apart by the middle button', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, jazz } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 600, height: 420 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  const window = page.locator('#folder-window');
  // A bookmark of the gallery chosen (by focus), then the window pressed: it is the active one, and
  // (060) the dock shows its folder.
  await page.locator('#cards .card .card-link').first().focus();
  await window.locator('.folder-window-header').click({ position: { x: 120, y: 20 } });
  await expect(window).toHaveClass(/folder-window--active/);
  await expect(page.locator('#dock-title')).toHaveText('음악');
  // 지우기 in the dock asks: the window stays active.
  await page.locator('#dock .dock-action', { hasText: /^지우기/ }).click();
  await expect(page.locator('#confirm')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(window).toHaveClass(/folder-window--active/);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'window');
  // 이름 바꾸기 pressed as a person does (held a moment) asks for the name: the window stays active.
  await page.locator('#dock .dock-action', { hasText: /^이름 바꾸기/ }).click({ delay: 150 });
  await expect(page.locator('#folder-name-input')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(window).toHaveClass(/folder-window--active/);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'window');
  // A gallery tile's button pressed by the dock keeps it too (the tile chosen by focus that came from
  // nowhere, which leaves the window active).
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.locator('#cards .card .card-link').first().focus();
  await expect(page.locator('#dock-kind')).toHaveText('북마크');
  await expect(window).toHaveClass(/folder-window--active/);
  await page.locator('#dock .dock-action', { hasText: /^이름 바꾸기/ }).click({ delay: 150 });
  await expect(page.locator('#cards .card-rename-input')).toBeFocused();
  await expect(window).toHaveClass(/folder-window--active/);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'window');
  await page.keyboard.press('Escape');
  await window.locator('.folder-window-header').click({ position: { x: 120, y: 20 } });
  // A path step by the middle button: a new window.
  await folderTile(window, jazz).locator('.folder-open').dblclick();
  await window.locator('.folder-path-step', { hasText: '음악' }).click({ button: 'middle' });
  await expect(windows(page)).toHaveCount(2);
  await expect(windowOf(page, '음악')).toBeVisible();
});

test('the first window opens where a window was moved to last, even in the same page', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 560, width: 420, height: 300 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  // 공부 (a step on) moved by its title bar.
  const second = windowOf(page, '공부');
  const bar = (await second.locator('.folder-window-header').boundingBox())!;
  await page.mouse.move(bar.x + 120, bar.y + bar.height / 2);
  await page.mouse.down();
  await page.mouse.move(bar.x + 120 + 400, bar.y + bar.height / 2 + 20, { steps: 6 });
  await page.mouse.up();
  const moved = (await second.boundingBox())!;
  await second.locator('.folder-close:not(.folder-maximize)').click();
  await page.locator('#folder-window .folder-close:not(.folder-maximize)').click();
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  const again = (await page.locator('#folder-window').boundingBox())!;
  expect([Math.round(again.x), Math.round(again.y)]).toEqual([Math.round(moved.x), Math.round(moved.y)]);
});

test('Shift+Tab from the dock into the gallery makes the gallery active (the person moved focus there)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  await folderTile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  // Only the copy (after the dock in the page) left open, and a gallery bookmark chosen.
  await page.locator('#folder-window .folder-close:not(.folder-maximize)').click();
  await page.locator('#cards .card .card-link').first().focus();
  const second = windowOf(page, '공부');
  await second.locator('.folder-window-header').click({ position: { x: 120, y: 20 } });
  await expect(second).toHaveClass(/folder-window--active/);
  await page.locator('#dock .dock-action').first().focus();
  await expect(page.locator('body')).toHaveAttribute('data-front', 'window');
  // A moment after the press, as a person's next key would be (focus moved by a press is the press's).
  await page.waitForTimeout(100);
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#cards :focus')).toHaveCount(1);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'gallery');
  await page.keyboard.press('Escape');
  await expect(windows(page)).toHaveCount(1);
});

test('closing the shortcuts window opened from the settings keeps the window active', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page.locator('#cards'), music).locator('.folder-open').dblclick();
  const window = page.locator('#folder-window');
  await window.locator('.card .card-link').first().focus();
  await expect(window).toHaveClass(/folder-window--active/);
  await page.keyboard.press('t');
  await expect(page.locator('#palette')).toBeVisible();
  await page.locator('#shortcuts-button').click();
  await expect(page.locator('#shortcuts-dialog')).toBeVisible();
  await page.locator('#shortcuts-close').click();
  await expect(page.locator('#shortcuts-dialog')).toBeHidden();
  await page.waitForTimeout(100);
  await expect(window).toHaveClass(/folder-window--active/);
  await expect(page.locator('body')).toHaveAttribute('data-front', 'window');
});

