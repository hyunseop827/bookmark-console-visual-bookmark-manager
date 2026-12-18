import type { Locator, Page, Worker } from '@playwright/test';
import { expect, placeFolderWindow, test } from './fixtures';

/**
 * Bookmark bar: A, B, C, 음악/[M1, 재즈/[J1]], 공부 (empty). Other bookmarks: O1. Each is created a
 * moment after the one before, so they are added in this order.
 */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const later = () => new Promise((resolve) => setTimeout(resolve, 15));
    const create = async (details: chrome.bookmarks.CreateDetails) => {
      await later();
      return chrome.bookmarks.create(details);
    };
    const a = await create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    const b = await create({ parentId: '1', title: 'B', url: 'https://b.example/' });
    const c = await create({ parentId: '1', title: 'C', url: 'https://c.example/' });
    const music = await create({ parentId: '1', title: '음악' });
    const m1 = await create({ parentId: music.id, title: 'M1', url: 'https://m1.example/' });
    const jazz = await create({ parentId: music.id, title: '재즈' });
    const j1 = await create({ parentId: jazz.id, title: 'J1', url: 'https://j1.example/' });
    const study = await create({ parentId: '1', title: '공부' });
    const o1 = await create({ parentId: '2', title: 'O1', url: 'https://o1.example/' });
    const [other] = await chrome.bookmarks.get('2');
    return { a: a.id, b: b.id, c: c.id, music: music.id, m1: m1.id, jazz: jazz.id, j1: j1.id, study: study.id, o1: o1.id, otherTitle: other!.title };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

async function childTitles(worker: Worker, parentId: string) {
  return worker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), parentId);
}

function titlesIn(page: Page, root: string) {
  return page.locator(`${root} .card-title`).allTextContents();
}

function tile(scope: Page | Locator, id: string) {
  return scope.locator(`[data-id="${id}"], [data-folder-id="${id}"]`).first();
}

/** Drags `source` onto `target` at `fraction` of its width (0 left edge, 1 right edge), at mid height. */
async function drag(source: Locator, target: Locator, fraction: number) {
  const box = (await target.boundingBox())!;
  await source.dragTo(target, { targetPosition: { x: box.width * fraction, y: box.height / 2 } });
}

test('dragging a tile onto the left or right of another reorders it in Chrome', async ({ context, extensionId, serviceWorker }) => {
  const { a, b, c, music, study, otherTitle } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  await drag(tile(page, a), tile(page, c), 0.8);
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['B', 'C', 'A', '음악', '공부']);
  await expect.poll(() => titlesIn(page, '#cards')).toEqual(['B', 'C', 'A', '음악', '공부', otherTitle]);

  // A folder by its outer quarter: before B.
  await drag(tile(page, study), tile(page, b), 0.2);
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['공부', 'B', 'C', 'A', '음악']);
  await expect.poll(() => titlesIn(page, '#cards')).toEqual(['공부', 'B', 'C', 'A', '음악', otherTitle]);

  // A bookmark onto the outer quarter of a folder goes beside it, not into it.
  await drag(tile(page, b), tile(page, music), 0.9);
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['공부', 'C', 'A', '음악', 'B']);
  await expect.poll(() => titlesIn(page, '#cards')).toEqual(['공부', 'C', 'A', '음악', 'B', otherTitle]);

  // Before the tile right after it, and onto itself: nothing changes.
  await drag(tile(page, c), tile(page, a), 0.2);
  await drag(tile(page, c), tile(page, c), 0.5);
  await page.waitForTimeout(500);
  expect(await childTitles(serviceWorker, '1')).toEqual(['공부', 'C', 'A', '음악', 'B']);
});

test('dragging onto the middle of a folder moves it inside; a folder path step takes drops too', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, c, music, m1, jazz, j1, study, otherTitle } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  await drag(tile(page, c), tile(page, music), 0.5);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', '재즈', 'C']);
  await expect.poll(() => titlesIn(page, '#cards')).toEqual(['A', 'B', '음악', '공부', otherTitle]);
  await drag(tile(page, study), tile(page, music), 0.5);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', '재즈', 'C', '공부']);
  await expect.poll(() => titlesIn(page, '#cards')).toEqual(['A', 'B', '음악', otherTitle]);
  // Into another top-level folder (Other bookmarks), anywhere on its tile: it is not in the bar,
  // so nothing goes beside it.
  await drag(tile(page, a), tile(page, '2'), 0.1);
  await expect.poll(() => childTitles(serviceWorker, '2')).toEqual(['O1', 'A']);

  // In the folder window: reorder, into a subfolder, and up to a folder on the path.
  await tile(page, music).locator('.folder-open').dblclick();
  const dialog = page.locator('#folder-window');
  await drag(tile(dialog, c), tile(dialog, m1), 0.2);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['C', 'M1', '재즈', '공부']);
  // Each drag waits for the redraw of the one before, so it aims at the tiles where they now are.
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['C', 'M1', '재즈', '공부']);
  await drag(tile(dialog, c), tile(dialog, jazz), 0.5);
  await expect.poll(() => childTitles(serviceWorker, jazz)).toEqual(['J1', 'C']);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['M1', '재즈', '공부']);
  await tile(dialog, jazz).locator('.folder-open').dblclick();
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('재즈');
  await tile(dialog, j1).dragTo(page.locator('#folder-path .folder-path-step', { hasText: '음악' }));
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', '재즈', '공부', 'J1']);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['C']);
  await expect(dialog).toBeVisible();
});

test('top-level folders and a card being edited cannot be dragged; results can', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, b, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  /** Whether a drag starting on the tile is refused. */
  const dragRefused = (id: string) =>
    page.evaluate((tileId) => {
      const element = document.querySelector(`[data-id="${tileId}"], [data-folder-id="${tileId}"]`)!;
      const event = new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() });
      element.dispatchEvent(event);
      element.dispatchEvent(new DragEvent('dragend', { bubbles: true }));
      return event.defaultPrevented;
    }, id);

  await expect(tile(page, '2')).toHaveAttribute('draggable', 'false');
  expect(await dragRefused('2')).toBe(true);
  await expect(tile(page, a)).toHaveAttribute('draggable', 'true');
  await expect(tile(page, music)).toHaveAttribute('draggable', 'true');
  expect(await dragRefused(a)).toBe(false);
  expect(await dragRefused(music)).toBe(false);

  // The card being renamed does not move.
  await tile(page, b).hover();
  await tile(page, b).locator('.card-edit').click();
  expect(await dragRefused(b)).toBe(true);
  await drag(tile(page, b), tile(page, music), 0.5);
  await page.locator('.card-rename-input').press('Escape');
  await page.waitForTimeout(500);
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);

  // Results (here every bookmark that matches) are dragged too since 059, into a folder only
  // (show-switch.spec).
  await page.locator('#search').fill('a.example');
  expect(await dragRefused(a)).toBe(false);
  await page.locator('#search').fill('');
  expect(await dragRefused(a)).toBe(false);
});

test('sorting by name or recent changes the view only, and is remembered', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, otherTitle } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const sort = page.locator('#sort');

  await expect(sort).toHaveValue('bookmark');
  await expect(sort).toHaveAttribute('aria-label', '정렬');
  // 섞기 went in 051.
  await expect(sort.locator('option')).toHaveText(['북마크 순서', '이름', '최근 추가']);
  expect(await titlesIn(page, '#cards')).toEqual(['A', 'B', 'C', '음악', '공부', otherTitle]);

  // Folders first, by name; the other top-level folders stay last.
  await sort.selectOption('name');
  expect(await titlesIn(page, '#cards')).toEqual(['공부', '음악', 'A', 'B', 'C', otherTitle]);
  await sort.selectOption('recent');
  expect(await titlesIn(page, '#cards')).toEqual(['공부', '음악', 'C', 'B', 'A', otherTitle]);
  // The folder window is sorted too.
  await tile(page, music).locator('.folder-open').dblclick();
  expect(await titlesIn(page, '#folder-cards')).toEqual(['재즈', 'M1']);
  await page.keyboard.press('Escape');

  // Chrome's order is untouched, and the choice is kept for the next visit.
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(sort).toHaveValue('recent');
  expect(await titlesIn(page, '#cards')).toEqual(['공부', '음악', 'C', 'B', 'A', otherTitle]);

  // A redraw keeps the order (a new bookmark is the newest).
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'D', url: 'https://d.example/' }));
  await expect.poll(() => titlesIn(page, '#cards')).toEqual(['공부', '음악', 'D', 'C', 'B', 'A', otherTitle]);
  // A 섞기 kept from before shows Chrome's order.
  await page.evaluate(() => localStorage.setItem('gallery.sort', 'shuffle'));
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(sort).toHaveValue('bookmark');

  // The search view (every bookmark, no folders) is sorted as well.
  await sort.selectOption('name');
  await page.locator('#search').fill('zzz');
  expect(await titlesIn(page, '#cards')).toEqual(['A', 'B', 'C', 'D', 'J1', 'M1', 'O1']);
  await sort.selectOption('recent');
  expect(await titlesIn(page, '#cards')).toEqual(['D', 'O1', 'J1', 'M1', 'C', 'B', 'A']);
});

test('while sorted, tiles cannot be reordered, but can still go into a folder', async ({ context, extensionId, serviceWorker }) => {
  const { a, b, m1, music } = await seed(serviceWorker);
  const page = await context.newPage();
  // The folder window below the gallery's tiles, so both are in reach.
  await page.setViewportSize({ width: 1400, height: 1200 });
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 800, width: 900, height: 380 });
  await page.locator('#sort').selectOption('name');

  // Beside a tile of its own folder: not moved, and said why.
  await drag(tile(page, a), tile(page, b), 0.8);
  await expect(page.locator('#status')).toHaveText('순서는 ‘북마크 순서’ 정렬에서만 바꿀 수 있습니다.');
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  // Anywhere on a folder, even its edge, moves it inside.
  await drag(tile(page, a), tile(page, music), 0.1);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', '재즈', 'A']);
  // Beside a tile of another folder (panel to gallery): to the end of that folder.
  await tile(page, music).locator('.folder-open').dblclick();
  // The panel lists A once the move above has been redrawn (M1 shifts then); drag after that.
  await expect(tile(page.locator('#folder-cards'), a)).toBeVisible();
  await drag(tile(page.locator('#folder-cards'), m1), tile(page.locator('#cards'), b), 0.2);
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['B', 'C', '음악', '공부', 'M1']);
  expect(await childTitles(serviceWorker, music)).toEqual(['재즈', 'A']);
});

/** Presses on `source`, moves to (`x`, `y`) in steps, runs `during`, then lets go there. */
async function dragToPoint(page: Page, source: Locator, x: number, y: number, during: () => Promise<void> = async () => {}) {
  const box = (await source.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 8 });
  await during();
  await page.mouse.up();
}

test('the folder opens in a window of its own over the gallery, moved by its title bar, resized, made large, and kept', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  await openGallery(page, extensionId);
  const listBefore = (await page.locator('#cards').boundingBox())!;
  // The windows stay below the top bar (061).
  const barBottom = await page.locator('.gallery-header').evaluate((header) => Math.ceil(header.getBoundingClientRect().bottom));
  await tile(page, music).locator('.folder-open').dblclick();

  const panel = page.locator('#folder-window');
  await expect(panel).toBeVisible();
  expect(await panel.evaluate((dialog) => dialog.matches(':modal'))).toBe(false);
  const settled = () => panel.evaluate((dialog) => Promise.all(dialog.getAnimations().map((animation) => animation.finished)));
  await settled();
  const box = async () => {
    const rect = (await panel.boundingBox())!;
    return { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) };
  };
  // First opened: 800 × 600 at most, in the middle of the room left of the dock, which stays where it
  // is, a little above the middle of the room below the top bar (061).
  const dock = page.locator('#dock');
  await expect(dock).toBeVisible();
  const dockBox = (await dock.boundingBox())!;
  expect(Math.round(dockBox.x + dockBox.width)).toBe(1280 - 48);
  const first = await box();
  expect(first.width).toBe(Math.min(800, Math.round(dockBox.x) - 48));
  expect(first.height).toBe(Math.min(600, 800 - barBottom - 120));
  expect(Math.abs(first.x + first.width / 2 - dockBox.x / 2)).toBeLessThanOrEqual(1);
  expect(first.y).toBe(Math.round(barBottom + Math.max(16, (800 - barBottom - first.height) / 2 - 20)));
  // The gallery under it is not laid out again.
  expect((await page.locator('#cards').boundingBox())!.width).toBe(listBefore.width);

  // Made large and back without being moved or resized: where it first opened, nothing kept (it
  // follows the room); a press on its title bar that does not move it keeps nothing either.
  await page.locator('#folder-maximize').click();
  await page.locator('#folder-maximize').click();
  await page.locator('#folder-window-bar').click({ position: { x: 300, y: 20 } });
  expect(await box()).toEqual(first);
  expect(await page.evaluate(() => localStorage.getItem('gallery.folderWindow'))).toBeNull();

  // Moved by its title bar (not by its path or buttons), and kept on the screen.
  const bar = page.locator('#folder-window-bar');
  const barBox = (await bar.boundingBox())!;
  const grab = { x: barBox.x + barBox.width / 2, y: barBox.y + barBox.height / 2 };
  await page.mouse.move(grab.x, grab.y);
  await page.mouse.down();
  await page.mouse.move(grab.x - 30, grab.y + 40, { steps: 5 });
  await page.mouse.up();
  expect(await box()).toEqual({ ...first, x: first.x - 30, y: first.y + 40 });
  // Pressed on one of its buttons, it is not moved.
  const current = (await page.locator('#folder-new').boundingBox())!;
  await page.mouse.move(current.x + 4, current.y + 4);
  await page.mouse.down();
  await page.mouse.move(current.x + 200, current.y + 200, { steps: 5 });
  await page.mouse.up();
  expect(await box()).toEqual({ ...first, x: first.x - 30, y: first.y + 40 });
  await page.mouse.move(grab.x - 30, grab.y + 40);
  await page.mouse.down();
  await page.mouse.move(grab.x - 2000, grab.y + 2000, { steps: 5 });
  await page.mouse.up();
  expect(await box()).toEqual({ ...first, x: 8, y: 800 - 8 - first.height });

  // Resized from its lower right corner, no smaller than 360 × 280.
  let now = await box();
  await page.mouse.move(now.x + now.width - 3, now.y + now.height - 3);
  await page.mouse.down();
  await page.mouse.move(now.x + now.width - 303, now.y + now.height - 103, { steps: 5 });
  await page.mouse.up();
  await expect.poll(box).toEqual({ ...now, width: now.width - 300, height: now.height - 100 });
  now = await box();
  await page.mouse.move(now.x + now.width - 3, now.y + now.height - 3);
  await page.mouse.down();
  await page.mouse.move(now.x, now.y, { steps: 5 });
  await page.mouse.up();
  await expect.poll(box).toEqual({ ...now, width: 360, height: 280 });

  // Made large by its button: the room left of the dock, from 16px below the top bar (061) down to
  // 16px above the bottom (the key guide is in the dock, 055); and back.
  const small = await box();
  const maximize = page.locator('#folder-maximize');
  await maximize.click();
  await expect(maximize).toHaveAttribute('aria-pressed', 'true');
  expect(await box()).toEqual({ x: 16, y: barBottom + 16, width: Math.round(dockBox.x) - 32, height: 800 - barBottom - 16 - 16 });
  await expect(panel).toHaveCSS('resize', 'none');
  await maximize.click();
  await expect(maximize).toHaveAttribute('aria-pressed', 'false');
  expect(await box()).toEqual(small);
  // A double press on the title bar does the same.
  await bar.dblclick({ position: { x: 300, y: 20 } });
  await expect(maximize).toHaveAttribute('aria-pressed', 'true');
  await bar.dblclick({ position: { x: 300, y: 20 } });
  expect(await box()).toEqual(small);
  // Large, then moved by its title bar: back to its size under the pointer.
  await maximize.click();
  await page.mouse.move(400, barBottom + 16 + 20);
  await page.mouse.down();
  await page.mouse.move(400, barBottom + 16 + 220, { steps: 5 });
  await page.mouse.up();
  await expect(maximize).toHaveAttribute('aria-pressed', 'false');
  const moved = await box();
  expect([moved.width, moved.height]).toEqual([small.width, small.height]);
  expect(moved.y).toBe(barBottom + 16 + 200);
  expect(moved.x <= 400 && 400 <= moved.x + moved.width).toBe(true);

  // A press on the gallery does not close it, and its tiles still work: another folder tile opens
  // that folder in a window of its own, in front (056), this one staying as it is.
  await page.mouse.click(1000, 30);
  await expect(panel).toBeVisible();
  await placeAway(page);
  await tile(page.locator('#cards'), study).locator('.folder-open').dblclick();
  await expect(page.locator('#folder-window-2 .folder-path-current')).toHaveText('공부');
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('음악');
  await page.locator('#folder-close-2').click();
  await expect(page.locator('#folder-window-2')).toHaveCount(0);

  // Closed and opened again, after a reload too: where it was, as large as it was.
  const kept = await box();
  await page.locator('#folder-close').click();
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await tile(page, music).locator('.folder-open').dblclick();
  await settled();
  expect(await box()).toEqual(kept);
  // Opened again with its animation (not reduced): the same place and size each time.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (let time = 0; time < 3; time += 1) {
    await page.locator('#folder-close').click();
    await tile(page, music).locator('.folder-open').dblclick();
    await settled();
    expect(await box()).toEqual(kept);
  }
  await page.waitForTimeout(100);
  // A smaller screen keeps it on the screen; larger again, it is its own size again, which is what is kept.
  await page.setViewportSize({ width: 900, height: 500 });
  await expect.poll(async () => {
    const rect = await box();
    return rect.x >= 8 && rect.y >= 8 && rect.x + rect.width <= 900 - 8 && rect.y + rect.height <= 500 - 8;
  }).toBe(true);
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect.poll(box).toEqual(kept);
  await page.waitForTimeout(100);
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('gallery.folderWindow')))!)).toEqual({ ...kept, maximized: false });
});

/** Moves the folder window by its title bar to the lower left, out of the way of the gallery's first row. */
async function placeAway(page: Page) {
  const bar = (await page.locator('#folder-window-bar').boundingBox())!;
  await page.mouse.move(bar.x + bar.width / 2, bar.y + bar.height / 2);
  await page.mouse.down();
  await page.mouse.move(0, 2000, { steps: 4 });
  await page.mouse.up();
}

test('tiles move out of the panel into the gallery, and from the gallery into the panel', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, b, c, music, m1, jazz, study } = await seed(serviceWorker);
  const page = await context.newPage();
  // Tall enough for the room below the last row to be on the screen under the clock and rail, with
  // the folder window below that.
  await page.setViewportSize({ width: 1000, height: 1300 });
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 20, y: 920, width: 960, height: 370 });
  await tile(page, music).locator('.folder-open').dblclick();
  const panel = page.locator('#folder-cards');
  const outer = page.locator('#cards');

  // Out: a bookmark before A, a subfolder after B, then a bookmark into a folder of the gallery.
  await drag(tile(panel, m1), tile(outer, a), 0.2);
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['M1', 'A', 'B', 'C', '음악', '공부']);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['재즈']);
  await drag(tile(panel, jazz), tile(outer, b), 0.8);
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['M1', 'A', 'B', '재즈', 'C', '음악', '공부']);
  await expect(panel.locator('.cards-empty')).toHaveText('빈 폴더입니다.');

  // In: onto the empty folder's list, then before a tile of the panel.
  await drag(tile(outer, c), panel, 0.5);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['C']);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['C']);
  await drag(tile(outer, a), tile(panel, c), 0.2);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['A', 'C']);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['A', 'C']);

  // Out onto a folder of the gallery (its middle), and onto the gallery below its last row (the bar's end).
  await drag(tile(panel, a), tile(outer, study), 0.5);
  await expect.poll(() => childTitles(serviceWorker, study)).toEqual(['A']);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['C']);
  // The gallery's list fills the page below the header and keeps room below its last row.
  // Once in the gallery, the slot takes a place there (the rows may grow), so the list and its last
  // row are measured after it came in.
  const firstBox = (await tile(outer, m1).boundingBox())!;
  await pickUp(page, tile(panel, c), firstBox.x + firstBox.width * 0.75, firstBox.y + firstBox.height / 3);
  await expect(outer.locator('.tile--dragging')).toHaveCount(1);
  await page.waitForTimeout(250);
  const listBox = (await outer.boundingBox())!;
  const lastBox = (await outer.locator('.card, .folder-card').last().boundingBox())!;
  expect(listBox.y + listBox.height).toBeGreaterThan(lastBox.y + lastBox.height + 100);
  await dragMove(page, listBox.x + 60, lastBox.y + lastBox.height + 60);
  await page.mouse.up();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['M1', 'B', '재즈', '음악', '공부', 'C']);
});

/** The ids of the tiles in `root`, in the order shown (the dragged one, an empty slot, included). */
function orderIn(page: Page, root: string) {
  return page.locator(`${root} > .card, ${root} > .folder-card`).evaluateAll((tiles) =>
    tiles.map((tile) => (tile as HTMLElement).dataset.folderId ?? (tile as HTMLElement).dataset.id),
  );
}

test('a drop in the gap between tiles lands beside the nearest one, and the place shows while dragging', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, b, c, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 1200 });
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 800, width: 900, height: 380 });

  // In the gap just right of B (nearer B than C): after B.
  const boxB = (await tile(page, b).boundingBox())!;
  const boxC = (await tile(page, c).boundingBox())!;
  const gapX = boxB.x + boxB.width + (boxC.x - boxB.x - boxB.width) / 3;
  await dragToPoint(page, tile(page, a), gapX, boxB.y + boxB.height / 2, async () => {
    // A, now an empty slot, has moved after B; the other tiles made room.
    await expect(tile(page, a)).toHaveClass(/tile--dragging/);
    await expect.poll(() => orderIn(page, '#cards')).toEqual([b, a, c, music, expect.any(String), expect.any(String)]);
    await expect(page.locator('.drop-before, .drop-after, .drop-into')).toHaveCount(0);
  });
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['B', 'A', 'C', '음악', '공부']);

  // Dragging over the panel's empty space marks the whole list.
  await tile(page, music).locator('.folder-open').dblclick();
  const panelBox = (await page.locator('#folder-cards').boundingBox())!;
  await dragToPoint(page, tile(page, c), panelBox.x + panelBox.width / 2, panelBox.y + panelBox.height - 20, async () => {
    await expect(page.locator('#folder-cards')).toHaveClass(/drop-into/);
  });
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', '재즈', 'C']);
});

test('a folder cannot be dropped beside the tiles of its own panel or of a folder inside it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, m1, jazz, j1 } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });
  await openGallery(page, extensionId);
  await tile(page, music).locator('.folder-open').dblclick();
  const panel = page.locator('#folder-cards');

  // Beside M1, in the panel showing 음악 itself: no mark, and nothing happens.
  const boxM1 = (await tile(panel, m1).boundingBox())!;
  await dragToPoint(page, tile(page.locator('#cards'), music), boxM1.x + boxM1.width * 0.2, boxM1.y + boxM1.height / 2, async () => {
    await expect(page.locator('.drop-before, .drop-after, .drop-into')).toHaveCount(0);
  });
  // In the gap beside J1, in the panel showing 재즈 (inside 음악).
  await tile(panel, jazz).locator('.folder-open').dblclick();
  const boxJ1 = (await tile(panel, j1).boundingBox())!;
  await dragToPoint(page, tile(page.locator('#cards'), music), boxJ1.x + boxJ1.width + 8, boxJ1.y + boxJ1.height / 2, async () => {
    await expect(page.locator('.drop-before, .drop-after, .drop-into')).toHaveCount(0);
  });
  await page.waitForTimeout(500);
  await expect(page.locator('#status')).toHaveText('');
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  expect(await childTitles(serviceWorker, music)).toEqual(['M1', '재즈']);
});

test('dragging near the bottom edge scrolls the gallery and the panel', async ({ context, extensionId, serviceWorker }) => {
  const { a, music } = await seed(serviceWorker);
  await serviceWorker.evaluate(async (folderId) => {
    for (let i = 0; i < 30; i++) {
      await chrome.bookmarks.create({ parentId: '1', title: `N${i}`, url: `https://n${i}.example/` });
      await chrome.bookmarks.create({ parentId: folderId, title: `P${i}`, url: `https://p${i}.example/` });
    }
  }, music);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1200, height: 700 });
  await openGallery(page, extensionId);
  /** Keeps the dragged pointer resting near (`x`, `y`): each small move is a dragover. */
  const rest = async (x: number, y: number) => {
    for (let i = 0; i < 12; i++) await page.mouse.move(x + (i % 2), y);
  };

  await dragToPoint(page, tile(page, a), 300, 690, () => rest(300, 690));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await page.evaluate(() => window.scrollTo(0, 0));
  await tile(page, music).locator('.folder-open').dblclick();
  const panelBox = (await page.locator('#folder-cards').boundingBox())!;
  const bottom = panelBox.y + panelBox.height - 5;
  await dragToPoint(page, page.locator('#folder-cards .card').first(), panelBox.x + 100, bottom, () => rest(panelBox.x + 100, bottom));
  expect(await page.locator('#folder-cards').evaluate((list) => list.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

/**
 * Moves the mouse to (`x`, `y`) during a drag, then a pixel more, so the drag surely reports being
 * there (a drag reports only some of the steps).
 */
async function dragMove(page: Page, x: number, y: number) {
  await page.mouse.move(x, y, { steps: 20 });
  await page.mouse.move(x + 1, y + 1);
}

/** Starts dragging `source` with the mouse and moves it to (`x`, `y`); the button stays down. */
async function pickUp(page: Page, source: Locator, x: number, y: number) {
  const from = (await source.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 3);
  await page.mouse.down();
  await dragMove(page, x, y);
}

test('while dragging, the tile leaves an empty slot that moves where it will go, the others making room', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, b, c, music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });
  await openGallery(page, extensionId);
  const rest = [music, study, expect.any(String)];

  // Over the right half of C: the slot moves after C, B and C slide left.
  const boxC = (await tile(page, c).boundingBox())!;
  await pickUp(page, tile(page, a), boxC.x + boxC.width * 0.75, boxC.y + boxC.height / 3);
  await expect.poll(() => orderIn(page, '#cards')).toEqual([b, c, a, ...rest]);
  await expect(tile(page, a)).toHaveClass(/tile--dragging/);
  // Released on the slot itself: dropped there.
  const slot = (await tile(page, a).boundingBox())!;
  await dragMove(page, slot.x + slot.width / 2, slot.y + slot.height / 3);
  await page.mouse.up();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['B', 'C', 'A', '음악', '공부']);
  await expect(tile(page, a)).not.toHaveClass(/tile--dragging/);

  // Moved, then released where nothing can drop (the header): the slot goes back, nothing changes.
  const boxB = (await tile(page, b).boundingBox())!;
  await pickUp(page, tile(page, a), boxB.x + boxB.width * 0.25, boxB.y + boxB.height / 3);
  await expect.poll(() => orderIn(page, '#cards')).toEqual([a, b, c, ...rest]);
  await dragMove(page, 700, 30);
  await page.mouse.up();
  await expect.poll(() => orderIn(page, '#cards')).toEqual([b, c, a, ...rest]);
  expect(await childTitles(serviceWorker, '1')).toEqual(['B', 'C', 'A', '음악', '공부']);
});

test('the slot moves into the panel too, and the tile drops there in its place', async ({ context, extensionId, serviceWorker }) => {
  const { a, b, c, music, m1, jazz, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 1200 });
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 800, width: 900, height: 380 });
  await tile(page, music).locator('.folder-open').dblclick();
  const panel = page.locator('#folder-cards');

  // Right half of M1 in the panel: the slot leaves the gallery (which closes up) for the panel, after M1.
  const boxM = (await tile(panel, m1).boundingBox())!;
  await pickUp(page, tile(page.locator('#cards'), a), boxM.x + boxM.width * 0.75, boxM.y + boxM.height / 3);
  // Coming in from above onto M1's right half, it goes after M1.
  await expect.poll(() => orderIn(page, '#folder-cards')).toEqual([m1, a, jazz]);
  await page.waitForTimeout(250);
  const movedM = (await tile(panel, m1).boundingBox())!;
  await dragMove(page, movedM.x + movedM.width * 0.75, movedM.y + movedM.height / 3);
  await expect.poll(() => orderIn(page, '#folder-cards')).toEqual([m1, a, jazz]);
  await expect.poll(() => orderIn(page, '#cards')).toEqual([b, c, music, study, expect.any(String)]);
  const slot = (await tile(panel, a).boundingBox())!;
  await dragMove(page, slot.x + slot.width / 2, slot.y + slot.height / 3);
  await page.mouse.up();
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', 'A', '재즈']);
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['B', 'C', '음악', '공부']);

  // Back from the panel to the gallery, after C, and released at once on the slot.
  const boxC = (await tile(page.locator('#cards'), c).boundingBox())!;
  await pickUp(page, tile(panel, m1), boxC.x + boxC.width * 0.75, boxC.y + boxC.height / 3);
  // Coming in from below, the slot may first take C's place: on C's right half (where C now is) it goes after it.
  await page.waitForTimeout(250);
  const movedC = (await tile(page.locator('#cards'), c).boundingBox())!;
  await dragMove(page, movedC.x + movedC.width * 0.75, movedC.y + movedC.height / 3);
  await expect.poll(() => orderIn(page, '#cards')).toEqual([b, c, m1, music, study, expect.any(String)]);
  const back = (await tile(page.locator('#cards'), m1).boundingBox())!;
  await page.mouse.move(back.x + back.width / 2, back.y + back.height / 3);
  await page.mouse.up();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['B', 'C', 'M1', '음악', '공부']);
});

test('while sorted, the slot stays put: only a drop into a folder is offered', async ({ context, extensionId, serviceWorker }) => {
  const { a, b, c, music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });
  await openGallery(page, extensionId);
  await page.locator('#sort').selectOption('name');
  const before = await orderIn(page, '#cards');
  const boxC = (await tile(page, c).boundingBox())!;
  await pickUp(page, tile(page, a), boxC.x + boxC.width * 0.75, boxC.y + boxC.height / 3);
  await page.waitForTimeout(300);
  expect(await orderIn(page, '#cards')).toEqual(before);
  await page.mouse.up();
  await expect(page.locator('#status')).toHaveText('순서는 ‘북마크 순서’ 정렬에서만 바꿀 수 있습니다.');
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  void b;
  void music;
  void study;
});

test('resting on a folder while dragging does not open it; dropped in its middle, the tile goes inside', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await page.setViewportSize({ width: 1400, height: 900 });
  await openGallery(page, extensionId);
  const boxM = (await tile(page, music).boundingBox())!;
  await pickUp(page, tile(page, a), boxM.x + boxM.width / 2, boxM.y + boxM.height / 3);
  await expect(tile(page, music)).toHaveClass(/drop-into/);
  // Resting there more than a second, on the page's clock (079), and a moment for what it would open.
  await page.clock.runFor(1_200);
  await page.waitForTimeout(300);
  await expect(page.locator('#folder-window')).toBeHidden();
  await page.mouse.up();
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', '재즈', 'A']);
  await expect(page.locator('#folder-window')).toBeHidden();
});
