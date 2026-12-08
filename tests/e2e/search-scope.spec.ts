// The search pill holds the scope (059): results (a scope other than 전체, or a search) can be dragged
// into a folder but not reordered, and say so while dragged; × and Escape come back to the bookmark
// bar. Also the dock's picture, the same in every view.
import type { Locator, Page, Worker } from '@playwright/test';
import { expect, placeFolderWindow, test } from './fixtures';

/** Bookmark bar: A, B, C, 음악/[M1, 재즈/[J1]], 공부 (empty). Other bookmarks: O1. */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const create = (details: chrome.bookmarks.CreateDetails) => chrome.bookmarks.create(details);
    const a = await create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    const b = await create({ parentId: '1', title: 'B', url: 'https://b.example/' });
    const c = await create({ parentId: '1', title: 'C', url: 'https://c.example/' });
    const music = await create({ parentId: '1', title: '음악' });
    const m1 = await create({ parentId: music.id, title: 'M1', url: 'https://m1.example/' });
    const jazz = await create({ parentId: music.id, title: '재즈' });
    await create({ parentId: jazz.id, title: 'J1', url: 'https://j1.example/' });
    const study = await create({ parentId: '1', title: '공부' });
    await create({ parentId: '2', title: 'O1', url: 'https://o1.example/' });
    return { a: a.id, b: b.id, c: c.id, music: music.id, m1: m1.id, jazz: jazz.id, study: study.id };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

async function childTitles(worker: Worker, parentId: string) {
  return worker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), parentId);
}

function tile(scope: Page | Locator, id: string) {
  return scope.locator(`[data-id="${id}"], [data-folder-id="${id}"]`).first();
}

/** Drags `source` onto `target` at `fraction` of its width (0 left edge, 1 right edge), at mid height. */
async function drag(source: Locator, target: Locator, fraction: number) {
  const box = (await target.boundingBox())!;
  await source.dragTo(target, { targetPosition: { x: box.width * fraction, y: box.height / 2 } });
}

/** Presses on `source`, moves a little in steps (the drag starts), runs `during`, then lets go. */
async function holdDrag(page: Page, source: Locator, during: () => Promise<void>) {
  const box = (await source.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 30, { steps: 6 });
  await during();
  await page.mouse.up();
}

test('results go into a folder when dragged there, never between results; the folder window still reorders while searching', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, b, c, music, m1, jazz, study } = await seed(serviceWorker);
  const page = await context.newPage();
  // The folder window below the gallery's tiles, so both are in reach.
  await page.setViewportSize({ width: 1400, height: 1200 });
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 800, width: 900, height: 380 });
  await tile(page, music).locator('.folder-open').dblclick();
  await expect(page.locator('#folder-window')).toBeVisible();
  const outside = page.locator('#cards');
  const inside = page.locator('#folder-cards');

  // A search: every bookmark that matches, in an order of its own.
  await page.locator('#search').fill('example');
  await expect(tile(outside, a)).toHaveAttribute('draggable', 'true');
  // Between two results: Chrome's order stays (no place there to drop on).
  await drag(tile(outside, a), tile(outside, c), 0.8);
  await page.waitForTimeout(400);
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'B', 'C', '음악', '공부']);
  // Into the open folder: it moves there.
  await drag(tile(outside, b), tile(inside, m1), 0.8);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['M1', 'B', '재즈']);
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'C', '음악', '공부']);
  // The folder window, which the search does not change, reorders while searching.
  await expect(tile(inside, b)).toBeVisible();
  await drag(tile(inside, m1), tile(inside, jazz), 0.9);
  await expect.poll(() => childTitles(serviceWorker, music)).toEqual(['B', '재즈', 'M1']);

  // In 폴더, a folder dropped on a folder tile goes into it, even on its edge (there is no place beside
  // it, as while sorted).
  await page.locator('#search').fill('');
  await page.locator('#scope').selectOption('folders');
  await expect(tile(outside, study)).toBeVisible();
  await drag(tile(outside, study), tile(outside, jazz), 0.95);
  await expect.poll(() => childTitles(serviceWorker, jazz)).toEqual(['J1', '공부']);
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'C', '음악']);
});

test('dragging where the order cannot change says why until the drag ends', async ({ context, extensionId, serviceWorker }) => {
  const { a } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 1000 });
  await openGallery(page, extensionId);
  const hint = page.locator('#drag-hint');
  const tools = page.locator('.section-tools');
  await expect(hint).toBeHidden();

  // The bookmark bar in Chrome's order: it can change, nothing is said.
  await holdDrag(page, tile(page.locator('#cards'), a), async () => {
    await expect(page.locator('.tile--dragging')).toHaveCount(1);
    await expect(hint).toBeHidden();
  });

  // Results: said in the tools' place (they are hidden meanwhile), gone once the drag ends.
  await page.locator('#scope').selectOption('untagged');
  await holdDrag(page, tile(page.locator('#cards'), a), async () => {
    await expect(hint).toBeVisible();
    await expect(hint).toHaveText('검색 결과에서는 순서를 바꿀 수 없습니다. 폴더로는 옮길 수 있습니다.');
    await expect(tools).toHaveCSS('visibility', 'hidden');
    await hint.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    // Over the tools' place: the tiles do not move.
    const hintBox = (await hint.boundingBox())!;
    const headBox = (await page.locator('.section-head').boundingBox())!;
    expect(hintBox.y + hintBox.height).toBeLessThanOrEqual(headBox.y + headBox.height + 1);
  });
  await expect(hint).toBeHidden();
  await expect(tools).toHaveCSS('visibility', 'visible');

  // The bookmark bar sorted by name: the sort says why.
  await page.locator('#search-clear').click();
  await page.locator('#sort').selectOption('name');
  await holdDrag(page, tile(page.locator('#cards'), a), async () => {
    await expect(hint).toHaveText('순서는 ‘북마크 순서’ 정렬에서만 바꿀 수 있습니다.');
  });
  await expect(hint).toBeHidden();
});

test('Escape in the search field clears the words, then the scope; with neither, a folder window stays open', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 1000 });
  await openGallery(page, extensionId);
  await tile(page, music).locator('.folder-open').dblclick();
  await expect(page.locator('#folder-window')).toBeVisible();
  const search = page.locator('#search');
  await page.locator('#scope').selectOption('untagged');
  await search.fill('m1');
  await expect(page.locator('#section-name')).toHaveText('태그 없음 · ‘m1’');

  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(page.locator('#scope')).toHaveValue('untagged');
  await expect(page.locator('#section-name')).toHaveText('태그 없는 북마크');
  await search.press('Escape');
  await expect(page.locator('#scope')).toHaveValue('all');
  await expect(page.locator('#section-name')).toHaveText('전체 북마크');
  await expect(page.locator('#search-clear')).toBeHidden();
  await expect(search).toBeFocused();
  // Nothing left to clear: the folder window does not close from the field (as before 059).
  await search.press('Escape');
  await expect(page.locator('#folder-window')).toBeVisible();

  // Spaces alone are no words: the first Escape clears the scope too.
  await page.locator('#scope').selectOption('duplicates');
  await search.fill('   ');
  await expect(page.locator('#section-name')).toHaveText('중복된 북마크');
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(page.locator('#scope')).toHaveValue('all');
  await expect(page.locator('#search-clear')).toBeHidden();
});

test('Enter in the search field opens the first result, a folder too, and finding no folder says so', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 1000 });
  await openGallery(page, extensionId);
  const search = page.locator('#search');
  // In 폴더, the best match is a folder: Enter opens it in a window, with focus on its first tile.
  await page.locator('#scope').selectOption('folders');
  await search.fill('음악');
  await search.press('Enter');
  await expect(page.locator('#folder-window')).toBeVisible();
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('음악');
  await expect(page.locator('#folder-cards .card-link').first()).toBeFocused();
  await page.locator('#folder-close').click();
  // Nothing matches: it says folders.
  await search.fill('M1');
  await expect(page.locator('#no-results')).toHaveText('‘M1’에 맞는 폴더가 없습니다.');
});

test('with no bookmarks at all, finding no folder in 폴더 still says so', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: '빈폴더' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#scope').selectOption('folders');
  await expect(page.locator('#cards .folder-card')).not.toHaveCount(0);
  await page.locator('#search').fill('zzz');
  await expect(page.locator('#cards .folder-card:not([hidden])')).toHaveCount(0);
  await expect(page.locator('#no-results')).toHaveText('‘zzz’에 맞는 폴더가 없습니다.');
  await expect(page.locator('#cards .cards-empty')).toHaveCount(0);
});

test('the dock shows the chosen tile’s picture the same in every view', async ({ context, extensionId, serviceWorker }) => {
  const { a, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGallery(page, extensionId);
  const picture = page.locator('#dock-preview .dock-picture');
  const measure = async () => {
    const box = (await picture.boundingBox())!;
    const room = (await page.locator('#dock-preview').boundingBox())!;
    const initial = await picture.evaluate((element) => element.querySelector('.card-initial')?.getBoundingClientRect().width ?? -1);
    return { width: Math.round(box.width), height: Math.round(box.height), room: Math.round(room.width), initial: Math.round(initial) };
  };
  const seen: Record<string, { bookmark: Awaited<ReturnType<typeof measure>>; folder: Awaited<ReturnType<typeof measure>> }> = {};
  for (const view of ['medium', 'list', 'small', 'large']) {
    await page.locator('#view').selectOption(view);
    await tile(page.locator('#cards'), a).locator('.card-link').click();
    await expect(page.locator('#dock-title')).toHaveText('A');
    const bookmark = await measure();
    await tile(page.locator('#cards'), music).locator('.folder-open').click();
    await expect(page.locator('#dock-title')).toHaveText('음악');
    const folder = await measure();
    seen[view] = { bookmark, folder };
    // The picture fills the dock's width.
    for (const shown of [bookmark, folder]) expect(shown.width).toBe(shown.room);
  }
  // The same as in 보통 타일 in every view, the bookmark's big letter too.
  for (const view of ['list', 'small', 'large']) expect(seen[view]).toEqual(seen.medium);
  expect(seen.medium!.bookmark.initial).toBeGreaterThan(40);
});

test('the scope menu and × speak English too', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('gallery.language', 'en'));
  await openGallery(page, extensionId);
  await expect(page.locator('#scope')).toHaveAttribute('aria-label', 'Search in');
  await expect(page.locator('#scope option')).toHaveText(['All', 'Folders', 'Untagged', 'Duplicates']);
  await page.locator('#scope').selectOption('untagged');
  await expect(page.locator('#search-clear')).toHaveAttribute('aria-label', 'Clear search');
  await expect(page.locator('#section-name')).toHaveText('Bookmarks without tags');
});
