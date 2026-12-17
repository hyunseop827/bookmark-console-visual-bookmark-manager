// 보여 줄 것 (078): 전체, 북마크, 폴더 and 태그 as one radio group right of the search pill (its menu from
// 059), and 북마크's filter (모두, 태그 없음, 중복) under the heading; × clears the words only, Escape the
// words and then the view. Results (a view other than 전체, or a search) can be dragged into a folder
// but not reordered, and say so while dragged. Also the dock's picture, the same in every view.
import type { Locator, Page, Worker } from '@playwright/test';
import { chooseShow, expect, installModule, placeFolderWindow, shownChoice, test, THOUSANDS_MS } from './fixtures';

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

/** Saves tags for urls from the service worker, as another PC would. */
async function setTags(worker: Worker, tags: Record<string, string[]>) {
  await installModule(worker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
  await worker.evaluate(async (tags) => {
    const g = globalThis as unknown as {
      storeModule: typeof import('../../src/storage/metadata-store');
      urlKeyModule: typeof import('../../src/storage/url-key');
    };
    const store = await g.storeModule.MetadataStore.open();
    for (const [url, list] of Object.entries(tags)) store.setTags(await g.urlKeyModule.urlKey(url), list);
    await store.flush();
  }, tags);
}

/** The titles of the outer list's tiles shown, in order. */
const titles = (page: Page) => page.locator('#cards :is(.card, .folder-card):not([hidden]) .card-title').allTextContents();

/** Each choice of `group`: its label, title and text, and whether it is checked and the Tab stop. */
const choicesOf = (group: Locator) =>
  group.locator('[role="radio"]').evaluateAll((choices) =>
    choices.map((choice) => ({
      label: choice.getAttribute('aria-label'),
      title: choice.getAttribute('title'),
      text: choice.textContent,
      checked: choice.getAttribute('aria-checked'),
      tab: (choice as HTMLElement).tabIndex,
    })),
  );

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

test('보여 줄 것 is right of the search pill: 전체, 북마크, 폴더 and 태그 as one radio group, chosen by the arrow keys too, and not kept', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGallery(page, extensionId);
  const group = page.locator('#show-switch');
  const choices = group.locator('[role="radio"]');
  const heading = page.locator('#section-name');
  // No menu in the field any more (059's scope menu).
  await expect(page.locator('#scope')).toHaveCount(0);
  await expect(page.locator('#search-box select')).toHaveCount(0);
  await expect(group).toHaveAttribute('role', 'radiogroup');
  await expect(group).toHaveAttribute('aria-label', '보여 줄 것');
  // Each named by its label and title too (a narrow window shows only the icons), on 전체 at first:
  // the group's one Tab stop.
  expect(await choicesOf(group)).toEqual([
    { label: '전체', title: '전체', text: '전체', checked: 'true', tab: 0 },
    { label: '북마크', title: '북마크', text: '북마크', checked: 'false', tab: -1 },
    { label: '폴더', title: '폴더', text: '폴더', checked: 'false', tab: -1 },
    { label: '태그', title: '태그', text: '태그', checked: 'false', tab: -1 },
  ]);
  // Right of the field, in the middle of its height; each with its icon and its name here.
  const field = (await page.locator('#search-box').boundingBox())!;
  const box = (await group.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(field.x + field.width);
  expect(Math.abs(box.y + box.height / 2 - (field.y + field.height / 2))).toBeLessThanOrEqual(1);
  await expect(group.locator('.show-choice-name').first()).toBeVisible();
  expect(await choices.first().evaluate((choice) => getComputedStyle(choice, '::before').width)).toBe('16px');

  // From the field (no words: no ×), Tab comes to the choice shown.
  await page.locator('#search').focus();
  await page.keyboard.press('Tab');
  await expect(choices.nth(0)).toBeFocused();
  // The arrow keys move and choose, round; Home and End go to the ends.
  await page.keyboard.press('ArrowRight');
  await expect(choices.nth(1)).toBeFocused();
  await expect(choices.nth(1)).toHaveAttribute('aria-checked', 'true');
  await expect(heading).toHaveText('북마크');
  await page.keyboard.press('ArrowDown');
  await expect(choices.nth(2)).toBeFocused();
  await expect(heading).toHaveText('폴더');
  await page.keyboard.press('End');
  await expect(choices.nth(3)).toBeFocused();
  await expect(heading).toHaveText('태그');
  await page.keyboard.press('ArrowRight');
  await expect(choices.nth(0)).toBeFocused();
  await expect(heading).toHaveText('전체 북마크');
  await page.keyboard.press('ArrowLeft');
  await expect(choices.nth(3)).toBeFocused();
  await expect(heading).toHaveText('태그');
  await page.keyboard.press('Home');
  await expect(choices.nth(0)).toBeFocused();
  await expect(heading).toHaveText('전체 북마크');
  // One checked at a time, and it is the Tab stop; read as radios with their names and states.
  await page.keyboard.press('ArrowRight');
  expect((await choicesOf(group)).map(({ checked, tab }) => [checked, tab])).toEqual([
    ['false', -1],
    ['true', 0],
    ['false', -1],
    ['false', -1],
  ]);
  const radios = page.getByRole('radiogroup', { name: '보여 줄 것' }).getByRole('radio');
  await expect(radios).toHaveCount(4);
  await expect(page.getByRole('radiogroup', { name: '보여 줄 것' }).getByRole('radio', { name: '북마크' })).toBeChecked();
  await expect(page.getByRole('radiogroup', { name: '보여 줄 것' }).getByRole('radio', { name: '전체' })).not.toBeChecked();

  // Not kept: the gallery opens on 전체 again.
  await choices.nth(2).click();
  await expect(heading).toHaveText('폴더');
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'all');
  await expect(heading).toHaveText('전체 북마크');
});

test('북마크 shows every bookmark on its own, however deep in folders, and no folder; 폴더 every folder alone', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGallery(page, extensionId);
  const cards = page.locator('#cards');
  // 전체: the bookmark bar's bookmarks and folders, then other bookmarks as a folder.
  expect(await titles(page)).toEqual(['A', 'B', 'C', '음악', '공부', '기타 북마크']);

  await page.locator('#show-switch [data-scope="bookmarks"]').click();
  await expect(page.locator('#section-name')).toHaveText('북마크');
  // Every bookmark, in the bookmark bar's folders and in other bookmarks too, each a tile of its own:
  // no folder tiles.
  await expect(cards.locator('.card')).toHaveCount(6);
  await expect(cards.locator('.folder-card')).toHaveCount(0);
  expect((await titles(page)).sort()).toEqual(['A', 'B', 'C', 'J1', 'M1', 'O1']);
  await expect(page.locator('#section-count')).toHaveText('6');
  // All at once, without the tiles' entrance (as a search's); not the bookmark bar, which takes drops.
  await expect(cards).toHaveClass(/cards--instant/);
  await expect(cards).not.toHaveAttribute('data-folder-id');
  // No words: no accent edge, no ×; its filter under the heading, on 모두.
  await expect(page.locator('#search-box')).not.toHaveAttribute('data-results');
  await expect(page.locator('#search-clear')).toBeHidden();
  await expect(page.locator('#bookmark-filter')).toBeVisible();
  await expect(page.locator('#bookmark-filter [aria-checked="true"]')).toHaveText('모두');
  // A search looks among them, the heading saying where.
  await page.locator('#search').fill('m1');
  await expect(page.locator('#section-name')).toHaveText('북마크 · ‘m1’');
  await expect.poll(() => titles(page)).toEqual(['M1']);
  await page.locator('#search').fill('');
  await expect(cards.locator('.card:not([hidden])')).toHaveCount(6);

  await page.locator('#show-switch [data-scope="folders"]').click();
  await expect(page.locator('#section-name')).toHaveText('폴더');
  // Every folder, inside folders too, each on its own: no bookmark tiles, no filter.
  await expect(cards.locator('.card')).toHaveCount(0);
  expect(await titles(page)).toEqual(expect.arrayContaining(['음악', '재즈', '공부']));
  await expect(page.locator('#section-count')).toHaveText(String(await cards.locator('.folder-card').count()));
  await expect(page.locator('#bookmark-filter')).toBeHidden();
  await expect(cards).not.toHaveClass(/cards--instant/);
});

test('북마크’s filter: 모두, 태그 없음 and 중복 as a radio group under the heading, 보여 줄 것 showing 북마크 for each', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  // A copy of A's page in other bookmarks, and a tag on B.
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '2', title: 'A 사본', url: 'https://a.example/' }));
  await setTags(serviceWorker, { 'https://b.example/': ['메모'] });
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGallery(page, extensionId);
  const filter = page.locator('#bookmark-filter');
  const choices = filter.locator('[role="radio"]');
  // Only in 북마크.
  await expect(filter).toBeHidden();
  await page.locator('#show-switch [data-scope="bookmarks"]').click();
  await expect(filter).toBeVisible();
  await expect(filter).toHaveAttribute('role', 'radiogroup');
  await expect(filter).toHaveAttribute('aria-label', '북마크 거르기');
  expect((await choicesOf(filter)).map(({ text, checked, tab }) => [text, checked, tab])).toEqual([
    ['모두', 'true', 0],
    ['태그 없음', 'false', -1],
    ['중복', 'false', -1],
  ]);
  // Under the heading, above the tiles.
  const head = (await page.locator('.section-head').boundingBox())!;
  const row = (await filter.boundingBox())!;
  const first = (await page.locator('#cards .card').first().boundingBox())!;
  expect(row.y).toBeGreaterThanOrEqual(head.y + head.height - 1);
  expect(row.y + row.height).toBeLessThanOrEqual(first.y);

  // 태그 없음: the bookmarks without tags, as before (B has one); 보여 줄 것 still shows 북마크.
  await choices.nth(1).click();
  await expect(page.locator('#section-name')).toHaveText('태그 없는 북마크');
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'bookmarks');
  await expect(choices.nth(1)).toHaveAttribute('aria-checked', 'true');
  expect((await titles(page)).sort()).toEqual(['A', 'A 사본', 'C', 'J1', 'M1', 'O1']);
  // 중복 by the arrow key: the copies of A under their page's header, with the rule and 모두 정리.
  await expect(choices.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(choices.nth(2)).toBeFocused();
  await expect(choices.nth(2)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#section-name')).toHaveText('중복된 북마크');
  await expect(page.locator('#cards .dup-group')).toHaveCount(1);
  expect(await titles(page)).toEqual(['A', 'A 사본']);
  await expect(page.locator('#duplicate-rule')).toBeVisible();
  await expect(page.locator('#duplicates-clean')).toBeVisible();
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'bookmarks');

  // 북마크 pressed in 보여 줄 것: back to 모두.
  await page.locator('#show-switch [data-scope="bookmarks"]').click();
  await expect(choices.nth(0)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#section-name')).toHaveText('북마크');
  await expect(page.locator('#duplicate-rule')).toBeHidden();
  // Another view hides the filter.
  await chooseShow(page, 'folders');
  await expect(filter).toBeHidden();
});

test('× clears the words only and the view stays; the accent edge and × only while there are words', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 1000 });
  await openGallery(page, extensionId);
  const search = page.locator('#search');
  const box = page.locator('#search-box');
  const clear = page.locator('#search-clear');
  for (const view of ['all', 'bookmarks', 'folders', 'untagged', 'duplicates', 'tags'] as const) {
    await chooseShow(page, view);
    const heading = await page.locator('#section-name').textContent();
    // No words: no accent edge, no ×, whatever the view.
    await expect(box, view).not.toHaveAttribute('data-results');
    await expect(clear, view).toBeHidden();
    await search.fill('음악');
    await expect(box, view).toHaveAttribute('data-results', '');
    await expect(clear, view).toBeVisible();
    await clear.click();
    await expect(search, view).toHaveValue('');
    await expect(search, view).toBeFocused();
    await expect(page.locator('#section-name'), view).toHaveText(heading!);
    await expect(shownChoice(page), view).toHaveAttribute('data-scope', view === 'untagged' || view === 'duplicates' ? 'bookmarks' : view);
    await expect(box, view).not.toHaveAttribute('data-results');
    await expect(clear, view).toBeHidden();
  }
  // Spaces alone are no words: the view keeps its heading.
  await search.fill('   ');
  await expect(box).not.toHaveAttribute('data-results');
  await expect(clear).toBeHidden();
  await expect(page.locator('#section-name')).toHaveText('태그');
});

test('3,000 bookmarks in folders show in 북마크 in the time thousands may take (5 s)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    const folders: chrome.bookmarks.BookmarkTreeNode[] = [];
    for (let i = 0; i < 30; i += 1) folders.push(await chrome.bookmarks.create({ parentId: '1', title: `폴더 ${i}` }));
    await Promise.all(
      Array.from({ length: 3000 }, (_, i) =>
        chrome.bookmarks.create({ parentId: folders[i % folders.length]!.id, title: `항목 ${i}`, url: `https://site${i}.example/` }),
      ),
    );
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator('#count')).toHaveText('북마크 3,000개');
  // 전체: the bookmark bar's 30 folders, its heading counting every bookmark already (077): what says
  // 북마크 is drawn is its heading and its 3,000 tiles, both within the time.
  await expect(page.locator('#cards .folder-card')).toHaveCount(30);
  await expect(page.locator('#section-count')).toHaveText('3,000');
  const started = Date.now();
  await page.locator('#show-switch [data-scope="bookmarks"]').click();
  await expect(page.locator('#section-name')).toHaveText('북마크');
  await expect(page.locator('#cards .card')).toHaveCount(3000);
  expect(Date.now() - started).toBeLessThan(THOUSANDS_MS);
  await expect(page.locator('#section-count')).toHaveText('3,000');
  await expect(page.locator('#cards .folder-card')).toHaveCount(0);
});

test('태그 shows its view, with nothing else of the others, and no error', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1400, height: 1000 });
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'tags');
  await expect(page.locator('#section-name')).toHaveText('태그');
  await expect(page.locator('#cards :is(.card, .folder-card)')).toHaveCount(0);
  await expect(page.locator('#bookmark-filter')).toBeHidden();
  // A tag coming in from another PC, a search, and back to 전체.
  await setTags(serviceWorker, { 'https://a.example/': ['메모'] });
  await expect(page.locator('#section-count')).toHaveText('1');
  await page.locator('#search').fill('메');
  await page.locator('#search').fill('');
  await chooseShow(page, 'all');
  await expect(page.locator('#section-name')).toHaveText('전체 북마크');
  expect(errors).toEqual([]);
});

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
  await chooseShow(page, 'folders');
  await expect(tile(outside, study)).toBeVisible();
  await drag(tile(outside, study), tile(outside, jazz), 0.95);
  await expect.poll(() => childTitles(serviceWorker, jazz)).toEqual(['J1', '공부']);
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'C', '음악']);
});

test('dragging where the order cannot change says why until the drag ends', async ({ context, extensionId, serviceWorker }) => {
  const { a, study } = await seed(serviceWorker);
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

  // A list of every bookmark on its own (태그 없음): said in the tools' place (they are hidden
  // meanwhile), gone once the drag ends. Not 'search results': there are no search words (078).
  await chooseShow(page, 'untagged');
  await holdDrag(page, tile(page.locator('#cards'), a), async () => {
    await expect(hint).toBeVisible();
    await expect(hint).toHaveText('이 보기에서는 순서를 바꿀 수 없습니다. 폴더로는 옮길 수 있습니다.');
    await expect(tools).toHaveCSS('visibility', 'hidden');
    await hint.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    // Over the tools' place: the tiles do not move.
    const hintBox = (await hint.boundingBox())!;
    const headBox = (await page.locator('.section-head').boundingBox())!;
    expect(hintBox.y + hintBox.height).toBeLessThanOrEqual(headBox.y + headBox.height + 1);
  });
  await expect(hint).toBeHidden();
  await expect(tools).toHaveCSS('visibility', 'visible');
  // 북마크 and 폴더 (078) are lists from all over too, flat: into a folder only, and they say so.
  for (const [view, id] of [
    ['bookmarks', a],
    ['folders', study],
  ] as const) {
    await chooseShow(page, view);
    await holdDrag(page, tile(page.locator('#cards'), id), async () => {
      await expect(hint).toBeVisible();
      await expect(hint).toHaveText('이 보기에서는 순서를 바꿀 수 없습니다. 폴더로는 옮길 수 있습니다.');
    });
    await expect(hint).toBeHidden();
  }
  // Search results, in any view: said so.
  for (const view of ['all', 'bookmarks'] as const) {
    await chooseShow(page, view);
    await page.locator('#search').fill('A');
    await holdDrag(page, tile(page.locator('#cards'), a), async () => {
      await expect(hint, view).toHaveText('검색 결과에서는 순서를 바꿀 수 없습니다. 폴더로는 옮길 수 있습니다.');
    });
    await expect(hint).toBeHidden();
    await page.locator('#search').fill('');
  }
  // An open tag's bookmarks, words finding tags or not: no search results.
  await setTags(serviceWorker, { 'https://a.example/': ['메모'] });
  await chooseShow(page, 'tags');
  await page.locator('#tag-cloud .tag-tile[data-tag-key="메모"]').click();
  for (const words of ['', '메']) {
    await page.locator('#search').fill(words);
    await holdDrag(page, tile(page.locator('#cards'), a), async () => {
      await expect(hint, words).toHaveText('이 보기에서는 순서를 바꿀 수 없습니다. 폴더로는 옮길 수 있습니다.');
    });
    await expect(hint).toBeHidden();
  }
  await page.locator('#search').fill('');

  // The bookmark bar sorted by name: the sort says why.
  await chooseShow(page, 'all');
  await page.locator('#sort').selectOption('name');
  await holdDrag(page, tile(page.locator('#cards'), a), async () => {
    await expect(hint).toHaveText('순서는 ‘북마크 순서’ 정렬에서만 바꿀 수 있습니다.');
  });
  await expect(hint).toBeHidden();
});

test('Escape in the search field clears the words, then goes back to 전체; with neither, a folder window stays open', async ({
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
  await chooseShow(page, 'untagged');
  await search.fill('m1');
  await expect(page.locator('#section-name')).toHaveText('태그 없음 · ‘m1’');

  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(page.locator('#bookmark-filter [aria-checked="true"]')).toHaveAttribute('data-scope', 'untagged');
  await expect(page.locator('#section-name')).toHaveText('태그 없는 북마크');
  await search.press('Escape');
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'all');
  await expect(page.locator('#bookmark-filter')).toBeHidden();
  await expect(page.locator('#section-name')).toHaveText('전체 북마크');
  await expect(page.locator('#search-clear')).toBeHidden();
  await expect(search).toBeFocused();
  // Nothing left to clear: the folder window does not close from the field (as before 059).
  await search.press('Escape');
  await expect(page.locator('#folder-window')).toBeVisible();

  // Spaces alone are no words: the first Escape goes back to 전체 too, from any view.
  const headings = { duplicates: '중복된 북마크', bookmarks: '북마크', folders: '폴더', tags: '태그' };
  for (const view of ['duplicates', 'bookmarks', 'folders', 'tags'] as const) {
    await chooseShow(page, view);
    await search.fill('   ');
    await expect(page.locator('#search-clear')).toBeHidden();
    // The view's heading stays: no words to show results of.
    await expect(page.locator('#section-name'), view).toHaveText(headings[view]);
    await search.press('Escape');
    await expect(search).toHaveValue('');
    await expect(shownChoice(page), view).toHaveAttribute('data-scope', 'all');
    await expect(page.locator('#section-name'), view).toHaveText('전체 북마크');
  }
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
  await chooseShow(page, 'folders');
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
  await chooseShow(page, 'folders');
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

test('보여 줄 것, 북마크’s filter and × speak English too', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('gallery.language', 'en'));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGallery(page, extensionId);
  await expect(page.locator('#show-switch')).toHaveAttribute('aria-label', 'Show');
  expect((await choicesOf(page.locator('#show-switch'))).map(({ label, title, text }) => [label, title, text])).toEqual([
    ['All', 'All', 'All'],
    ['Bookmarks', 'Bookmarks', 'Bookmarks'],
    ['Folders', 'Folders', 'Folders'],
    ['Tags', 'Tags', 'Tags'],
  ]);
  await chooseShow(page, 'bookmarks');
  await expect(page.locator('#section-name')).toHaveText('Bookmarks');
  await expect(page.locator('#bookmark-filter')).toHaveAttribute('aria-label', 'Filter bookmarks');
  // Not 'All' twice (보여 줄 것's All shows above it).
  await expect(page.locator('#bookmark-filter [role="radio"]')).toHaveText(['All bookmarks', 'Untagged', 'Duplicates']);
  await chooseShow(page, 'untagged');
  await expect(page.locator('#section-name')).toHaveText('Bookmarks without tags');
  await page.locator('#search').fill('a');
  await expect(page.locator('#search-clear')).toHaveAttribute('aria-label', 'Clear search');
  await chooseShow(page, 'tags');
  await expect(page.locator('#section-name')).toHaveText('Tags · ‘a’');
});
