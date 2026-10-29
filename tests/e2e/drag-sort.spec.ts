import type { Locator, Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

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
  await tile(page, music).locator('.folder-open').click();
  const dialog = page.locator('#folder-window');
  await drag(tile(dialog, c), tile(dialog, m1), 0.2);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['C', 'M1', '재즈', '공부']);
  // Each drag waits for the redraw of the one before, so it aims at the tiles where they now are.
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['C', 'M1', '재즈', '공부']);
  await drag(tile(dialog, c), tile(dialog, jazz), 0.5);
  await expect.poll(() => childTitles(serviceWorker, jazz)).toEqual(['J1', 'C']);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['M1', '재즈', '공부']);
  await tile(dialog, jazz).locator('.folder-open').click();
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('재즈');
  await tile(dialog, j1).dragTo(page.locator('#folder-path .folder-path-step', { hasText: '음악' }));
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', '재즈', '공부', 'J1']);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['C']);
  await expect(dialog).toBeVisible();
});

test('top-level folders, a card being edited and the search view cannot be dragged', async ({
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

  // The search view lists every bookmark without folders; its cards are not dragged.
  await page.locator('#search').fill('zzz');
  expect(await dragRefused(a)).toBe(true);
  await page.locator('#search').fill('');
  expect(await dragRefused(a)).toBe(false);
});

test('sorting by name, recent or shuffle changes the view only, and is remembered', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, otherTitle } = await seed(serviceWorker);
  const page = await context.newPage();
  // A fixed "random" order: each call returns the next of these.
  await page.addInitScript(() => {
    const values = [0.5, 0.9, 0.1, 0.7, 0.3, 0.8, 0.2, 0.6, 0.4];
    let next = 0;
    Math.random = () => values[next++ % values.length]!;
  });
  await openGallery(page, extensionId);
  const sort = page.locator('#sort');

  await expect(sort).toHaveValue('bookmark');
  await expect(sort).toHaveAttribute('aria-label', '정렬');
  await expect(sort.locator('option')).toHaveText(['북마크 순서', '이름', '최근 추가', '섞기']);
  expect(await titlesIn(page, '#cards')).toEqual(['A', 'B', 'C', '음악', '공부', otherTitle]);

  // Folders first, by name; the other top-level folders stay last.
  await sort.selectOption('name');
  expect(await titlesIn(page, '#cards')).toEqual(['공부', '음악', 'A', 'B', 'C', otherTitle]);
  await sort.selectOption('recent');
  expect(await titlesIn(page, '#cards')).toEqual(['공부', '음악', 'C', 'B', 'A', otherTitle]);
  // The folder window is sorted too.
  await tile(page, music).locator('.folder-open').click();
  expect(await titlesIn(page, '#folder-cards')).toEqual(['재즈', 'M1']);
  await page.keyboard.press('Escape');

  // Chrome's order is untouched, and the choice is kept for the next visit.
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(sort).toHaveValue('recent');
  expect(await titlesIn(page, '#cards')).toEqual(['공부', '음악', 'C', 'B', 'A', otherTitle]);

  // Shuffled: folders first, then bookmarks by their random rank; a redraw keeps the order.
  await sort.selectOption('shuffle');
  const shuffled = await titlesIn(page, '#cards');
  expect(shuffled.slice(0, 2).sort()).toEqual(['공부', '음악']);
  expect(shuffled.slice(2, 5).sort()).toEqual(['A', 'B', 'C']);
  expect(shuffled[5]).toBe(otherTitle);
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'D', url: 'https://d.example/' }));
  await expect.poll(() => titlesIn(page, '#cards')).toHaveLength(7);
  expect((await titlesIn(page, '#cards')).filter((title) => title !== 'D')).toEqual(shuffled);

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
  await openGallery(page, extensionId);
  await page.locator('#sort').selectOption('name');

  // Beside a tile of its own folder: not moved, and said why.
  await drag(tile(page, a), tile(page, b), 0.8);
  await expect(page.locator('#status')).toHaveText('순서는 ‘북마크 순서’ 정렬에서만 바꿀 수 있습니다.');
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  // Anywhere on a folder, even its edge, moves it inside.
  await drag(tile(page, a), tile(page, music), 0.1);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', '재즈', 'A']);
  // Beside a tile of another folder (panel to gallery): to the end of that folder.
  await tile(page, music).locator('.folder-open').click();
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

test('the folder opens as a panel beside the gallery, which stays visible and usable', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  await openGallery(page, extensionId);
  await tile(page, music).locator('.folder-open').click();

  const panel = page.locator('#folder-window');
  await expect(panel).toBeVisible();
  expect(await panel.evaluate((dialog) => dialog.matches(':modal'))).toBe(false);
  // Measured once it has slid in.
  await panel.evaluate((dialog) => Promise.all(dialog.getAnimations().map((animation) => animation.finished)));
  const panelBox = (await panel.boundingBox())!;
  expect(Math.round(panelBox.x + panelBox.width)).toBe(1280);
  expect(panelBox.height).toBe(800);
  // The gallery is laid out left of the panel, not under it.
  const listBox = (await page.locator('#cards').boundingBox())!;
  expect(listBox.x + listBox.width).toBeLessThanOrEqual(panelBox.x + 1);
  // Its tiles still work: another folder tile switches the panel to that folder.
  await tile(page, study).locator('.folder-open').click();
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('공부');
});

test('tiles move out of the panel into the gallery, and from the gallery into the panel', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, b, c, music, m1, jazz, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });
  await openGallery(page, extensionId);
  await tile(page, music).locator('.folder-open').click();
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
  // The gallery's list fills the page below the header, so there is empty space below its last row.
  const listBox = (await outer.boundingBox())!;
  const lastBox = (await outer.locator('.card, .folder-card').last().boundingBox())!;
  expect(listBox.y + listBox.height).toBeGreaterThan(lastBox.y + lastBox.height + 100);
  await dragToPoint(page, tile(panel, c), listBox.x + 60, lastBox.y + lastBox.height + 60);
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['M1', 'B', '재즈', '음악', '공부', 'C']);
});

test('a drop in the gap between tiles lands beside the nearest one, and the place shows while dragging', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, b, c, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });
  await openGallery(page, extensionId);

  // In the gap just right of B (nearer B than C): after B.
  const boxB = (await tile(page, b).boundingBox())!;
  const boxC = (await tile(page, c).boundingBox())!;
  const gapX = boxB.x + boxB.width + (boxC.x - boxB.x - boxB.width) / 3;
  await dragToPoint(page, tile(page, a), gapX, boxB.y + boxB.height / 2, async () => {
    await expect(tile(page, b)).toHaveClass(/drop-after/);
    await expect(page.locator('.drop-into')).toHaveCount(0);
  });
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['B', 'A', 'C', '음악', '공부']);

  // Dragging over the panel's empty space marks the whole list.
  await tile(page, music).locator('.folder-open').click();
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
  await tile(page, music).locator('.folder-open').click();
  const panel = page.locator('#folder-cards');

  // Beside M1, in the panel showing 음악 itself: no mark, and nothing happens.
  const boxM1 = (await tile(panel, m1).boundingBox())!;
  await dragToPoint(page, tile(page.locator('#cards'), music), boxM1.x + boxM1.width * 0.2, boxM1.y + boxM1.height / 2, async () => {
    await expect(page.locator('.drop-before, .drop-after, .drop-into')).toHaveCount(0);
  });
  // In the gap beside J1, in the panel showing 재즈 (inside 음악).
  await tile(panel, jazz).locator('.folder-open').click();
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
  await tile(page, music).locator('.folder-open').click();
  const panelBox = (await page.locator('#folder-cards').boundingBox())!;
  const bottom = panelBox.y + panelBox.height - 5;
  await dragToPoint(page, page.locator('#folder-cards .card').first(), panelBox.x + 100, bottom, () => rest(panelBox.x + 100, bottom));
  expect(await page.locator('#folder-cards').evaluate((list) => list.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

/**
 * Drags `source` with the mouse onto `over` at `fraction` of its width and rests there `restMs`;
 * the drag goes on (the button stays down) for `finish` to drop it.
 */
async function dragAndRest(page: Page, source: Locator, over: Locator, fraction: number, restMs: number) {
  const from = (await source.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 3);
  await page.mouse.down();
  const to = (await over.boundingBox())!;
  await page.mouse.move(to.x + to.width * fraction, to.y + to.height / 3, { steps: 20 });
  // One more small move on the target, so the drag surely reports being over it.
  await page.mouse.move(to.x + to.width * fraction + 1, to.y + to.height / 3 + 1);
  await page.waitForTimeout(restMs);
}

/** Moves the dragged tile onto `target` at `fraction` of its width and drops it there. */
async function finish(page: Page, target: Locator, fraction: number) {
  const to = (await target.boundingBox())!;
  await page.mouse.move(to.x + to.width * fraction, to.y + to.height / 3, { steps: 20 });
  await page.mouse.move(to.x + to.width * fraction + 1, to.y + to.height / 3 + 1);
  await page.mouse.up();
}

test('resting on a folder while dragging springs it open in the panel, to drop the tile in its place there', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, b, music, m1 } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const panel = page.locator('#folder-window');

  await dragAndRest(page, tile(page, a), tile(page, music), 0.5, 300);
  // Waiting: the folder glows, not open yet.
  await expect(tile(page, music)).toHaveClass(/drop-spring/);
  await expect(panel).toBeHidden();
  await page.waitForTimeout(600);
  await expect(panel).toBeVisible();
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('음악');
  await expect(tile(page, music)).not.toHaveClass(/drop-spring/);
  // Dropped right of M1 in the panel: after it, inside the folder.
  await finish(page, tile(page.locator('#folder-cards'), m1), 0.8);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', 'A', '재즈']);

  // The folder the panel shows already neither glows nor waits.
  await dragAndRest(page, tile(page, b), tile(page, music), 0.5, 300);
  await expect(tile(page, music)).toHaveClass(/drop-into/);
  await expect(tile(page, music)).not.toHaveClass(/drop-spring/);
  await page.mouse.up();
});

test('passing over a folder, or resting on its edge, does not open it', async ({ context, extensionId, serviceWorker }) => {
  const { a, b, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const panel = page.locator('#folder-window');

  // Passing over: moved on before the delay.
  await dragAndRest(page, tile(page, a), tile(page, music), 0.5, 250);
  await finish(page, tile(page, b), 0.8);
  await page.waitForTimeout(800);
  await expect(panel).toBeHidden();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['B', 'A', 'C', '음악', '공부']);

  // The edge of a folder places the tile beside it; resting there opens nothing.
  await dragAndRest(page, tile(page, a), tile(page, music), 0.1, 1000);
  await expect(panel).toBeHidden();
  await expect(tile(page, music)).not.toHaveClass(/drop-spring/);
  await page.mouse.up();
});

test('folders spring open inside the panel too: a subfolder, or a step of the path back up', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { b, music, m1, jazz, j1 } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, music).locator('.folder-open').click();
  const panelCards = page.locator('#folder-cards');
  const current = page.locator('#folder-path .folder-path-current');

  // M1 rests on 재즈 in the panel: the panel shows 재즈, without M1 (the tile being dragged is gone).
  await dragAndRest(page, tile(panelCards, m1), tile(panelCards, jazz), 0.5, 1000);
  await expect(current).toHaveText('재즈');
  await expect(tile(panelCards, m1)).toHaveCount(0);
  // Dropped beside B in the gallery: the drag ends normally.
  await finish(page, tile(page.locator('#cards'), b), 0.8);
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'M1', 'C', '음악', '공부']);
  // Changes are drawn again once the drag is over.
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'NEW', url: 'https://new.example/' }));
  await expect(page.locator('#cards .card-title', { hasText: 'NEW' })).toBeVisible();

  // In 재즈, J1 rests on the path step 음악: the panel goes back up to 음악; dropped there at the end.
  await dragAndRest(page, tile(panelCards, j1), page.locator(`#folder-path .folder-path-step[data-folder-id="${music}"]`), 0.5, 1000);
  await expect(current).toHaveText('음악');
  const panelBox = (await panelCards.boundingBox())!;
  await page.mouse.move(panelBox.x + panelBox.width / 2, panelBox.y + panelBox.height - 20, { steps: 20 });
  await page.mouse.move(panelBox.x + panelBox.width / 2 + 1, panelBox.y + panelBox.height - 19);
  await page.mouse.up();
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['재즈', 'J1']);
});
