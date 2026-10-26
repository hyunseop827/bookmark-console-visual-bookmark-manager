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
  const { a, b, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#sort').selectOption('name');

  await drag(tile(page, a), tile(page, b), 0.8);
  await page.waitForTimeout(500);
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  // Anywhere on a folder, even its edge, moves it inside.
  await drag(tile(page, a), tile(page, music), 0.1);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', '재즈', 'A']);
});
