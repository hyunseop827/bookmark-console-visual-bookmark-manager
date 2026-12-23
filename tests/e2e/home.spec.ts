// The console home (040): clock and status, the search pill with 보여 줄 것 beside it (078; the search
// pill's menu from 059, the rail's categories before), the tag wheel, the section heading, the dock and
// the key guide.
import type { Locator, Page, Worker } from '@playwright/test';
import { HARDEST_PIXEL, chooseBackdrop, chooseShow, chooseTheme, contrastOver, expect, grantPreviews, installModule, placeFolderWindow, shownChoice, test } from './fixtures';

async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    // A little apart, so each bookmark has its own time added (최근 추가 orders by it).
    const add = async (title: string, url: string, parentId = '1') => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      return chrome.bookmarks.create({ parentId, title, url });
    };
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    const inner = await chrome.bookmarks.create({ parentId: music.id, title: '재즈 모음' });
    await add('재즈 라디오', 'https://www.youtube.com/watch?v=aaaaaaaaaaa', inner.id);
    await add('A', 'https://a.example/');
    await add('영상', 'https://www.youtube.com/watch?v=bbbbbbbbbbb');
    await add('B', 'https://b.example/');
    return { music: music.id, inner: inner.id };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.setViewportSize({ width: 1440, height: 1000 });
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

const titles = (page: Page) => page.locator('#cards :is(.card, .folder-card):not([hidden]) .card-title').allTextContents();

/** The system's color `name` (Highlight, ButtonFace…) on `page` now, written as getComputedStyle writes colors. */
function systemColor(page: Page, name: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('span');
    probe.style.forcedColorAdjust = 'none';
    probe.style.color = name;
    document.body.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  }, name);
}

test('the header shows only the time, large, and the date under it, in the text color, then one 설정 button', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator('#clock')).toHaveText(/\d{1,2}:\d{2}/);
  await expect(page.locator('#clock-date')).toHaveText(/\d+월 \d+일 .요일/);
  // The sync line shows only when something is wrong (051); the count is for screen readers only.
  await expect(page.locator('.home-sync')).toBeHidden();
  await expect(page.locator('#count')).toHaveText('북마크 4개');
  await expect(page.locator('#count')).toHaveClass(/visually-hidden/);
  await expect(page.locator('#stat-folders, #stat-tags, #stat-storage')).toHaveCount(0);
  // At the top right (055): the time large and thin, 오후 small before it (Korean order), the date on
  // a line under it; time and date in one color (white in the dark theme), no box behind.
  await expect(page.locator('.gallery-tools #clock')).toHaveCount(1);
  expect(await page.locator('#clock').evaluate((clock) => parseFloat(getComputedStyle(clock).fontSize))).toBeGreaterThanOrEqual(28);
  expect(await page.locator('#clock').evaluate((clock) => Number(getComputedStyle(clock).fontWeight))).toBeLessThanOrEqual(300);
  await expect(page.locator('#clock > span')).toHaveCount(2);
  await expect(page.locator('#clock > .home-clock-period')).toHaveText(/^오[전후]$/);
  expect(await page.locator('#clock > span').evaluateAll((spans) => spans.map((span) => span.className))).toEqual(['home-clock-period', 'home-clock-digits']);
  expect(await page.locator('#clock .home-clock-period').evaluate((period) => parseFloat(getComputedStyle(period).fontSize))).toBeLessThan(16);
  const timeBox = (await page.locator('#clock').boundingBox())!;
  const dateBox = (await page.locator('#clock-date').boundingBox())!;
  expect(dateBox.y).toBeGreaterThanOrEqual(timeBox.y + timeBox.height - 1);
  const colors = await page.evaluate(() => [getComputedStyle(document.getElementById('clock')!).color, getComputedStyle(document.getElementById('clock-date')!).color]);
  expect(colors[0]).toBe(colors[1]);
  expect(colors[0]).toBe('rgb(238, 241, 255)');
  expect(await page.locator('.home-status').evaluate((status) => getComputedStyle(status).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  const clock = (await page.locator('#clock').boundingBox())!;
  const searchBox = (await page.locator('.gallery-search-box').boundingBox())!;
  expect(clock.x).toBeGreaterThan(searchBox.x + searchBox.width);
  // Large in a narrow window too.
  await page.setViewportSize({ width: 600, height: 900 });
  expect(await page.locator('#clock').evaluate((element) => parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(28);
  await page.setViewportSize({ width: 1440, height: 1000 });
  // A faint line between the clock and the 설정 button.
  const box = page.locator('.gallery-tools .palette-box');
  await expect(box).toHaveCSS('border-left-width', '1px');
  expect((await box.boundingBox())!.x).toBeGreaterThan(Math.max(timeBox.x + timeBox.width, dateBox.x + dateBox.width));
  // Then one 설정 button: no 단축키 button of its own in the header (it is in the settings).
  await expect(page.locator('.gallery-tools > .tool-button, .gallery-tools .palette-box > .tool-button')).toHaveText(['설정']);
  await expect(page.locator('#shortcuts-button')).toBeHidden();
});

test('tiles keep their size: in the gallery up to 1.25 times to fill the row, in a smaller folder window one width, fewer to a row', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  await serviceWorker.evaluate(async (music) => {
    for (const title of ['P1', 'P2', 'P3', 'P4', 'P5']) await chrome.bookmarks.create({ parentId: music, title, url: `https://${title}.example/` });
    // Enough tiles for a full first row at every width.
    for (let i = 0; i < 16; i += 1) await chrome.bookmarks.create({ parentId: '1', title: `T${i}`, url: `https://t${i}.example/` });
  }, music);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const width = (selector: string) => page.locator(selector).first().evaluate((tile) => tile.getBoundingClientRect().width);
  for (const [view, size] of [
    ['small', 150],
    ['medium', 190],
    ['large', 240],
  ] as const) {
    await page.locator('#view').selectOption(view);
    for (const viewport of [1001, 1280, 1366, 1440, 1700, 1920]) {
      await page.setViewportSize({ width: viewport, height: 1000 });
      // In the gallery a tile may grow up to 1.25 times to fill the row (052), never past it nor below.
      await expect.poll(async () => {
        const tile = await width('#cards .card');
        return tile >= size && tile <= size * 1.25 + 0.5;
      }).toBe(true);
      // What the first row leaves at its end, beside the dock, is less than a tile.
      const left = await page.locator('#cards').evaluate((list) => {
        const tiles = [...list.querySelectorAll<HTMLElement>(':scope > .card, :scope > .folder-card')];
        const top = tiles[0]!.getBoundingClientRect().top;
        const right = Math.max(...tiles.filter((tile) => Math.abs(tile.getBoundingClientRect().top - top) < 2).map((tile) => tile.getBoundingClientRect().right));
        const style = getComputedStyle(list);
        return list.getBoundingClientRect().right - parseFloat(style.paddingRight) - right;
      });
      expect(left).toBeLessThan(size);
    }
  }
  await page.locator('#view').selectOption('medium');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator('#cards .folder-open').dblclick();
  const columns = () => page.locator('#folder-cards').evaluate((list) => getComputedStyle(list).gridTemplateColumns.split(' ').length);
  await expect.poll(() => width('#folder-cards .card')).toBe(190);
  const before = await columns();
  // The folder window made smaller from its corner: its tiles keep their width, fewer to a row.
  const box = (await page.locator('#folder-window').boundingBox())!;
  await page.mouse.move(box.x + box.width - 3, box.y + box.height - 3);
  await page.mouse.down();
  await page.mouse.move(box.x + 420, box.y + box.height - 3, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => width('#folder-cards .card')).toBe(190);
  expect(await columns()).toBeLessThan(before);
});

test('보여 줄 것 beside the search pill shows the bookmark bar, every folder, and in 북마크 those without tags and the copies', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const shown = shownChoice(page);
  const filtered = page.locator('#bookmark-filter [aria-checked="true"]');
  // Right of the search pill since 078 (in it, as a menu, from 059), where it always shows; the rail
  // has no categories.
  await expect(page.locator('#scope')).toHaveCount(0);
  await expect(page.locator('#show-switch [role="radio"]')).toHaveText(['전체', '북마크', '폴더', '태그']);
  await expect(page.locator('#tag-bar .rail-category')).toHaveCount(0);
  await expect(shown).toHaveAttribute('data-scope', 'all');
  await expect(page.locator('#section-name')).toHaveText('전체 북마크');
  expect(await titles(page)).toEqual(['음악', 'A', '영상', 'B']);
  // No words: no accent edge, no ×.
  await expect(page.locator('#search-box')).not.toHaveAttribute('data-results');
  await expect(page.locator('#search-clear')).toBeHidden();
  await expect(page.locator('#bookmark-filter')).toBeHidden();

  await chooseShow(page, 'folders');
  await expect(page.locator('#section-name')).toHaveText('폴더');
  await expect(shown).toHaveAttribute('data-scope', 'folders');
  // The view shows in 보여 줄 것 (078): the field has its accent edge and × only for words.
  await expect(page.locator('#search-box')).not.toHaveAttribute('data-results');
  await expect(page.locator('#search-clear')).toBeHidden();
  await expect(page.locator('#bookmark-filter')).toBeHidden();
  // Every folder below the root: the bookmark bar's folder and the one inside it, and the others; not
  // the bookmark bar itself, which is the outer view (054).
  await expect.poll(() => titles(page)).toContain('재즈 모음');
  expect(await titles(page)).toEqual(expect.arrayContaining(['음악', '재즈 모음']));
  expect(await titles(page)).not.toContain('북마크바');
  await expect(page.locator('#section-count')).toHaveText(String(await page.locator('#cards .folder-card').count()));
  // 최근 추가 is not a view (050): the sort menu orders by it.
  await expect(page.locator('#show-switch [role="radio"]', { hasText: '최근 추가' })).toHaveCount(0);
  await expect(page.locator('#cards')).not.toHaveAttribute('data-folder-id');

  // Words search within the view (059): folders by their name and the folders above them.
  await page.locator('#search').fill('재즈');
  await expect(page.locator('#search-box')).toHaveAttribute('data-results', '');
  await expect(page.locator('#search-clear')).toBeVisible();
  // No line above the heading names the kind (054): the heading says it.
  await expect(page.locator('#section-crumb')).toHaveCount(0);
  await expect(page.locator('#section-name')).toHaveText('폴더 · ‘재즈’');
  await expect.poll(() => titles(page)).toEqual(['재즈 모음']);
  await expect(page.locator('#section-count')).toHaveText('1');
  await page.locator('#search').fill('음악');
  // 재즈 모음 is in 음악, so it matches by the folder above it; the best match (the name) first.
  await expect.poll(() => titles(page)).toEqual(['음악', '재즈 모음']);
  // "#" words look in tags, which folders have none of.
  await page.locator('#search').fill('#음악');
  await expect.poll(() => titles(page)).toEqual([]);
  // It was folders that were looked for.
  await expect(page.locator('#no-results')).toHaveText('‘#음악’에 맞는 폴더가 없습니다.');

  // Changing the view keeps the words. 태그 없음 is in 북마크's filter (078): 보여 줄 것 shows 북마크.
  await page.locator('#search').fill('a.example');
  await chooseShow(page, 'untagged');
  await expect(shown).toHaveAttribute('data-scope', 'bookmarks');
  await expect(filtered).toHaveAttribute('data-scope', 'untagged');
  await expect(page.locator('#search')).toHaveValue('a.example');
  await expect(page.locator('#section-name')).toHaveText('태그 없음 · ‘a.example’');
  await expect.poll(() => titles(page)).toEqual(['A']);
  await page.locator('#search').fill('');
  // 태그 없음: every bookmark has none yet; in Chrome's order (the sort chosen), the folder's bookmark first.
  await expect(page.locator('.section-heading')).toHaveText('태그 없는 북마크4');
  expect(await titles(page)).toEqual(['재즈 라디오', 'A', '영상', 'B']);
  // 중복: none share a page yet. Searching an empty view says what it says, not that nothing matched.
  await chooseShow(page, 'duplicates');
  await expect(shown).toHaveAttribute('data-scope', 'bookmarks');
  await expect(filtered).toHaveAttribute('data-scope', 'duplicates');
  await expect(page.locator('#section-name')).toHaveText('중복된 북마크');
  await expect(page.locator('#cards .cards-empty')).toHaveText('중복된 북마크가 없습니다.');
  await page.locator('#search').fill('zzz');
  await expect(page.locator('#section-name')).toHaveText('중복 · ‘zzz’');
  await expect(page.locator('#cards .cards-empty')).toHaveText('중복된 북마크가 없습니다.');
  await expect(page.locator('#no-results')).toBeHidden();

  // × clears the words only (078): the view stays, with focus in the field.
  await page.locator('#search-clear').click();
  await expect(page.locator('#search')).toHaveValue('');
  await expect(page.locator('#search')).toBeFocused();
  await expect(filtered).toHaveAttribute('data-scope', 'duplicates');
  await expect(page.locator('#section-name')).toHaveText('중복된 북마크');
  await expect(page.locator('#search-clear')).toBeHidden();
  await expect(page.locator('#search-box')).not.toHaveAttribute('data-results');
  // 전체 comes back to the bookmark bar, which takes drops.
  await chooseShow(page, 'all');
  await expect(page.locator('#bookmark-filter')).toBeHidden();
  expect(await titles(page)).toEqual(['음악', 'A', '영상', 'B']);
  await expect(page.locator('#cards')).toHaveAttribute('data-folder-id', '1');
});

test('the tag wheel shows four tags and turns with its arrows, the mouse wheel and the keyboard', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  // Six tags, most used first: t1 (3), then t2..t6 by name.
  await setTags(serviceWorker, {
    'https://a.example/': ['t1', 't2', 't3'],
    'https://b.example/': ['t1', 't4', 't5'],
    'https://www.youtube.com/watch?v=bbbbbbbbbbb': ['t1', 't6'],
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const shown = () => page.locator('#tag-bar .tag-chip:not([hidden]) .tag-chip-name').allTextContents();
  await expect.poll(shown).toEqual(['#t1', '#t2', '#t3', '#t4']);
  await expect(page.locator('#tag-bar .tag-chip')).toHaveCount(6);
  await expect(page.locator('.tag-wheel')).toHaveAttribute('aria-label', '태그 6개');

  await page.locator('.tag-wheel-turn[data-turn="1"]').click();
  expect(await shown()).toEqual(['#t2', '#t3', '#t4', '#t5']);
  // Focus stays on the button pressed.
  await expect(page.locator('.tag-wheel-turn[data-turn="1"]')).toBeFocused();
  await page.locator('.tag-wheel-turn[data-turn="-1"]').click();
  await page.locator('.tag-wheel-turn[data-turn="-1"]').click();
  // Round: the last comes in at the start.
  expect(await shown()).toEqual(['#t6', '#t1', '#t2', '#t3']);

  // The mouse wheel over it.
  await page.locator('.tag-wheel-window').hover();
  await page.mouse.wheel(0, 100);
  await expect.poll(shown).toEqual(['#t1', '#t2', '#t3', '#t4']);

  // The keyboard: moving past the shown tags turns the wheel to the tag moved to.
  await page.locator('#tag-bar .tag-chip', { hasText: '#t4' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#tag-bar .tag-chip', { hasText: '#t5' })).toBeFocused();
  expect(await shown()).toEqual(['#t2', '#t3', '#t4', '#t5']);
  await page.keyboard.press('End');
  await expect(page.locator('#tag-bar .tag-chip', { hasText: '#t6' })).toBeFocused();
  // Home goes to the first tag (no categories before the tags since 059), the wheel turning to it, and
  // Enter presses it: its bookmarks show, the heading says the tag.
  await page.keyboard.press('Home');
  await expect(page.locator('#tag-bar .tag-chip', { hasText: '#t1' })).toBeFocused();
  // The wheel showed t3..t6; t1 is one step on (round), so it comes in at the end.
  expect(await shown()).toEqual(['#t4', '#t5', '#t6', '#t1']);
  await page.keyboard.press('Enter');
  await expect(page.locator('#section-name')).toHaveText('#t1');
  await expect(page.locator('#section-count')).toHaveText('3');
});

test('the dock shows the library, then the tile chosen, and its buttons press the tile’s own', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, { 'https://a.example/': ['메모'] });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const dock = page.locator('#dock');
  await expect(dock.locator('#dock-library')).toBeVisible();
  // With nothing chosen, only a faint icon (051): no numbers, no words to see (the hint is for screen readers).
  await expect(dock.locator('.dock-stats')).toHaveCount(0);
  await expect(dock.locator('.dock-empty')).toBeVisible();
  await expect(dock.locator('.dock-kind:visible')).toHaveCount(0);
  await expect(dock.locator('.dock-hint')).toHaveClass(/visually-hidden/);

  // A press on a bookmark chooses it (the pointer resting on it does not).
  const a = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  await a.hover();
  await expect(dock.locator('#dock-library')).toBeVisible();
  await a.locator('.card-link').click();
  await expect(dock.locator('#dock-item')).toBeVisible();
  await expect(dock.locator('#dock-library')).toBeHidden();
  await expect(dock.locator('#dock-kind')).toHaveText('북마크');
  await expect(dock.locator('#dock-title')).toHaveText('A');
  await expect(dock.locator('#dock-sub')).toHaveText('a.example');
  // Right in the bookmark bar, which is the outer view (054): no path.
  await expect(dock.locator('#dock-path')).toBeHidden();
  await expect(dock.locator('.dock-tag')).toHaveText(['#메모']);
  await expect(dock.locator('.dock-preview .card-initial')).toHaveText('A');
  await expect(dock.locator('.dock-action > span')).toHaveText(['새 탭에서 열기', '이름 바꾸기', '태그', '썸네일 바꾸기', '폴더로 옮기기', '지우기']);

  // 이름 바꾸기 opens the tile's own name field.
  await dock.locator('.dock-action', { hasText: '이름 바꾸기' }).click();
  await expect(a.locator('.card-rename-input')).toBeFocused();
  await page.keyboard.press('Escape');

  // Focus chooses too: a YouTube video, then a folder (whose buttons are its own).
  await page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: '영상' }) }).locator('.card-link').focus();
  await expect(dock.locator('#dock-kind')).toHaveText('유튜브 영상');
  await page.locator('#cards .folder-open').focus();
  await expect(dock.locator('#dock-kind')).toHaveText('폴더');
  await expect(dock.locator('#dock-title')).toHaveText('음악');
  await expect(dock.locator('#dock-sub')).toHaveText('폴더 1');
  // Its path, from the top like a bookmark's: none right in the bookmark bar.
  await expect(dock.locator('#dock-path')).toBeHidden();
  await expect(dock.locator('.dock-action > span')).toHaveText(['열기', '이름 바꾸기', '폴더 설정', '폴더로 옮기기', '지우기']);
  await dock.locator('.dock-action', { hasText: /^열기/ }).click();
  await expect(page.locator('#folder-window')).toBeVisible();
  // The dock stays where it was beside the folder panel (043), and a tile of the panel shows in it.
  await expect(dock).toBeVisible();
  const panelBox = (await page.locator('#folder-window').boundingBox())!;
  const dockBox = (await dock.boundingBox())!;
  expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(dockBox.x);
  expect(Math.round(dockBox.x + dockBox.width)).toBe(1440 - 48);
  // Opened from the dock (as from the keyboard), focus went to the panel's first tile, which is chosen.
  await expect(page.locator('#folder-cards .folder-card .folder-open')).toBeFocused();
  await expect(page.locator('#folder-cards .folder-card')).toHaveClass(/tile--selected/);
  await expect(dock.locator('#dock-kind')).toHaveText('폴더');
  await expect(dock.locator('#dock-title')).toHaveText('재즈 모음');
  await expect(dock.locator('#dock-path')).toHaveText('음악');
  // Its 열기 opens it in the panel.
  await dock.locator('.dock-action', { hasText: /^열기/ }).click();
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('재즈 모음');
  await page.locator('#folder-cards .card .card-link').click();
  await expect(dock.locator('#dock-title')).toHaveText('재즈 라디오');
  await expect(dock.locator('#dock-kind')).toHaveText('유튜브 영상');
  // Its own bar is not shown: the dock's buttons stand for it there too.
  await page.locator('#folder-cards .card').hover();
  await expect(page.locator('#folder-cards .card .card-actions')).toBeHidden();
  // A press on the dock does not close the panel.
  await dock.locator('#dock-title').click();
  await expect(page.locator('#folder-window')).toBeVisible();
});

test('the chosen tile stands out: lifted with a ring, the others of its list dim', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openGallery(page, extensionId);
  const a = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  const b = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^B$/ }) });
  const look = (tile: typeof a) =>
    tile.evaluate((element) => ({ transform: getComputedStyle(element).transform, opacity: getComputedStyle(element).opacity }));
  // Once the tiles came in.
  await expect.poll(() => look(b)).toEqual({ transform: 'none', opacity: '1' });
  await a.locator('.card-link').click();
  await page.mouse.move(5, 990);
  await expect(a).toHaveClass(/tile--selected/);
  await expect.poll(async () => (await look(a)).transform).not.toBe('none');
  await expect.poll(async () => (await look(b)).opacity).toBe('0.72');
  // Polled: the ring comes in with the shadow's transition (260ms), which a busy machine may still be in.
  await expect.poll(() => a.locator('.card-thumb').evaluate((thumb) => getComputedStyle(thumb).boxShadow)).toContain('0px 0px 0px 3px');
  // The pointer on another brings it back.
  await b.hover();
  await expect.poll(async () => (await look(b)).opacity).toBe('1');
  // With reduced motion it is not lifted, only ringed.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(async () => (await look(a)).transform).toBe('none');
});

test('the dock goes back to the library when its tile is gone, the others no longer dim (079)', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#cards .card .card-link').first().click();
  await expect(page.locator('#dock-item')).toBeVisible();
  // A search that hides it.
  await page.locator('#search').fill('없는 말');
  await expect(page.locator('#dock-library')).toBeVisible();

  // Hidden by a search that still shows another: that one is not dim, as beside a chosen tile (079).
  const tile = (title: string) => page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });
  const opacity = (title: string) => tile(title).evaluate((element) => getComputedStyle(element).opacity);
  await page.locator('#search').fill('youtube');
  await tile('영상').locator('.card-link').click();
  await expect(tile('영상')).toHaveClass(/tile--selected/);
  await page.mouse.move(5, 990);
  await expect.poll(() => opacity('재즈 라디오')).toBe('0.72');
  await page.locator('#search').fill('youtube 재즈');
  await expect(tile('영상')).toBeHidden();
  await expect(page.locator('#dock-library')).toBeVisible();
  await expect(page.locator('.tile--selected')).toHaveCount(0);
  await expect.poll(() => opacity('재즈 라디오')).toBe('1');
});

test('the key guide lists the keys at the bottom of the dock (along the bottom without a dock), and follows a changed shortcut', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const keys = [/⏎\s*열기/, /←\s*↑\s*↓\s*→\s*이동/, /\/\s*검색/, /T\s*설정/, /V\s*보기/, /N\s*새 폴더/, /\?\s*단축키/, /Esc\s*닫기/];
  // In the dock (055), not along the bottom of the page.
  const guide = page.locator('#dock #dock-keys');
  await expect(guide).toBeVisible();
  await expect(page.locator('#key-legend')).toBeHidden();
  await expect(guide.locator('.key-legend-item')).toHaveText(keys);
  // Two columns, at the bottom of the dock, with nothing chosen and with a tile chosen.
  const lefts = await guide.locator('.key-legend-item').evaluateAll((items) => [...new Set(items.map((item) => Math.round(item.getBoundingClientRect().left)))]);
  expect(lefts).toHaveLength(2);
  const atBottom = async () => {
    const dock = (await page.locator('#dock').boundingBox())!;
    const box = (await guide.boundingBox())!;
    return Math.round(dock.y + dock.height - (box.y + box.height));
  };
  // Only the dock's padding (18px) and border (1px) under it.
  expect(await atBottom()).toBe(19);
  await page.locator('#cards .card .card-link').first().click();
  await expect(page.locator('#dock-item')).toBeVisible();
  expect(await atBottom()).toBe(19);
  const last = (await page.locator('#dock .dock-action').last().boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual((await guide.boundingBox())!.y);
  // A changed shortcut shows in both.
  await page.locator('#palette-button').click();
  await page.locator('#shortcuts-button').click();
  await page.locator('#shortcuts-list tr[data-action="view"] .shortcut-clear').click();
  await expect(guide.locator('.key-legend-item')).toHaveCount(7);
  await expect(guide).not.toContainText('보기');
  await page.locator('#shortcuts-close').click();
  // Without a dock (1000px and narrower) the guide is along the bottom of the page, as before.
  await page.setViewportSize({ width: 900, height: 800 });
  await expect(page.locator('#dock')).toBeHidden();
  await expect(page.locator('#key-legend')).toBeVisible();
  await expect(page.locator('#key-legend .key-legend-item')).toHaveCount(7);
  await expect(page.locator('#key-legend .key-legend-item').first()).toHaveText(keys[0]!);
  const bottom = (await page.locator('#key-legend').boundingBox())!;
  expect(Math.round(bottom.y + bottom.height)).toBe(800);

  // A long shortcut (049 allows modifiers with a named key): its item takes the whole row of the dock,
  // and every name shows whole, in Korean and in English.
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const language of ['ko', 'en']) {
    await page.evaluate((language) => {
      localStorage.setItem('gallery.language', language);
      localStorage.setItem('gallery.shortcuts', JSON.stringify({ search: 'Ctrl+Alt+Shift+ScrollLock', palette: 'T', view: 'V', newFolder: 'Ctrl+Alt+Shift+F11', help: 'Shift+Insert' }));
    }, language);
    await page.reload();
    await expect(page.locator('body[data-ready="true"]')).toBeVisible();
    const items = page.locator('#dock-keys .key-legend-item');
    await expect(items).toHaveCount(8);
    await expect(items.nth(2)).toHaveClass(/key-legend-item--wide/);
    await expect(items.nth(5)).toHaveClass(/key-legend-item--wide/);
    await expect(items.nth(0)).not.toHaveClass(/key-legend-item--wide/);
    const cut = await items.evaluateAll((all) =>
      all.filter((item) => item.scrollWidth > item.clientWidth + 1 || [...item.querySelectorAll<HTMLElement>('.key-legend-label')].some((label) => label.scrollWidth > label.clientWidth + 1)).map((item) => item.textContent),
    );
    expect(cut).toEqual([]);
    await expect(items.nth(2)).toHaveAttribute('title', /ScrollLock/);
  }

  // Changed while the dock is hidden (a narrow window): measured again once it shows.
  await page.evaluate(() => {
    localStorage.setItem('gallery.language', 'ko');
    localStorage.removeItem('gallery.shortcuts');
  });
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(page.locator('#dock-keys .key-legend-item--wide')).toHaveCount(0);
  await page.setViewportSize({ width: 900, height: 1000 });
  await expect(page.locator('#dock')).toBeHidden();
  await page.keyboard.press('?');
  const row = page.locator('#shortcuts-list tr[data-action="newFolder"]');
  await row.locator('.shortcut-change').click();
  await page.keyboard.press('Control+Alt+Shift+F11');
  await expect(row.locator('.shortcut-key')).toHaveText('Ctrl+Alt+Shift+F11');
  await page.locator('#shortcuts-close').click();
  await page.setViewportSize({ width: 1440, height: 1000 });
  const folderItem = page.locator('#dock-keys .key-legend-item').nth(5);
  await expect(folderItem).toHaveClass(/key-legend-item--wide/);
  expect(await folderItem.locator('.key-legend-label').evaluate((label) => label.scrollWidth <= label.clientWidth + 1)).toBe(true);
});

test('a narrow window has no dock and no sideways scrolling', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  for (const width of [900, 360]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator('#dock')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('the dock gives a folder inside a folder its whole path', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'folders');
  await page.locator('#cards .folder-card').filter({ has: page.locator('.card-title', { hasText: '재즈 모음' }) }).locator('.folder-open').click();
  await expect(page.locator('#dock-title')).toHaveText('재즈 모음');
  await expect(page.locator('#dock-path')).toHaveText('음악');
});

test('태그 없음 drops a bookmark once it is tagged, and 중복 lists the bookmarks of the same page together', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  // Copies of A: the same page, another way of writing it, and in a folder.
  await serviceWorker.evaluate(async () => {
    await chrome.bookmarks.create({ parentId: '1', title: 'A 사본', url: 'https://www.a.example/?utm_source=x' });
    await chrome.bookmarks.create({ parentId: '2', title: 'A 다른 곳', url: 'https://a.example/' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'duplicates');
  // The page's bookmarks together, in Chrome's order: the bar's, then the other bookmarks'.
  expect(await titles(page)).toEqual(['A', 'A 사본', 'A 다른 곳']);
  await expect(page.locator('#section-count')).toHaveText('3');

  await chooseShow(page, 'untagged');
  await expect.poll(() => titles(page)).toContain('B');
  await setTags(serviceWorker, { 'https://b.example/': ['메모'] });
  await expect.poll(() => titles(page)).not.toContain('B');
  // The copies of A share their tags (the same page): tagged once, all three leave.
  await setTags(serviceWorker, { 'https://a.example/': ['메모'] });
  await expect.poll(() => titles(page)).toEqual(['재즈 라디오', '영상']);
});

test('a press on a tile chooses it; a press on the chosen tile opens it', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  await context.route('https://a.example/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>A</title>' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const a = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  let opened = 0;
  context.on('page', () => (opened += 1));

  // The first press chooses: the dock shows it, nothing opens.
  await a.locator('.card-link').click();
  await expect(page.locator('#dock-title')).toHaveText('A');
  await expect(a).toHaveClass(/tile--selected/);
  await page.waitForTimeout(300);
  expect(opened).toBe(0);
  // The second opens it in a new tab.
  const tab = context.waitForEvent('page');
  await a.locator('.card-link').click();
  expect((await tab).url()).toContain('a.example');

  // Another tile: chosen first again. A folder opens the same way.
  const folder = page.locator('#cards .folder-open');
  await folder.click();
  await expect(page.locator('#dock-title')).toHaveText('음악');
  await expect(page.locator('#folder-window')).toBeHidden();
  await folder.click();
  await expect(page.locator('#folder-window')).toBeVisible();
});

test('Enter, a middle press and a press with Ctrl or Cmd open at once', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  await context.route('https://a.example/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>A</title>' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const link = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) }).locator('.card-link');
  let tab = context.waitForEvent('page');
  await link.focus();
  await page.keyboard.press('Enter');
  await tab;
  await page.bringToFront();
  // Pressing elsewhere first, so A is not the chosen one.
  await page.locator('#cards .folder-open').focus();
  tab = context.waitForEvent('page');
  await link.click({ modifiers: [process.platform === 'darwin' ? 'Meta' : 'Control'] });
  await tab;
  await page.bringToFront();
  await page.locator('#cards .folder-open').focus();
  tab = context.waitForEvent('page');
  await link.click({ button: 'middle' });
  await tab;
});

test('the dock keeps one size for a bookmark, a folder and the library, and the tiles lose their own buttons', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, { 'https://a.example/': ['아주 긴 태그 이름 하나', '둘', '셋', '넷', '다섯', '여섯'] });
  await serviceWorker.evaluate(() =>
    chrome.bookmarks.create({ parentId: '1', title: '아주 긴 이름 '.repeat(12), url: `https://${'long'.repeat(20)}.example/${'path/'.repeat(30)}` }),
  );
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const size = () => page.locator('#dock').evaluate((dock) => [dock.getBoundingClientRect().width, dock.getBoundingClientRect().height]);
  // 740px high, or less so that all of it is on the screen at the top of the page, 24px above the
  // bottom (045; 055: the key guide is in it).
  const top = await page.locator('#dock').evaluate((dock) => dock.getBoundingClientRect().top);
  const room = await page.evaluate(() => window.innerHeight);
  await expect.poll(size).toEqual([340, Math.min(740, room - Math.round(top) - 24)]);
  const library = await size();
  for (const target of [
    page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) }),
    page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^아주 긴/ }) }),
    page.locator('#cards .folder-card'),
  ]) {
    await target.locator('.card-link').click();
    await expect(page.locator('#dock-item')).toBeVisible();
    expect(await size()).toEqual(library);
  }
  // The dock's buttons stand for the tile's own bar, which is not shown.
  await page.locator('#cards .card').first().hover();
  await expect(page.locator('#cards .card').first().locator('.card-actions')).toBeHidden();
  // A tile of the folder panel: the same size, and no bar of its own either (043).
  await page.locator('#cards .folder-open').click();
  await expect(page.locator('#folder-window')).toBeVisible();
  await page.locator('#folder-cards .folder-card .folder-open').click();
  await expect(page.locator('#dock-title')).toHaveText('재즈 모음');
  expect(await size()).toEqual(library);
  await page.locator('#folder-cards .folder-card').hover();
  await expect(page.locator('#folder-cards .folder-card .card-actions')).toBeHidden();
  // A narrow window has no dock: the panel's tiles keep their bar.
  await page.setViewportSize({ width: 1000, height: 1000 });
  await expect(page.locator('#dock')).toBeHidden();
  await page.locator('#folder-cards .folder-card').hover();
  await expect(page.locator('#folder-cards .folder-card .card-actions')).toBeVisible();
});

test('a double press opens once, whether the tile was chosen or not', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  await context.route('https://a.example/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>A</title>' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  let opened = 0;
  context.on('page', () => (opened += 1));
  const link = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) }).locator('.card-link');
  await link.dblclick();
  await expect.poll(() => opened).toBe(1);
  await page.bringToFront();
  // Now chosen: a double press still opens one tab.
  await link.dblclick();
  await expect.poll(() => opened).toBe(2);
  await page.waitForTimeout(300);
  expect(opened).toBe(2);

  // A chosen folder: the panel opens and stays open (the second press lands where the gallery moved).
  const folder = page.locator('#cards .folder-open');
  await folder.click();
  await folder.dblclick();
  await expect(page.locator('#folder-window')).toBeVisible();
  await page.waitForTimeout(200);
  await expect(page.locator('#folder-window')).toBeVisible();
});

test('in a low window the dock fits the window and scrolls inside, the same for everything it shows', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.setViewportSize({ width: 1280, height: 560 });
  const dock = page.locator('#dock');
  const height = () => dock.evaluate((element) => element.getBoundingClientRect().height);
  // Down to 24px above the bottom at the top of the page (045, 055), 240px at least.
  const top = await dock.evaluate((element) => element.getBoundingClientRect().top);
  const expected = Math.max(240, Math.min(740, 560 - top - 24));
  await expect.poll(height).toBe(expected);
  await page.locator('#cards .card .card-link').first().click();
  expect(await height()).toBe(expected);
  // The same while scrolled, with tiles drawn as they come into view, and back at the top (045).
  await serviceWorker.evaluate(async () => {
    for (let i = 0; i < 60; i += 1) await chrome.bookmarks.create({ parentId: '1', title: `S${i}`, url: `https://s${i}.example/` });
  });
  await expect.poll(() => page.locator('#cards .card').count(), { timeout: 10_000 }).toBeGreaterThanOrEqual(60);
  for (const y of [300, 600, 2000]) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(150);
    expect(await height()).toBe(expected);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(150);
  expect(await height()).toBe(expected);
  // Its last button is reached by scrolling the dock.
  const last = dock.locator('.dock-action').last();
  await last.scrollIntoViewIfNeeded();
  const box = (await last.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(560);
});

test('a tile of the panel that also shows in the gallery is the one chosen, and the dock works on it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  // The folder window below the gallery's tiles, so both are in reach.
  await page.setViewportSize({ width: 1280, height: 1100 });
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 720, width: 820, height: 340 });
  // 폴더 shows every folder: 재즈 모음 is both in the gallery and in the panel of 음악.
  await chooseShow(page, 'folders');
  await page.locator(`#cards .folder-card[data-folder-id="${music}"] .folder-open`).dblclick();
  await expect(page.locator('#folder-window')).toBeVisible();
  const inPanel = page.locator('#folder-cards .folder-card');
  const outside = page.locator('#cards .folder-card', { has: page.locator('.card-title', { hasText: '재즈 모음' }) });
  await inPanel.locator('.folder-open').click();
  await expect(inPanel).toHaveClass(/tile--selected/);
  await expect(outside).not.toHaveClass(/tile--selected/);
  await page.locator('#dock .dock-action', { hasText: '이름 바꾸기' }).click();
  await expect(inPanel.locator('.card-rename-input')).toBeFocused();
  await page.keyboard.press('Escape');
  // Pressing the same folder in the gallery chooses that one (it is not opened: it was not chosen there).
  await outside.locator('.folder-open').click();
  await expect(outside).toHaveClass(/tile--selected/);
  await expect(inPanel).not.toHaveClass(/tile--selected/);
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('음악');
  // Chosen in the panel, then the panel closed: the dock and the tile shown as chosen stay as one
  // (here focus goes back to 음악, the folder the panel was opened from, which chooses it).
  await inPanel.locator('.folder-open').click();
  await expect(inPanel).toHaveClass(/tile--selected/);
  await page.locator('#folder-close').click();
  await expect(page.locator('#folder-window')).toBeHidden();
  await expect(page.locator('.tile--selected')).toHaveCount(1);
  await expect(page.locator('#dock-title')).toHaveText((await page.locator('.tile--selected .card-title').textContent())!);
});

test('a tile chosen in the panel, the panel closed: the dock moves to the same one in the gallery', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#cards .folder-open').dblclick();
  await page.locator('#folder-cards .folder-open').dblclick();
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('재즈 모음');
  // 태그 없음 shows 재즈 라디오 too (and no folder the panel was opened from).
  await chooseShow(page, 'untagged');
  const inPanel = page.locator('#folder-cards .card');
  const outside = page.locator('#cards .card', { has: page.locator('.card-title', { hasText: '재즈 라디오' }) });
  await inPanel.locator('.card-link').click();
  await expect(inPanel).toHaveClass(/tile--selected/);
  await page.locator('#folder-close').click();
  await expect(page.locator('#folder-window')).toBeHidden();
  await expect(outside).toHaveClass(/tile--selected/);
  await expect(page.locator('.tile--selected')).toHaveCount(1);
  await expect(page.locator('#dock-title')).toHaveText('재즈 라디오');
  // Its buttons press that one.
  await page.locator('#dock .dock-action', { hasText: '이름 바꾸기' }).click();
  await expect(outside.locator('.card-rename-input')).toBeFocused();
  await page.keyboard.press('Escape');
});

test('a tile chosen in the panel, the panel moved to another folder: the dock follows', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#cards .folder-open').dblclick();
  await page.locator('#folder-cards .folder-open').dblclick();
  await page.locator('#folder-cards .card .card-link').click();
  await expect(page.locator('#dock-title')).toHaveText('재즈 라디오');
  // Up to 음악 by the path: the dock shows the folder the panel shows now (060), even where 재즈
  // 라디오 shows in the gallery too (태그 없음).
  await page.locator('#folder-path .folder-path-step', { hasText: '음악' }).click();
  await expect(page.locator('#folder-path .folder-path-current')).toHaveText('음악');
  await expect(page.locator('.tile--selected')).toHaveCount(0);
  await expect(page.locator('#dock-kind')).toHaveText('열린 폴더');
  await expect(page.locator('#dock-title')).toHaveText('음악');
  await page.locator('#folder-cards .folder-open').dblclick();
  await chooseShow(page, 'untagged');
  await page.locator('#folder-cards .card .card-link').click();
  await expect(page.locator('#folder-cards .card')).toHaveClass(/tile--selected/);
  await page.locator('#folder-path .folder-path-step', { hasText: '음악' }).click();
  await expect(page.locator('.tile--selected')).toHaveCount(0);
  await expect(page.locator('#dock-title')).toHaveText('음악');
  // A tile chosen in the panel that the panel no longer shows by a change made elsewhere (moved out
  // of its folder) still moves to the same one in the gallery (043).
  await page.locator('#folder-cards .folder-open').dblclick();
  await page.locator('#folder-cards .card .card-link').click();
  await expect(page.locator('#folder-cards .card')).toHaveClass(/tile--selected/);
  await serviceWorker.evaluate(async () => {
    const [radio] = await chrome.bookmarks.search({ title: '재즈 라디오' });
    await chrome.bookmarks.move(radio!.id, { parentId: '1' });
  });
  const outside = page.locator('#cards .card', { has: page.locator('.card-title', { hasText: '재즈 라디오' }) });
  await expect(page.locator('#folder-cards .card')).toHaveCount(0);
  await expect(outside).toHaveClass(/tile--selected/);
  await expect(page.locator('.tile--selected')).toHaveCount(1);
  await expect(page.locator('#dock-title')).toHaveText('재즈 라디오');
});

test('the tiles of the folder window follow the chosen tile size', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  await serviceWorker.evaluate(async (music) => {
    for (const title of ['P1', 'P2', 'P3', 'P4', 'P5']) await chrome.bookmarks.create({ parentId: music, title, url: `https://${title}.example/` });
  }, music);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await openGallery(page, extensionId);
  await page.locator('#cards .folder-open').dblclick();
  const columns = () =>
    page.locator('#folder-cards').evaluate((list) => getComputedStyle(list).gridTemplateColumns.split(' ').length);
  const counts: number[] = [];
  for (const view of ['small', 'medium', 'large']) {
    await page.locator('#view').selectOption(view);
    await expect.poll(columns).toBeGreaterThan(0);
    counts.push(await columns());
  }
  // Smaller tiles, more to a row (with the gaps between boxes since 051, 보통 and 큰 may share a count).
  expect(counts[0]).toBeGreaterThan(counts[1]!);
  expect(counts[1]).toBeGreaterThanOrEqual(counts[2]!);
  expect(counts[0]).toBeGreaterThan(counts[2]!);
});

test('at the top of the page all of the dock is on the screen, its last button above its key guide', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator('#cards .card .card-link').first().click();
  const last = (await page.locator('#dock .dock-action').last().boundingBox())!;
  const guide = (await page.locator('#dock-keys').boundingBox())!;
  const dock = (await page.locator('#dock').boundingBox())!;
  // The buttons, then the key guide (055), all in the dock and the dock on the screen: nothing scrolled.
  expect(last.y + last.height).toBeLessThanOrEqual(guide.y);
  expect(guide.y + guide.height).toBeLessThanOrEqual(dock.y + dock.height);
  expect(dock.y + dock.height).toBeLessThanOrEqual(720);
  expect(await page.locator('#dock-item').evaluate((item) => item.scrollHeight - item.clientHeight)).toBe(0);
  expect(await page.locator('#dock').evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('a tile the pointer is on gets a light edge; the chosen one keeps its ring and accent name', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tiles = page.locator('#cards .card');
  await tiles.first().evaluate((tile) => Promise.all(tile.getAnimations().map((animation) => animation.finished)));
  const ring = (index: number) => tiles.nth(index).locator('.card-thumb').evaluate((thumb) => getComputedStyle(thumb).boxShadow);
  await tiles.nth(1).hover();
  await expect.poll(() => ring(1)).not.toContain('3px');
  await tiles.nth(0).locator('.card-link').click();
  await tiles.nth(0).hover();
  await expect.poll(() => ring(0)).toContain('0px 0px 0px 3px');
  // The accent made for small words (079).
  const accent = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent-ink').trim());
  expect(accent).not.toBe('');
  const title = await tiles.nth(0).locator('.card-title').evaluate((element) => getComputedStyle(element).color);
  const probe = await page.evaluate((color) => {
    const element = document.createElement('span');
    element.style.color = color;
    document.body.append(element);
    const value = getComputedStyle(element).color;
    element.remove();
    return value;
  }, accent);
  expect(title).toBe(probe);
  await expect(page.locator('.dock-hint')).toContainText('한 번 더 누르면 열립니다');

  // In forced colors (Windows' contrast themes) the thumb keeps its own colors, its ring included; an
  // outline in the system's Highlight marks the chosen tile, another the search field that has the focus
  // (079). The tile is looked at with the focus gone from it: the outline of a tile with the focus would
  // pass for the choice's.
  await page.emulateMedia({ forcedColors: 'active' });
  await page.locator('#search').focus();
  await expect(tiles.nth(0)).toHaveClass(/tile--selected/);
  const highlight = await systemColor(page, 'Highlight');
  const outline = (selector: string) =>
    page.locator(selector).first().evaluate((element) => {
      const style = getComputedStyle(element);
      return [style.outlineStyle, style.outlineWidth, style.outlineColor];
    });
  expect(await outline('#cards .card.tile--selected .card-thumb')).toEqual(['solid', '4px', highlight]);
  expect(await outline('.gallery-search-box')).toEqual(['solid', '2px', highlight]);
});

test('in forced colors what the pointer is on keeps the system’s colors, and the welcome shows both its steps (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await grantPreviews(context);
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.emulateMedia({ forcedColors: 'active' });
  await openGallery(page, extensionId);
  const colors = (locator: Locator, part: string | null = null) =>
    locator.evaluate((element, part) => {
      const style = getComputedStyle(element, part);
      return [style.backgroundColor, style.borderTopColor];
    }, part);

  // 미리보기 끄기, pressed: in the system's Highlight under the pointer too.
  const previews = page.locator('#web-previews');
  await expect(previews).toHaveAttribute('aria-pressed', 'true');
  await previews.hover();
  expect((await colors(previews))[0]).toBe(await systemColor(page, 'Highlight'));

  // A folder window's view, whose name is see-through so that only its icon shows: a button of the
  // system's under the pointer too, never one the icon would not show on.
  await page.locator('#cards .folder-card').filter({ has: page.locator('.card-title', { hasText: '음악' }) }).locator('.folder-open').dblclick();
  const view = page.locator('#folder-window #folder-view');
  await expect(view).toBeVisible();
  await view.hover();
  expect(await colors(view)).toEqual([await systemColor(page, 'ButtonFace'), await systemColor(page, 'ButtonText')]);
  // With a view of the folder's own (080) its edge is the system's highlight, not our accent; so is its ring.
  await view.selectOption('list');
  await view.hover();
  expect((await colors(view))[1]).toBe(await systemColor(page, 'Highlight'));
  const ringOf = (locator: Locator) => locator.evaluate((element) => getComputedStyle(element).outlineColor);
  await page.keyboard.press('Tab');
  await view.focus();
  expect(await ringOf(view)).toBe(await systemColor(page, 'CanvasText'));
  await page.locator('#folder-close').click();

  // 북마크's filter (080): the one chosen in the system's highlight, without our accent as a shadow or a ring.
  await chooseShow(page, 'untagged');
  const chosen = page.locator('#bookmark-filter [aria-checked="true"]');
  await expect(chosen).toBeFocused();
  await expect(chosen).toHaveCSS('box-shadow', 'none');
  expect(await colors(chosen)).toEqual([await systemColor(page, 'Highlight'), await systemColor(page, 'Highlight')]);
  expect(await ringOf(chosen)).toBe(await systemColor(page, 'CanvasText'));

  // The welcome's dots: the step shown in the text color, the other in the system's grey, not in the
  // window's own color.
  const welcome = await context.newPage();
  await welcome.emulateMedia({ forcedColors: 'active' });
  await welcome.goto(`chrome-extension://${extensionId}/gallery/index.html#welcome`);
  const dots = welcome.locator('#welcome .welcome-dots').first();
  await expect(dots).toBeVisible();
  expect((await colors(dots, '::before'))[0]).toBe(await systemColor(welcome, 'CanvasText'));
  expect((await colors(dots, '::after'))[0]).toBe(await systemColor(welcome, 'GrayText'));
});

test('the focus ring of all that lies on the picture itself shows on every picture, in both themes (080)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, { 'https://a.example/': ['음악', '여행'], 'https://b.example/': ['여행'] });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const controls = page.locator('.home-main :is(.tag-bar, .section-head, .bookmark-filter, .tag-cloud, .tag-detail) :is(button, select):visible');
  const seen = new Set<string>();
  const low: string[] = [];
  for (const theme of ['light', 'dark'] as const) {
    await chooseTheme(page, theme);
    await page.keyboard.press('Escape');
    for (const show of ['all', 'bookmarks', 'tags'] as const) {
      await chooseShow(page, show);
      if (show === 'tags') await page.locator('.tag-tile').first().click();
      // From the keyboard, so that the rings show.
      await page.keyboard.press('Tab');
      for (const control of await controls.all()) {
        await control.focus();
        const name = (await control.getAttribute('class'))!;
        for (const part of name.split(' ')) seen.add(part);
        const value = await contrastOver(control, HARDEST_PIXEL[theme], 'ring');
        if (value < 3) low.push(`${theme} ${show} ${name}: ${value.toFixed(2)}`);
      }
      if (show === 'tags') await page.locator('#tag-close').click();
    }
  }
  expect(low).toEqual([]);
  expect([...seen]).toEqual(expect.arrayContaining(['tag-chip', 'tool-button', 'gallery-sort', 'filter-choice', 'tag-tile', 'tag-folder']));

  // The chosen filter keeps its accent edge in the band; without a picture there is no band to draw.
  await chooseShow(page, 'untagged');
  const chosen = page.locator('#bookmark-filter [aria-checked="true"]');
  await expect(chosen).toHaveCSS('box-shadow', /inset.*0px 0px 0px 6px/);
  await chooseBackdrop(page, 'solid-navy');
  await page.keyboard.press('Escape');
  await chosen.focus();
  await expect(chosen).toHaveCSS('box-shadow', /^[^,]+(,[^,]+){2,3}\) 0px 0px 0px 1px inset$/);
});

test('search results show at once, and their number is said once typing pauses, not the tiles', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator('#cards')).not.toHaveAttribute('aria-live', /.+/);
  // With the entrance on (the tests reduce motion otherwise), the first view's tiles have it.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(await page.locator('#cards .card').first().evaluate((tile) => getComputedStyle(tile).animationName)).not.toBe('none');
  await page.locator('#search').fill('a');
  const animations = await page.locator('#cards .card:not([hidden])').evaluateAll((tiles) => tiles.map((tile) => getComputedStyle(tile).animationName));
  expect(animations.length).toBeGreaterThan(0);
  expect(new Set(animations)).toEqual(new Set(['none']));
  const status = page.locator('#result-status');
  await expect(status).toHaveAttribute('role', 'status');
  await expect(status).toHaveText(/^북마크 \d+개 중 \d+개$/);
  await page.locator('#search').fill('zzzz-nothing');
  await expect(status).toHaveText('‘zzzz-nothing’에 맞는 북마크가 없습니다.');
  await page.locator('#search').fill('');
  await expect(status).toHaveText('');
});

test('with reduced motion a tile the pointer is on does not lift, chosen or not', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tiles = page.locator('#cards .card');
  const transform = (index: number) => tiles.nth(index).evaluate((tile) => getComputedStyle(tile).transform);
  await tiles.nth(1).hover();
  expect(await transform(1)).toBe('none');
  await tiles.nth(1).locator('.card-link').click();
  await tiles.nth(1).hover();
  expect(await transform(1)).toBe('none');
  await page.locator('#cards .folder-card').first().hover();
  expect(await page.locator('#cards .folder-card').first().evaluate((tile) => getComputedStyle(tile).transform)).toBe('none');
});

test('with reduced motion nothing on the page moves or fades: every element, not a list of them', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGallery(page, extensionId);
  await page.locator('#cards .card').first().locator('.card-link').click();
  await page.locator('#palette-button').click();
  await expect(page.locator('#palette')).toBeVisible();
  // Every element and its ::before and ::after (079: one rule for all, not a list that misses the new).
  const moving = await page.evaluate(() => {
    const found: string[] = [];
    for (const element of document.querySelectorAll('*')) {
      for (const part of [null, '::before', '::after']) {
        const style = getComputedStyle(element, part);
        const timed = style.transitionDuration.split(',').some((duration) => parseFloat(duration) > 0);
        if (style.animationName !== 'none' || timed) found.push(`${element.tagName.toLowerCase()}.${element.classList[0] ?? ''}${part ?? ''}`);
      }
    }
    return found;
  });
  expect(moving).toEqual([]);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('the header keeps its width while searching: the count is the whole library, the numbers fixed-width', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const status = page.locator('.home-status');
  const before = (await status.boundingBox())!;
  for (const query of ['a', 'zzzz', '영상']) {
    await page.locator('#search').fill(query);
    await expect(page.locator('#count')).toHaveText('북마크 4개');
    const now = (await status.boundingBox())!;
    expect([now.x, now.width]).toEqual([before.x, before.width]);
  }
});

test('the dock, the status row and the folder window are nearly solid, not glass, in both themes', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#cards .folder-open').dblclick();
  const alpha = (selector: string) =>
    page.locator(selector).evaluate((element) => {
      const style = getComputedStyle(element);
      const parts = /rgba?\(([^)]+)\)/.exec(style.backgroundColor)![1]!.split(',').map(Number);
      return { alpha: parts.length === 4 ? parts[3]! : 1, blur: style.backdropFilter };
    });
  for (const theme of ['dark', 'light']) {
    await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), theme);
    for (const selector of ['#dock', '#folder-window']) {
      const { alpha: value, blur } = await alpha(selector);
      expect(value).toBeGreaterThanOrEqual(0.9);
      expect(blur).toBe('none');
    }
  }
});

test('a press on the background lets the chosen tile go; a press on a tile, the dock or a control does not', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const a = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^A$/ }) });
  await a.locator('.card-link').click();
  await expect(a).toHaveClass(/tile--selected/);
  await page.locator('#dock-title').click();
  await expect(a).toHaveClass(/tile--selected/);
  await page.locator('#view').click();
  await page.keyboard.press('Escape');
  await expect(a).toHaveClass(/tile--selected/);
  // The empty room below the tiles.
  const list = (await page.locator('#cards').boundingBox())!;
  await page.mouse.click(list.x + 20, list.y + list.height - 30);
  await expect(page.locator('.tile--selected')).toHaveCount(0);
  // A press on the key guide in the dock keeps it (055: the dock's own).
  await a.locator('.card-link').click();
  await page.locator('#dock-keys .key-legend-item').first().click();
  await expect(a).toHaveClass(/tile--selected/);
  // The key guide along the bottom (no dock: a narrow window) lets a press through to the page under it.
  await page.setViewportSize({ width: 900, height: 1000 });
  const guide = (await page.locator('#key-legend .key-legend-item').first().boundingBox())!;
  await page.mouse.click(guide.x + 4, guide.y + guide.height / 2);
  await expect(page.locator('.tile--selected')).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(page.locator('#dock-library')).toBeVisible();
  // A folder too, and the section heading's words.
  await page.locator('#cards .folder-open').first().click();
  await expect(page.locator('#cards .folder-card')).toHaveClass(/tile--selected/);
  await page.locator('#section-name').click();
  await expect(page.locator('.tile--selected')).toHaveCount(0);
});

test('the tag wheel keeps its width and its arrows stay put while it turns, each tag as wide as the others', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, {
    'https://a.example/': ['ㅁㄴㅇ', '메이플', '미국', 'ㅌ', '아주아주아주아주긴태그이름', 'lofi', '🎵🎵🎵'],
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const widths = await page.locator('#tag-bar .tag-chip:not([hidden])').evaluateAll((chips) => chips.map((chip) => Math.round(chip.getBoundingClientRect().width)));
  expect(new Set(widths).size).toBe(1);
  const arrows = async () => {
    const back = (await page.locator('.tag-wheel-turn[data-turn="-1"]').boundingBox())!;
    const next = (await page.locator('.tag-wheel-turn[data-turn="1"]').boundingBox())!;
    return [Math.round(back.x), Math.round(back.y), Math.round(next.x), Math.round(next.y), Math.round((await page.locator('#tag-bar').boundingBox())!.height)];
  };
  const first = await arrows();
  for (let turn = 0; turn < 7; turn += 1) {
    await page.locator('.tag-wheel-turn[data-turn="1"]').click();
    expect(await arrows()).toEqual(first);
  }
  // Not clipped: a pressed chip's glowing underline shows whole.
  expect(await page.locator('#tag-bar .tag-chip:not([hidden])').first().evaluate((chip) => getComputedStyle(chip).overflow)).toBe('visible');
  // A long name is cut, and whole in the chip's title.
  const long = page.locator('#tag-bar .tag-chip', { hasText: '#아주' });
  await expect(long).toHaveAttribute('title', '#아주아주아주아주긴태그이름 (1)');
  // In a narrow window the tags are narrower, still one width, and nothing goes past the screen.
  for (const width of [600, 400, 300]) {
    await page.setViewportSize({ width, height: 900 });
    // Their set widths (a half pixel rounds either way where it lands).
    const narrow = await page.locator('#tag-bar .tag-chip:not([hidden])').evaluateAll((chips) => chips.map((chip) => getComputedStyle(chip).width));
    expect(new Set(narrow).size).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('the dock has its own column from just under the search row; the folder window never covers it', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  // Beside the top of the tiles' column (the rail, or with no tags the heading, 059), not below it (052).
  const dock = (await page.locator('#dock').boundingBox())!;
  const column = (await page.locator('.home-main').boundingBox())!;
  expect(Math.abs(dock.y - column.y)).toBeLessThanOrEqual(8);
  expect(column.x + column.width).toBeLessThanOrEqual(dock.x);
  // A window kept over the dock opens left of it; moved or made large, it stays there.
  await page.evaluate(() => localStorage.setItem('gallery.folderWindow', JSON.stringify({ x: 900, y: 100, width: 800, height: 500, maximized: false })));
  await page.locator('#cards .folder-open').dblclick();
  const panel = page.locator('#folder-window');
  await panel.evaluate((dialog) => Promise.all(dialog.getAnimations().map((animation) => animation.finished)));
  const right = async () => {
    const box = (await panel.boundingBox())!;
    return box.x + box.width;
  };
  expect(await right()).toBeLessThanOrEqual(dock.x - 8 + 1);
  const bar = (await page.locator('#folder-window-bar').boundingBox())!;
  await page.mouse.move(bar.x + bar.width / 2, bar.y + bar.height / 2);
  await page.mouse.down();
  await page.mouse.move(bar.x + bar.width / 2 + 600, bar.y + bar.height / 2, { steps: 5 });
  await page.mouse.up();
  expect(await right()).toBeLessThanOrEqual(dock.x - 8 + 1);
  await page.locator('#folder-maximize').click();
  expect(await right()).toBeLessThanOrEqual(dock.x - 16 + 1);
});

test('in a low window the dock keeps every line of its words whole; only the picture gives up height', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.setViewportSize({ width: 1440, height: 620 });
  for (const target of [page.locator('#cards .card').first(), page.locator('#cards .folder-card').first()]) {
    await target.locator('.card-link').click();
    await expect(page.locator('#dock-item')).toBeVisible();
    const lines = await page.locator('#dock-item').evaluate((item) =>
      ['.dock-kind', '.dock-title', '.dock-sub', '.dock-path'].map((selector) => {
        const line = item.querySelector<HTMLElement>(selector)!;
        return { selector, cut: line.getBoundingClientRect().height + 0.5 < parseFloat(getComputedStyle(line).lineHeight || '0') };
      }),
    );
    expect(lines.filter((line) => line.cut)).toEqual([]);
    const sub = await page.locator('#dock-sub').evaluate((line) => [line.scrollHeight, line.clientHeight]);
    expect(sub[0]!).toBeLessThanOrEqual(sub[1]! + 1);
  }
});

test('a Korean or a Latin search word does not move the tiles: the heading keeps one height', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'A'.repeat(88), url: 'https://long.example/' }));
  await expect(page.locator('#cards .card')).toHaveCount(4);
  const top = () => page.locator('#cards').evaluate((list) => Math.round(list.getBoundingClientRect().top));
  const first = await top();
  // A long word is cut (…), and the tools stay beside it.
  await page.locator('#search').fill('A'.repeat(88));
  expect(await top()).toBe(first);
  const title = await page.locator('#section-title').evaluate((element) => [element.scrollWidth > element.clientWidth, element.getBoundingClientRect().right]);
  expect(title[0]).toBe(true);
  const tools = (await page.locator('.section-tools').boundingBox())!;
  expect(title[1] as number).toBeLessThanOrEqual(tools.x);
  // Words that find something (Korean, Latin, mixed).
  for (const query of ['영상', 'example', '재즈', 'B', '영', 'a']) {
    await page.locator('#search').fill(query);
    expect(await top()).toBe(first);
  }
});

test('모두 열기 and 유튜브로 이어 보기 come and go with the words without moving the tiles, in any window and language (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (const [title, url] of [
      ['Jazz one', 'https://youtu.be/aaaaaaaaaaa'],
      ['Jazz two', 'https://youtu.be/bbbbbbbbbbb'],
      ['Solo', 'https://solo.example/'],
    ]) await chrome.bookmarks.create({ parentId: '1', title, url });
  });
  const page = await context.newPage();
  for (const language of ['ko', 'en']) {
    await openGallery(page, extensionId);
    await page.evaluate((language) => localStorage.setItem('gallery.language', language), language);
    await openGallery(page, extensionId);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    // The first tile's top with nothing searched, with one of the buttons, and with both.
    const tops: Record<number, number[]> = {};
    for (const [words, all, watch] of [['', false, false], ['solo', true, false], ['jazz', true, true]] as const) {
      await page.locator('#search').fill(words);
      expect(await page.locator('#open-all').isVisible()).toBe(all);
      expect(await page.locator('#watch-all').isVisible()).toBe(watch);
      for (const width of [500, 560, 640, 720, 800, 860, 960, 1000, 1001, 1040, 1100, 1160, 1200, 1280, 1350, 1440, 1480, 1600, 1610, 1760]) {
        await page.setViewportSize({ width, height: 800 });
        (tops[width] ??= []).push(await page.locator('#cards').evaluate((list) => Math.round(list.getBoundingClientRect().top)));
      }
    }
    for (const [width, [rest, ...found]] of Object.entries(tops)) expect(found, `${language} ${width}px`).toEqual([rest, rest]);
  }
});
