// 중복 as the duplicate check (062): each page's bookmarks under a header that says what was compared
// (the address, how many, each bookmark's own address in its title) with 하나만 남기기, the rule under
// the heading, and 모두 정리; tidying up asks first and can be undone, back to the same places.
import type { Locator, Page, Worker } from '@playwright/test';
import { HARDEST_PIXEL, chooseShow, chooseTheme, contrastOver, expect, installModule, placeFolderWindow, test } from './fixtures';
import { solidPng } from './png';

const VIDEO = 'aaaaaaaaaaa';
const PICTURE = 'https://img.example/a.png';

/**
 * Bookmark bar: A, B, A 사본 (A with www. and utm_), 영상 (a YouTube watch link), 음악/[M1, A 음악 (A
 * with #), M2]. Other bookmarks: 짧은 영상 (youtu.be of 영상), A 다른 곳 (A, added last). Two pages
 * with copies: A's four and the video's two.
 */
async function seed(worker: Worker) {
  return worker.evaluate(async (video) => {
    // A little apart, so each has its own time added (최근 추가 orders by it).
    const add = async (parentId: string, title: string, url?: string) => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      return chrome.bookmarks.create(url === undefined ? { parentId, title } : { parentId, title, url });
    };
    const a = await add('1', 'A', 'https://a.example/');
    await add('1', 'B', 'https://b.example/');
    await add('1', 'A 사본', 'https://www.a.example/?utm_source=x');
    await add('1', '영상', `https://www.youtube.com/watch?v=${video}`);
    const music = await add('1', '음악');
    await add(music.id, 'M1', 'https://m1.example/');
    await add(music.id, 'A 음악', 'https://a.example/#top');
    await add(music.id, 'M2', 'https://m2.example/');
    await add('2', '짧은 영상', `https://youtu.be/${video}`);
    await add('2', 'A 다른 곳', 'https://a.example/');
    return { a: a.id, music: music.id };
  }, VIDEO);
}

async function openGallery(page: Page, extensionId: string, width = 1440) {
  await page.setViewportSize({ width, height: 1000 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** Every bookmark as "folder:place:title:address", in Chrome's order. */
function places(worker: Worker): Promise<string[]> {
  return worker.evaluate(async () => {
    const found: string[] = [];
    const visit = (node: chrome.bookmarks.BookmarkTreeNode) => {
      if (node.url !== undefined) found.push(`${node.parentId}:${node.index}:${node.title}:${node.url}`);
      for (const child of node.children ?? []) visit(child);
    };
    for (const root of await chrome.bookmarks.getTree()) visit(root);
    return found;
  });
}

/** The titles of the bookmarks of `url`'s page (any of A's addresses: a.example), in Chrome's order. */
async function titlesOf(worker: Worker, host: string): Promise<string[]> {
  return (await places(worker)).filter((place) => place.includes(host)).map((place) => place.split(':')[2]!);
}

/** What the gallery's list shows, in order: a header as "# address · count", a card by its title; hidden ones marked. */
function listed(page: Page): Promise<string[]> {
  return page.locator('#cards > *').evaluateAll((children) =>
    children.map((child) => {
      const hidden = (child as HTMLElement).hidden ? ' (hidden)' : '';
      if (child.classList.contains('dup-group')) {
        return `# ${child.querySelector('.dup-group-label')!.textContent} · ${child.querySelector('.dup-group-count')!.textContent}${hidden}`;
      }
      return `${child.querySelector('.card-title')?.textContent ?? child.className}${hidden}`;
    }),
  );
}

/** The card titled `title` in the list `scope`. */
function card(scope: Locator, title: string): Locator {
  return scope.locator('.card').filter({ has: scope.page().locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });
}

const header = (page: Page, label: string) => page.locator('#cards .dup-group').filter({ has: page.locator('.dup-group-label', { hasText: label }) });
const A_HEADER = 'a.example';
const VIDEO_HEADER = `YouTube 영상 · ${VIDEO}`;

const SHOWN = ['# a.example · 4개', 'A', 'A 사본', 'A 음악', 'A 다른 곳', `# ${VIDEO_HEADER} · 2개`, '영상', '짧은 영상'];

/** The first header is as wide as the list, on a row of its own above its first tile. */
async function expectHeaderAcross(page: Page) {
  const row = (await page.locator('#cards .dup-group').first().boundingBox())!;
  const list = (await page.locator('#cards').boundingBox())!;
  expect(Math.abs(row.x - list.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(row.width - list.width)).toBeLessThanOrEqual(1);
  const first = (await card(page.locator('#cards'), 'A').boundingBox())!;
  expect(first.y).toBeGreaterThanOrEqual(row.y + row.height);
}

test('중복 shows each page’s bookmarks under a header: the address compared, how many, 하나만 남기기, and the rule above', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const rule = page.locator('#duplicate-rule');
  // The rule shows in 중복 only.
  await expect(rule).toBeHidden();
  await chooseShow(page, 'duplicates');
  await expect(rule).toBeVisible();
  await expect(rule).toHaveText(
    '같은 페이지로 보는 기준: www.·# 뒤·추적 변수(utm_ 등)·변수 순서·빈 경로의 /는 무시하고, 유튜브는 영상 ID로 비교합니다. http와 https, 경로의 대소문자, 변수 값은 구분합니다.',
  );
  // Under the heading, above the tiles.
  const headBox = (await page.locator('.section-head').boundingBox())!;
  const ruleBox = (await rule.boundingBox())!;
  expect(ruleBox.y).toBeGreaterThanOrEqual(headBox.y + headBox.height - 1);
  expect(ruleBox.y + ruleBox.height).toBeLessThanOrEqual((await page.locator('#cards').boundingBox())!.y + 1);

  // Each page's bookmarks under its header, in Chrome's order (the bar's, then the folders', then the
  // other bookmarks'); the count is of tiles only.
  expect(await listed(page)).toEqual(SHOWN);
  await expect(page.locator('#section-count')).toHaveText('6');
  const a = header(page, A_HEADER);
  await expect(a.locator('.dup-group-label')).toHaveText('a.example');
  await expect(a.locator('.dup-group-count')).toHaveText('4개');
  await expect(a.locator('.dup-keep-one')).toHaveText('하나만 남기기');
  await expect(a.locator('.dup-keep-one')).toHaveAttribute('aria-label', '하나만 남기기: a.example');
  // The button's own title says which one it keeps (not the header's addresses).
  await expect(a.locator('.dup-keep-one')).toHaveAttribute('title', '크롬 북마크 순서(북마크바 먼저)로 첫 북마크만 남기고 나머지를 지웁니다.');
  // Its title: each bookmark's own address, one a line.
  await expect(a).toHaveAttribute('title', 'https://a.example/\nhttps://www.a.example/?utm_source=x\nhttps://a.example/#top\nhttps://a.example/');
  await expect(header(page, VIDEO_HEADER)).toHaveAttribute('title', `https://www.youtube.com/watch?v=${VIDEO}\nhttps://youtu.be/${VIDEO}`);
  // Not tiles: no card classes, so the tiles' counts, keys and drags pass them by.
  await expect(page.locator('#cards .dup-group.card, #cards .dup-group .card-title')).toHaveCount(0);
  await expectHeaderAcross(page);

  // In every view, across the whole row.
  for (const view of ['small', 'large', 'list']) {
    await page.locator('#view').selectOption(view);
    await expectHeaderAcross(page);
  }
  await page.locator('#view').selectOption('medium');

  // Sorted: pages where their first bookmark comes, the bookmarks in the sort within (by name, Hangul
  // before Latin).
  await page.locator('#sort').selectOption('name');
  expect(await listed(page)).toEqual([`# ${VIDEO_HEADER} · 2개`, '영상', '짧은 영상', '# a.example · 4개', 'A', 'A 다른 곳', 'A 사본', 'A 음악']);
  await page.locator('#sort').selectOption('recent');
  expect(await listed(page)).toEqual(['# a.example · 4개', 'A 다른 곳', 'A 음악', 'A 사본', 'A', `# ${VIDEO_HEADER} · 2개`, '짧은 영상', '영상']);

  // Not in the other views; 모두 정리 neither.
  for (const scope of ['all', 'bookmarks', 'folders', 'untagged'] as const) {
    await chooseShow(page, scope);
    await expect(rule).toBeHidden();
    await expect(page.locator('#duplicates-clean')).toBeHidden();
    await expect(page.locator('#cards .dup-group')).toHaveCount(0);
  }
});

test('하나만 남기기 keeps the first in Chrome’s order, whatever the sort, and 되돌리기 puts the others back where they were', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  // Tags and a chosen thumbnail of A's page (kept by its address).
  await installModule(serviceWorker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(serviceWorker, 'src/storage/url-key.ts', 'urlKeyModule');
  await serviceWorker.evaluate(async (picture) => {
    const g = globalThis as unknown as {
      storeModule: typeof import('../../src/storage/metadata-store');
      urlKeyModule: typeof import('../../src/storage/url-key');
    };
    const key = await g.urlKeyModule.urlKey('https://a.example/');
    const store = await g.storeModule.MetadataStore.open();
    store.setTags(key, ['메모']);
    await store.flush();
    await chrome.storage.sync.set({ [`th.${key}`]: picture });
  }, PICTURE);
  await context.route('https://img.example/**', (route) => route.fulfill({ contentType: 'image/png', body: solidPng(480, 270) }));
  const before = await places(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  // Sorted by 최근 추가: A 다른 곳 shows first, but A (first in the bookmark bar) is the one kept.
  await page.locator('#sort').selectOption('recent');
  await chooseShow(page, 'duplicates');
  await expect(card(page.locator('#cards'), 'A 다른 곳').locator('.card-tag')).toHaveText(['#메모']);

  const dialog = page.locator('#confirm');
  await header(page, A_HEADER).locator('.dup-keep-one').click();
  await expect(dialog).toBeVisible();
  await expect(page.locator('#confirm-message')).toHaveText('‘a.example’ 중복 4개 중 하나만 남기고 3개를 지울까요?');
  // Cancelled: nothing changes.
  await page.locator('#confirm .confirm-cancel').click();
  await expect(dialog).toBeHidden();
  expect(await places(serviceWorker)).toEqual(before);

  await header(page, A_HEADER).locator('.dup-keep-one').click();
  await page.locator('#confirm .confirm-delete').click();
  await expect.poll(() => titlesOf(serviceWorker, 'a.example')).toEqual(['A']);
  // The other page is untouched; A's page is no longer in 중복.
  expect(await titlesOf(serviceWorker, VIDEO)).toEqual(['영상', '짧은 영상']);
  await expect.poll(() => listed(page)).toEqual([`# ${VIDEO_HEADER} · 2개`, '짧은 영상', '영상']);
  // One message, with 되돌리기.
  const status = page.locator('#status');
  await expect(status).toContainText('중복 3개를 지웠습니다.');
  await expect(status.locator('.gallery-status-action')).toHaveText('되돌리기');
  // The bookmark kept is not in 중복 any more: focus goes on to the next page's 하나만 남기기.
  await expect(header(page, VIDEO_HEADER).locator('.dup-keep-one')).toBeFocused();

  await status.locator('.gallery-status-action').click();
  await expect(status).toHaveText('되돌렸습니다.');
  // Each one back in its folder, at its place.
  await expect.poll(() => places(serviceWorker)).toEqual(before);
  await expect(header(page, A_HEADER).locator('.dup-group-count')).toHaveText('4개');

  // Again, then the kept bookmark has the page's tags and chosen thumbnail (kept by its address).
  await header(page, A_HEADER).locator('.dup-keep-one').click();
  await page.locator('#confirm .confirm-delete').click();
  await expect.poll(() => titlesOf(serviceWorker, 'a.example')).toEqual(['A']);
  await chooseShow(page, 'all');
  const kept = card(page.locator('#cards'), 'A');
  await expect(kept.locator('.card-tag')).toHaveText(['#메모']);
  await expect(kept.locator('.card-image')).toHaveAttribute('src', PICTURE);
});

test('모두 정리 tidies every page whatever the search shows, and a search in 중복 hides the headers with nothing shown', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const before = await places(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const clean = page.locator('#duplicates-clean');
  await expect(clean).toBeHidden();
  await chooseShow(page, 'duplicates');
  await expect(clean).toBeVisible();
  await expect(clean).toHaveText('모두 정리');
  await expect(clean).toHaveAttribute('title', '중복마다 하나만 남기고 나머지를 지웁니다.');

  // A search: only the pages with a tile shown keep their header; the order stays; the count is of tiles.
  const search = page.locator('#search');
  await search.fill('사본');
  await expect(page.locator('#section-count')).toHaveText('1');
  expect(await listed(page)).toEqual([
    '# a.example · 4개',
    'A (hidden)',
    'A 사본',
    'A 음악 (hidden)',
    'A 다른 곳 (hidden)',
    `# ${VIDEO_HEADER} · 2개 (hidden)`,
    '영상 (hidden)',
    '짧은 영상 (hidden)',
  ]);
  // 하나만 남기기 is for the whole page (its 4), not only what the search shows.
  await header(page, A_HEADER).locator('.dup-keep-one').click();
  await expect(page.locator('#confirm-message')).toHaveText('‘a.example’ 중복 4개 중 하나만 남기고 3개를 지울까요?');
  await page.keyboard.press('Escape');
  await expect(page.locator('#confirm')).toBeHidden();
  await search.fill('영상');
  await expect(page.locator('#section-count')).toHaveText('2');
  expect(await listed(page)).toEqual([
    '# a.example · 4개 (hidden)',
    'A (hidden)',
    'A 사본 (hidden)',
    'A 음악 (hidden)',
    'A 다른 곳 (hidden)',
    `# ${VIDEO_HEADER} · 2개`,
    '영상',
    '짧은 영상',
  ]);

  // 모두 정리, while searching: every page of 중복.
  await clean.click();
  await expect(page.locator('#confirm-message')).toHaveText('2곳의 중복에서 하나씩만 남기고 4개를 지울까요?');
  await page.locator('#confirm .confirm-delete').click();
  await expect.poll(() => titlesOf(serviceWorker, 'a.example')).toEqual(['A']);
  expect(await titlesOf(serviceWorker, VIDEO)).toEqual(['영상']);
  await expect(page.locator('#cards .cards-empty')).toHaveText('중복된 북마크가 없습니다.');
  await expect(page.locator('#cards .dup-group')).toHaveCount(0);
  await expect(clean).toBeHidden();
  await expect(page.locator('#search')).toBeFocused();
  const status = page.locator('#status');
  await expect(status).toContainText('중복 4개를 지웠습니다.');

  // One 되돌리기 for all: each back in its folder, at its place.
  await status.locator('.gallery-status-action').click();
  await expect(status).toHaveText('되돌렸습니다.');
  await expect.poll(() => places(serviceWorker)).toEqual(before);
  await search.fill('');
  await expect.poll(() => listed(page)).toEqual(SHOWN);
  await expect(clean).toBeVisible();
});

test('the keyboard reaches the headers’ buttons and 모두 정리 by Tab, the arrow keys pass the headers by, and focus goes on after tidying', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  // With the dock (the tiles' own buttons hide): Tab goes from tile to tile.
  await openGallery(page, extensionId);
  await chooseShow(page, 'duplicates');
  const list = page.locator('#cards');
  const link = (title: string) => card(list, title).locator('.card-link');

  // Tab: from the last tile of a page to the next page's 하나만 남기기, and Shift+Tab back.
  await link('A 다른 곳').focus();
  await page.keyboard.press('Tab');
  await expect(header(page, VIDEO_HEADER).locator('.dup-keep-one')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(link('영상')).toBeFocused();
  await link('A').focus();
  await page.keyboard.press('Shift+Tab');
  await expect(header(page, A_HEADER).locator('.dup-keep-one')).toBeFocused();
  // 모두 정리 is among the section's tools.
  await page.locator('#new-folder').focus();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#duplicates-clean')).toBeFocused();

  // The arrow keys go from tile to tile, over the headers.
  await link('A 다른 곳').focus();
  await page.keyboard.press('ArrowRight');
  await expect(link('영상')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(link('A 다른 곳')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#cards .dup-group :focus')).toHaveCount(0);
  await expect(card(list, '영상').or(card(list, '짧은 영상')).locator('.card-link:focus')).toHaveCount(1);
  await page.keyboard.press('ArrowUp');
  const backUp = await page.evaluate(() => document.activeElement?.closest('.card')?.querySelector('.card-title')?.textContent);
  expect(['A', 'A 사본', 'A 음악', 'A 다른 곳']).toContain(backUp);
  await page.keyboard.press('End');
  await expect(link('짧은 영상')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(link('A')).toBeFocused();

  // 하나만 남기기 from the keyboard: the kept bookmark leaves 중복, so focus goes on to the 하나만 남기기
  // nearest its place (no page after the last: the one before).
  await header(page, VIDEO_HEADER).locator('.dup-keep-one').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#confirm')).toBeVisible();
  await expect(page.locator('#confirm .confirm-cancel')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect.poll(() => titlesOf(serviceWorker, VIDEO)).toEqual(['영상']);
  await expect(header(page, A_HEADER).locator('.dup-keep-one')).toBeFocused();

  // 모두 정리 from the keyboard, with one page left: asked about by its address, then the search field.
  await page.locator('#duplicates-clean').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#confirm-message')).toHaveText('‘a.example’ 중복 4개 중 하나만 남기고 3개를 지울까요?');
  await page.locator('#confirm .confirm-delete').click();
  await expect(page.locator('#cards .cards-empty')).toHaveText('중복된 북마크가 없습니다.');
  await expect(page.locator('#search')).toBeFocused();
});

test('tiles under the headers are chosen, dropped into a folder window as before; folder windows have no headers', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.setViewportSize({ width: 1440, height: 1200 });
  // The folder window below the gallery's tiles, so both are in reach.
  await placeFolderWindow(page, { x: 40, y: 820, width: 900, height: 360 });
  const list = page.locator('#cards');
  await list.locator(`.folder-card[data-folder-id="${music}"] .folder-open`).dblclick();
  const inside = page.locator('#folder-cards');
  await expect(card(inside, 'A 음악')).toBeVisible();
  await chooseShow(page, 'duplicates');
  // The window's own tiles: no headers, no pages.
  await expect(inside.locator('.dup-group')).toHaveCount(0);
  await expect(inside.locator('.card[data-group]')).toHaveCount(0);
  await expect(list.locator('.dup-group')).toHaveCount(2);

  // A press chooses a tile (the dock shows it); a press on a header, outside its button, lets it go.
  await card(list, 'A 사본').locator('.card-thumb').click();
  await expect(page.locator('#dock-title')).toHaveText('A 사본');
  await header(page, A_HEADER).locator('.dup-group-label').click();
  await expect(page.locator('#dock-item')).toBeHidden();

  // Dragged into the window's folder: it moves there, and stays under its page's header.
  const box = (await card(inside, 'M2').boundingBox())!;
  await card(list, 'A 사본').dragTo(card(inside, 'M2'), { targetPosition: { x: box.width * 0.8, y: box.height / 2 } });
  await expect
    .poll(() => serviceWorker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), music))
    .toEqual(['M1', 'A 음악', 'M2', 'A 사본']);
  await expect.poll(() => listed(page)).toEqual(['# a.example · 4개', 'A', 'A 음악', 'A 사본', 'A 다른 곳', `# ${VIDEO_HEADER} · 2개`, '영상', '짧은 영상']);
  await expect(inside.locator('.dup-group')).toHaveCount(0);
});

test('중복’s rule, headers, buttons, questions and messages in English', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('gallery.language', 'en'));
  await openGallery(page, extensionId);
  await chooseShow(page, 'duplicates');
  await expect(page.locator('#section-name')).toHaveText('Duplicate bookmarks');
  await expect(page.locator('#duplicate-rule')).toHaveText(
    'Counted as the same page: addresses that differ only in www., anything after #, tracking parameters (utm_ and the like), parameter order or the / of an empty path, and YouTube links to the same video. http and https, letter case in the path and parameter values count as different.',
  );
  // 모두 정리 is one more tool: the heading keeps its title and count (the tools go below it).
  const title = page.locator('#section-title');
  expect(await title.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  const video = page.locator('#cards .dup-group').filter({ hasText: `YouTube video · ${VIDEO}` });
  await expect(video.locator('.dup-group-count')).toHaveText('2 bookmarks');
  await expect(video.locator('.dup-keep-one')).toHaveText('Keep one');
  await expect(video.locator('.dup-keep-one')).toHaveAttribute('aria-label', `Keep one: YouTube video · ${VIDEO}`);
  await expect(video.locator('.dup-keep-one')).toHaveAttribute('title', 'Keeps the first bookmark in Chrome’s order (the bookmark bar first) and deletes the others.');
  const clean = page.locator('#duplicates-clean');
  await expect(clean).toHaveText('Clean up all');
  await expect(clean).toHaveAttribute('title', 'Keeps one bookmark of each duplicated page and deletes the others.');

  await page.locator('#cards .dup-group').filter({ hasText: 'a.example' }).locator('.dup-keep-one').click();
  await expect(page.locator('#confirm-message')).toHaveText('Keep one of the 4 bookmarks of “a.example” and delete 3?');
  await page.keyboard.press('Escape');
  await clean.click();
  await expect(page.locator('#confirm-message')).toHaveText('Keep one bookmark of each of the 2 duplicated pages and delete 4?');
  await page.locator('#confirm .confirm-delete').click();
  const status = page.locator('#status');
  await expect(status).toContainText('Deleted 4 duplicates.');
  await expect(status.locator('.gallery-status-action')).toHaveText('Undo');
  await expect(page.locator('#cards .cards-empty')).toHaveText('No duplicate bookmarks.');
});

test('tidying works on the bookmarks as they are when confirmed: a page always keeps one, and a press while it runs does nothing', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const ids = await serviceWorker.evaluate(async () => {
    const made: Record<string, string> = {};
    for (const [parentId, title, url] of [
      ['1', 'K1', 'https://k.example/'],
      ['1', 'K2', 'https://www.k.example/'],
      ['2', 'K3', 'https://k.example/#x'],
      ['1', 'Q1', 'https://q.example/'],
      ['2', 'Q2', 'https://q.example/?utm_source=1'],
      ['2', 'Q3', 'https://q.example/#y'],
    ] as const) {
      made[title] = (await chrome.bookmarks.create({ parentId, title, url })).id;
    }
    return made;
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'duplicates');
  const status = page.locator('#status');
  const confirm = page.locator('#confirm .confirm-delete');

  // The one to keep is deleted elsewhere while the question is open: the next one is kept instead.
  await header(page, 'k.example').locator('.dup-keep-one').click();
  await expect(page.locator('#confirm-message')).toHaveText('‘k.example’ 중복 3개 중 하나만 남기고 2개를 지울까요?');
  await serviceWorker.evaluate((id) => chrome.bookmarks.remove(id), ids.K1!);
  await expect(header(page, 'k.example').locator('.dup-group-count')).toHaveText('2개');
  await confirm.click();
  await expect.poll(() => titlesOf(serviceWorker, 'k.example')).toEqual(['K2']);
  await expect(status).toContainText('중복 1개를 지웠습니다.');

  // One to delete is deleted elsewhere meanwhile: passed by, the others are deleted.
  await header(page, 'q.example').locator('.dup-keep-one').click();
  await serviceWorker.evaluate((id) => chrome.bookmarks.remove(id), ids.Q2!);
  await confirm.click();
  await expect.poll(() => titlesOf(serviceWorker, 'q.example')).toEqual(['Q1']);
  await expect(status).toContainText('중복 1개를 지웠습니다.');
  await expect(status).not.toHaveClass(/gallery-status--error/);

  // While a tidy-up runs (its deletes held here until let go), another press asks nothing and does nothing.
  await serviceWorker.evaluate(async () => {
    await chrome.bookmarks.create({ parentId: '1', title: 'K4', url: 'https://k.example/' });
    await chrome.bookmarks.create({ parentId: '1', title: 'Q4', url: 'https://q.example/' });
  });
  await expect(page.locator('#cards .dup-group')).toHaveCount(2);
  await page.evaluate(() => {
    const remove = chrome.bookmarks.remove.bind(chrome.bookmarks) as (id: string) => Promise<void>;
    const letGo = new Promise<void>((resolve) => Object.assign(window, { letDeletesGo: resolve }));
    (chrome.bookmarks as unknown as { remove: unknown }).remove = async (id: string) => {
      await letGo;
      return remove(id);
    };
  });
  await header(page, 'k.example').locator('.dup-keep-one').click();
  await confirm.click();
  await header(page, 'q.example').locator('.dup-keep-one').click();
  await page.locator('#duplicates-clean').click();
  await expect(page.locator('#confirm')).toBeHidden();
  await page.evaluate(() => (window as unknown as { letDeletesGo: () => void }).letDeletesGo());
  await expect.poll(() => titlesOf(serviceWorker, 'k.example')).toEqual(['K2']);
  // The first one's message, with its 되돌리기, is the one shown; the other page is untouched.
  await expect(status).toContainText('중복 1개를 지웠습니다.');
  expect(await titlesOf(serviceWorker, 'q.example')).toEqual(['Q1', 'Q4']);
  await status.locator('.gallery-status-action').click();
  await expect.poll(() => titlesOf(serviceWorker, 'k.example')).toEqual(['K2', 'K4']);
});

test('a tidy-up that cannot delete one says so in the warning color, its 되돌리기 readable on it in both themes (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'duplicates');
  // The first delete is done, the next one refused by Chrome: the bookmark stays.
  await page.evaluate(() => {
    const remove = chrome.bookmarks.remove.bind(chrome.bookmarks) as (id: string) => Promise<void>;
    let deletes = 0;
    (chrome.bookmarks as unknown as { remove: unknown }).remove = (id: string) => (++deletes === 1 ? remove(id) : Promise.reject(new Error('막힘')));
  });
  await page.locator('#duplicates-clean').click();
  await page.locator('#confirm .confirm-delete').click();
  const status = page.locator('#status');
  await expect(status).toContainText('지우지 못했습니다: 막힘');
  await expect(status).toHaveClass(/gallery-status--error/);
  // The only way back from the one done: its words read at 4.5:1 or more on the toast.
  const undo = status.locator('.gallery-status-action');
  await expect(undo).toHaveText('되돌리기');
  expect(await contrastOver(undo, HARDEST_PIXEL.dark)).toBeGreaterThanOrEqual(4.5);
  await chooseTheme(page, 'light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await contrastOver(undo, HARDEST_PIXEL.light)).toBeGreaterThanOrEqual(4.5);
});
