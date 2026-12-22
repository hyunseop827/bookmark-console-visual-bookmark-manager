// 태그 (078): every tag as a tile, the most used bigger, most used first or by name (kept on this PC),
// searched by name; a tag opened shows its bookmarks and their folders under the tags, and can be
// renamed (joined to a tag of that name, after asking) or deleted, each with 되돌리기. Changes from
// another PC draw it again; a tag editor open is saved and closed before a rename or delete.
import type { Locator, Page, Worker } from '@playwright/test';
import { HARDEST_PIXEL, chooseShow, contrastOver, expect, installModule, passSaveDelay, shownChoice, test, THOUSANDS_MS } from './fixtures';

/** Bookmark bar: A, B, C, 음악/[M1, 재즈/[J1]]. Other bookmarks: O1. */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const create = (details: chrome.bookmarks.CreateDetails) => chrome.bookmarks.create(details);
    await create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    await create({ parentId: '1', title: 'B', url: 'https://b.example/' });
    await create({ parentId: '1', title: 'C', url: 'https://c.example/' });
    const music = await create({ parentId: '1', title: '음악' });
    await create({ parentId: music.id, title: 'M1', url: 'https://m1.example/' });
    const jazz = await create({ parentId: music.id, title: '재즈' });
    await create({ parentId: jazz.id, title: 'J1', url: 'https://j1.example/' });
    await create({ parentId: '2', title: 'O1', url: 'https://o1.example/' });
    return { music: music.id };
  });
}

/** AI and ai are one tag (#AI, on 4 bookmarks: 3 in the bookmark bar, 1 in 음악); #메모 on 2; the others on 1. */
const TAGS: Record<string, string[]> = {
  'https://a.example/': ['AI', '메모'],
  'https://b.example/': ['ai'],
  'https://c.example/': ['AI', '읽기'],
  'https://m1.example/': ['AI', '음악'],
  'https://j1.example/': ['재즈', 'blues'],
  'https://o1.example/': ['메모'],
};

type StoreGlobals = {
  storeModule: typeof import('../../src/storage/metadata-store');
  urlKeyModule: typeof import('../../src/storage/url-key');
};

/** Saves tags for urls from the service worker, as another PC would. */
async function setTags(worker: Worker, tags: Record<string, string[]>) {
  await installModule(worker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
  await worker.evaluate(async (tags) => {
    const g = globalThis as unknown as StoreGlobals;
    const store = await g.storeModule.MetadataStore.open();
    for (const [url, list] of Object.entries(tags)) store.setTags(await g.urlKeyModule.urlKey(url), list);
    await store.flush();
  }, tags);
}

/** Every url's tags as saved in storage.sync (after setTags). */
function storedTags(worker: Worker, urls: string[]) {
  return worker.evaluate(async (urls) => {
    const g = globalThis as unknown as StoreGlobals;
    const store = await g.storeModule.MetadataStore.open();
    const tags: Record<string, string[]> = {};
    for (const url of urls) tags[url] = store.getTags(await g.urlKeyModule.urlKey(url));
    return tags;
  }, urls);
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** The names on the tag tiles shown, in order. */
const tagNames = (page: Page) => page.locator('#tag-cloud .tag-cloud-item:not([hidden]) .tag-tile-name');
const tagTile = (page: Page, key: string) => page.locator(`#tag-cloud .tag-tile[data-tag-key="${key}"]`);
/** The titles of the outer list's tiles shown, in order. */
const titles = (page: Page) => page.locator('#cards .card:not([hidden]) .card-title');

/** Each tile's tier and font size in px, by tag. */
function sizes(page: Page) {
  return page.locator('#tag-cloud .tag-tile').evaluateAll((tiles) =>
    Object.fromEntries(tiles.map((tile) => [(tile as HTMLElement).dataset.tagKey, { tier: (tile as HTMLElement).dataset.tier, size: parseFloat(getComputedStyle(tile).fontSize) }])),
  );
}

test('태그 shows every tag as a tile, used more bigger, most used first or by name as kept; a search shows the tags by name', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  await expect(page.locator('#section-name')).toHaveText('태그');
  await expect(page.locator('#section-count')).toHaveText('6');
  // AI and ai as one tile, by the spelling used most, counted once per bookmark.
  await expect(tagNames(page)).toHaveText(['#AI', '#메모', '#blues', '#음악', '#읽기', '#재즈']);
  await expect(tagTile(page, 'ai')).toHaveAttribute('aria-label', '#AI, 북마크 4개');
  await expect(tagTile(page, 'ai').locator('.tag-tile-count')).toHaveText('4');
  await expect(tagTile(page, 'blues')).toHaveAttribute('aria-label', '#blues, 북마크 1개');
  // No rail, no bookmark sort and no new folder here: the tags' own order in its place.
  await expect(page.locator('#tag-bar')).toBeHidden();
  await expect(page.locator('#sort')).toBeHidden();
  await expect(page.locator('#new-folder')).toBeHidden();
  await expect(page.locator('#view')).toBeVisible();
  await expect(page.locator('#tag-sort')).toBeVisible();
  await expect(page.locator('#tag-sort')).toHaveValue('count');
  await expect(page.locator('#tag-sort option')).toHaveText(['많이 쓴 순', '이름순']);
  await expect(page.locator('#cards :is(.card, .folder-card)')).toHaveCount(0);

  // Used more, bigger: 4 > 2 > 1, the tags used as often the same size.
  const before = await sizes(page);
  expect(before.ai).toEqual({ tier: '3', size: 22 });
  expect(before['메모']).toEqual({ tier: '2', size: 18 });
  for (const key of ['blues', '음악', '읽기', '재즈']) expect(before[key]).toEqual({ tier: '1', size: 15 });

  // By name (Latin first), kept on this PC.
  await page.locator('#tag-sort').selectOption('name');
  await expect(tagNames(page)).toHaveText(['#AI', '#blues', '#메모', '#음악', '#읽기', '#재즈']);
  expect(await page.evaluate(() => localStorage.getItem('gallery.tagSort'))).toBe('name');
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await chooseShow(page, 'tags');
  await expect(page.locator('#tag-sort')).toHaveValue('name');
  await expect(tagNames(page)).toHaveText(['#AI', '#blues', '#메모', '#음악', '#읽기', '#재즈']);
  // The bookmarks' sort comes back elsewhere.
  await chooseShow(page, 'bookmarks');
  await expect(page.locator('#sort')).toBeVisible();
  await expect(page.locator('#tag-sort')).toBeHidden();
  await expect(page.locator('#new-folder')).toBeVisible();
  await chooseShow(page, 'tags');

  // A search shows the tags whose name has the words, letter case and # aside; sizes stay.
  const search = page.locator('#search');
  await search.fill('#Ai');
  await expect(tagNames(page)).toHaveText(['#AI']);
  await expect(page.locator('#section-name')).toHaveText('태그 · ‘#Ai’');
  await expect(page.locator('#section-count')).toHaveText('1');
  await expect(page.locator('#result-status')).toHaveText('태그 6개 중 1개');
  expect((await sizes(page)).ai).toEqual(before.ai);
  await search.fill('b');
  await expect(tagNames(page)).toHaveText(['#blues']);
  expect((await sizes(page)).blues).toEqual(before.blues);
  await search.fill('zzz');
  await expect(tagNames(page)).toHaveCount(0);
  await expect(page.locator('#no-results')).toHaveText('‘zzz’ 태그가 없습니다.');
  await expect(page.locator('#section-count')).toHaveText('0');
  await expect(page.locator('#result-status')).toHaveText('‘zzz’ 태그가 없습니다.');
  await search.fill('');
  await expect(tagNames(page)).toHaveCount(6);
  await expect(page.locator('#no-results')).toBeHidden();
  await expect(page.locator('#section-count')).toHaveText('6');
  expect(errors).toEqual([]);
});

test('a tag opens under the tags: its bookmarks and their folders, a folder in its window, by the keyboard too', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  const detail = page.locator('#tag-detail');
  await expect(detail).toBeHidden();

  // Pressed: '#태그 · 북마크 N개 · 폴더 M곳', the bookmarks with that tag (any spelling, no other tag)
  // and the folders they are in; told to a screen reader.
  await tagTile(page, 'ai').click();
  await expect(detail).toBeVisible();
  await expect(page.locator('#tag-detail-title')).toHaveText('#AI · 북마크 4개 · 폴더 2곳');
  await expect(tagTile(page, 'ai')).toHaveAttribute('aria-expanded', 'true');
  await expect(tagTile(page, 'ai')).toHaveAttribute('aria-controls', 'tag-detail');
  await expect(tagTile(page, '메모')).toHaveAttribute('aria-expanded', 'false');
  await expect(titles(page)).toHaveText(['A', 'B', 'C', 'M1']);
  await expect(page.locator('.tag-folder')).toHaveText(['맨 위 · 3', '음악 · 1']);
  await expect(page.locator('.tag-folder').nth(1)).toHaveAttribute('aria-label', '음악, 북마크 1개');
  // 맨 위 says where it goes in the switch's own word (전체).
  await expect(page.locator('.tag-folder').first()).toHaveAttribute('title', '북마크바에 바로 든 북마크입니다. 누르면 전체로 갑니다.');
  await expect(page.locator('#result-status')).toHaveText('#AI: 북마크 4개, 폴더 2곳');
  // Another tag: its own.
  await tagTile(page, '메모').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#메모 · 북마크 2개 · 폴더 2곳');
  await expect(titles(page)).toHaveText(['A', 'O1']);
  await expect(tagTile(page, 'ai')).toHaveAttribute('aria-expanded', 'false');
  // Pressed again, it closes.
  await tagTile(page, '메모').click();
  await expect(detail).toBeHidden();
  await expect(page.locator('#cards .card')).toHaveCount(0);

  // A folder opens in a folder window; 맨 위 (the bookmark bar's) goes to 전체.
  await tagTile(page, 'ai').click();
  await page.locator('.tag-folder', { hasText: '음악' }).click();
  await expect(page.locator('#folder-window')).toBeVisible();
  await expect(page.locator('#folder-window-title')).toHaveText('음악');
  await page.locator('#folder-window .folder-close:not(.folder-maximize)').click();
  await expect(page.locator('#folder-window')).toBeHidden();
  await page.locator('.tag-folder', { hasText: '맨 위' }).click();
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'all');
  await expect(page.locator('#tag-cloud')).toBeHidden();
  await expect(detail).toBeHidden();
  await expect(titles(page)).toHaveText(['A', 'B', 'C']);

  // The keyboard: ArrowDown from the search field to the first tag, one Tab stop among the tags, the
  // arrow keys between them, ArrowUp from the top row to 보여 줄 것.
  await chooseShow(page, 'tags');
  await expect(detail).toBeHidden();
  await page.locator('#search').focus();
  await page.keyboard.press('ArrowDown');
  await expect(tagTile(page, 'ai')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tagTile(page, '메모')).toBeFocused();
  await expect(page.locator('#tag-cloud .tag-tile[tabindex="0"]')).toHaveCount(1);
  await expect(tagTile(page, '메모')).toHaveAttribute('tabindex', '0');
  await page.keyboard.press('End');
  await expect(tagTile(page, '재즈')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tagTile(page, 'ai')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#show-switch [data-scope="tags"]')).toBeFocused();
  // Tab comes back to the tag focused last.
  await tagTile(page, '메모').focus();
  await page.locator('#search').focus();
  await page.keyboard.press('ArrowDown');
  await expect(tagTile(page, 'ai')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(tagTile(page, '메모')).toBeFocused();

  // Enter opens it, focus staying on it and a screen reader told what it holds; ArrowDown goes to
  // its first bookmark, ArrowUp from there back to it; Escape closes it, focus back on its tile.
  await page.keyboard.press('Enter');
  await expect(detail).toBeVisible();
  await expect(tagTile(page, '메모')).toBeFocused();
  await expect(page.locator('#result-status')).toHaveText('#메모: 북마크 2개, 폴더 2곳');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#cards .card').first().locator('.card-link')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(tagTile(page, '메모')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(detail).toBeHidden();
  await expect(tagTile(page, '메모')).toBeFocused();
  // Escape on the tile too; Enter in the search field opens the first tag found.
  await page.keyboard.press('Enter');
  await expect(detail).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(detail).toBeHidden();
  await expect(tagTile(page, '메모')).toBeFocused();
  await page.locator('#search').fill('재');
  await page.keyboard.press('Enter');
  await expect(page.locator('#tag-detail-title')).toHaveText('#재즈 · 북마크 1개 · 폴더 1곳');
  await expect(tagTile(page, '재즈')).toBeFocused();
  await expect(page.locator('.tag-folder')).toHaveText(['음악 › 재즈 · 1']);
  // A folder opened from the keyboard: focus into its window, and back to the folder when it closes.
  await page.locator('.tag-folder').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#folder-window-title')).toHaveText('재즈');
  await expect(page.locator('#folder-window .card-link').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#folder-window')).toBeHidden();
  await expect(page.locator('.tag-folder')).toBeFocused();
  await page.locator('#search').fill('');

  // F2 renames, Delete deletes: each asks first (canceled here).
  await tagTile(page, '메모').focus();
  await page.keyboard.press('F2');
  await expect(page.locator('#folder-name-dialog')).toBeVisible();
  await expect(page.locator('#folder-name-label')).toHaveText('#메모의 새 이름');
  await expect(page.locator('#folder-name-input')).toHaveValue('메모');
  await page.keyboard.press('Escape');
  await expect(page.locator('#folder-name-dialog')).toBeHidden();
  await expect(tagTile(page, '메모')).toBeFocused();
  await page.keyboard.press('Delete');
  await expect(page.locator('#confirm')).toBeVisible();
  await expect(page.locator('#confirm-message')).toHaveText('#메모을(를) 북마크 2개에서 뗄까요? 북마크는 지우지 않습니다.');
  await expect(page.locator('#confirm .confirm-delete')).toHaveText('태그 떼기');
  await page.keyboard.press('Escape');
  await expect(page.locator('#confirm')).toBeHidden();
  await expect(page.locator('#confirm .confirm-delete')).toHaveText('지우기');
  await expect(tagNames(page)).toHaveCount(6);
});

test('a tag is renamed (the name checked in the dialog), joined to a tag of that name after asking, or deleted, each with 되돌리기', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const urls = Object.keys(TAGS);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  const dialog = page.locator('#folder-name-dialog');
  const input = page.locator('#folder-name-input');
  const error = page.locator('#folder-name-error');
  const rename = page.locator('#folder-name-create');
  const status = page.locator('#status');

  // The dialog says why a name cannot be a tag's, the button off meanwhile.
  await tagTile(page, 'ai').click();
  await page.locator('#tag-rename').click();
  await expect(dialog).toBeVisible();
  await expect(page.locator('#folder-name-label')).toHaveText('#AI의 새 이름');
  await expect(input).toHaveValue('AI');
  await expect(rename).toHaveText('바꾸기');
  await expect(error).toHaveText('');
  for (const [text, reason] of [
    ['', '이름을 넣어 주세요.'],
    ['a b', '태그 이름에는 띄어쓰기나 쉼표를 쓸 수 없습니다.'],
    ['a,b', '태그 이름에는 띄어쓰기나 쉼표를 쓸 수 없습니다.'],
    ['x'.repeat(26), '태그는 25자까지 붙일 수 있습니다.'],
  ]) {
    await input.fill(text!);
    await expect(error, text).toHaveText(reason!);
    await expect(rename, text).toBeDisabled();
    await expect(input, text).toHaveAttribute('aria-invalid', 'true');
    // Enter does nothing then.
    await input.press('Enter');
    await expect(dialog).toBeVisible();
  }
  await input.fill('#인공지능');
  await expect(error).toHaveText('');
  await expect(input).not.toHaveAttribute('aria-invalid');
  await expect(rename).toBeEnabled();

  // Renamed: every spelling, on every bookmark; the tag stays open under its new name.
  await input.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page.locator('#tag-detail-title')).toHaveText('#인공지능 · 북마크 4개 · 폴더 2곳');
  await expect(tagNames(page)).toHaveText(['#인공지능', '#메모', '#blues', '#음악', '#읽기', '#재즈']);
  await expect(status).toContainText('#AI을(를) #인공지능(으)로 바꿨습니다.');
  await passSaveDelay(page);
  await expect
    .poll(() => storedTags(serviceWorker, urls))
    .toMatchObject({
      'https://a.example/': ['인공지능', '메모'],
      'https://b.example/': ['인공지능'],
      'https://c.example/': ['인공지능', '읽기'],
      'https://m1.example/': ['인공지능', '음악'],
    });
  // 되돌리기: each spelling as it was, and the tag open again.
  await status.locator('.gallery-status-action').click();
  await expect(status).toContainText('되돌렸습니다.');
  await expect(page.locator('#tag-detail-title')).toHaveText('#AI · 북마크 4개 · 폴더 2곳');
  await expect(tagTile(page, 'ai')).toBeFocused();
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, urls)).toEqual(TAGS);

  // The name of another tag joins them, after asking (the bookmarks with both keep one); the tag
  // is named as typed everywhere.
  await tagTile(page, '메모').click();
  await page.locator('#tag-rename').click();
  await input.fill('ai');
  await input.press('Enter');
  const confirm = page.locator('#confirm');
  await expect(confirm).toBeVisible();
  await expect(page.locator('#confirm-message')).toHaveText('#메모을(를) #ai에 합칠까요? 합친 태그는 북마크 5개에 붙고, 둘 다 붙어 있던 1개에는 하나만 남습니다.');
  await expect(confirm.locator('.confirm-delete')).toHaveText('합치기');
  await confirm.locator('.confirm-delete').click();
  await expect(confirm.locator('.confirm-delete')).toHaveText('지우기');
  await expect(page.locator('#tag-detail-title')).toHaveText('#ai · 북마크 5개 · 폴더 3곳');
  await expect(tagNames(page)).toHaveText(['#ai', '#blues', '#음악', '#읽기', '#재즈']);
  await expect(titles(page)).toHaveText(['A', 'B', 'C', 'M1', 'O1']);
  await expect(status).toContainText('#메모을(를) #ai에 합쳤습니다.');
  await passSaveDelay(page);
  await expect
    .poll(() => storedTags(serviceWorker, urls))
    .toEqual({
      'https://a.example/': ['ai'],
      'https://b.example/': ['ai'],
      'https://c.example/': ['ai', '읽기'],
      'https://m1.example/': ['ai', '음악'],
      'https://j1.example/': ['재즈', 'blues'],
      'https://o1.example/': ['ai'],
    });
  await status.locator('.gallery-status-action').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#메모 · 북마크 2개 · 폴더 2곳');
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, urls)).toEqual(TAGS);
  // Asked and canceled: nothing changes.
  await page.locator('#tag-rename').click();
  await input.fill('AI');
  await input.press('Enter');
  await expect(confirm).toBeVisible();
  await confirm.locator('.confirm-cancel').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#메모 · 북마크 2개 · 폴더 2곳');
  await expect(tagNames(page)).toHaveCount(6);

  // Deleted from every bookmark (they stay), after asking: closed, focus on the tag after it.
  await page.locator('#tag-delete').click();
  await expect(confirm).toBeVisible();
  await expect(page.locator('#confirm-message')).toHaveText('#메모을(를) 북마크 2개에서 뗄까요? 북마크는 지우지 않습니다.');
  await expect(confirm.locator('.confirm-delete')).toHaveText('태그 떼기');
  await confirm.locator('.confirm-delete').click();
  await expect(page.locator('#tag-detail')).toBeHidden();
  await expect(tagNames(page)).toHaveText(['#AI', '#blues', '#음악', '#읽기', '#재즈']);
  await expect(tagTile(page, 'blues')).toBeFocused();
  await expect(status).toContainText('#메모을(를) 북마크 2개에서 뗐습니다.');
  await passSaveDelay(page);
  await expect
    .poll(() => storedTags(serviceWorker, urls))
    .toMatchObject({ 'https://a.example/': ['AI'], 'https://o1.example/': [] });
  await status.locator('.gallery-status-action').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#메모 · 북마크 2개 · 폴더 2곳');
  await expect(tagTile(page, '메모')).toBeFocused();
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, urls)).toEqual(TAGS);

  // F2 on another tag's tile: renamed, its details open under the new name, focus on its tile.
  await tagTile(page, '읽기').focus();
  await page.keyboard.press('F2');
  await input.fill('책');
  await input.press('Enter');
  await expect(page.locator('#tag-detail-title')).toHaveText('#책 · 북마크 1개 · 폴더 1곳');
  await expect(tagTile(page, '책')).toBeFocused();
  await expect(tagTile(page, '책')).toHaveAttribute('aria-expanded', 'true');
  await status.locator('.gallery-status-action').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#읽기 · 북마크 1개 · 폴더 1곳');
  await expect(tagTile(page, '읽기')).toBeFocused();
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, urls)).toEqual(TAGS);
  await chooseShow(page, 'all');
  await expect(page.locator('#cards .card')).toHaveCount(3);
});

test('a tag renamed to its own name is spelled so everywhere, on pages this PC has no bookmark of too; spelled so already, nothing happens (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  // Bookmarked on another PC only.
  const elsewhere = 'https://elsewhere.example/';
  await setTags(serviceWorker, { ...TAGS, [elsewhere]: ['Blues'] });
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  const status = page.locator('#status');
  const detail = page.locator('#tag-detail');
  const renameToItself = async (key: string) => {
    await tagTile(page, key).focus();
    await page.keyboard.press('F2');
    // The dialog opens once the edits running have ended, a turn after F2, and its field is in the page
    // all the while: press() does not wait for it to show, so Enter could go to the closed dialog (079).
    await expect(page.locator('#folder-name-dialog')).toBeVisible();
    await expect(page.locator('#folder-name-input')).toHaveValue(key);
    await page.locator('#folder-name-input').press('Enter');
    await expect(page.locator('#folder-name-dialog')).toBeHidden();
  };

  // #읽기 is spelled so everywhere: nothing said, its details still closed, focus back on its tile.
  await renameToItself('읽기');
  await expect(tagTile(page, '읽기')).toBeFocused();
  await expect(detail).toBeHidden();
  await expect(status).toHaveText('');

  // #blues is, on this PC's bookmarks.
  await renameToItself('blues');
  await expect(status).toContainText('#blues의 철자를 하나로 맞췄습니다.');
  await expect(page.locator('#tag-detail-title')).toHaveText('#blues · 북마크 1개 · 폴더 1곳');
  await expect(tagTile(page, 'blues')).toBeFocused();
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, [elsewhere])).toEqual({ [elsewhere]: ['blues'] });
  await status.locator('.gallery-status-action').click();
  await expect(status).toContainText('되돌렸습니다.');
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, [elsewhere])).toEqual({ [elsewhere]: ['Blues'] });
});

test('되돌리기 of a rename whose bookmarks got other tags since says there is nothing to undo, the open tag as it was; focus to the tags, else the search field (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  const status = page.locator('#status');
  const title = page.locator('#tag-detail-title');

  // #읽기 is on C only, which gets a tag more on another PC once the new name is saved.
  await tagTile(page, '읽기').click();
  await page.locator('#tag-rename').click();
  await page.locator('#folder-name-input').fill('책');
  await page.locator('#folder-name-input').press('Enter');
  await expect(title).toHaveText('#책 · 북마크 1개 · 폴더 1곳');
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, ['https://c.example/'])).toEqual({ 'https://c.example/': ['AI', '책'] });
  await setTags(serviceWorker, { 'https://c.example/': ['AI', '책', '소설'] });
  await expect(tagTile(page, '소설')).toBeVisible();

  await status.locator('.gallery-status-action').click();
  await expect(status).toHaveText('그 뒤에 다시 바뀌어 되돌릴 것이 없습니다.');
  await expect(title).toHaveText('#책 · 북마크 1개 · 폴더 1곳');
  // Focus, gone with the 되돌리기 pressed, to the tags.
  await expect(tagTile(page, '책')).toBeFocused();

  // Pressed in 전체 (the toast outlasts leaving 태그): to the search field.
  const rename = async (to: string) => {
    await page.locator('#tag-rename').click();
    await page.locator('#folder-name-input').fill(to);
    await page.locator('#folder-name-input').press('Enter');
    await expect(title).toHaveText(`#${to} · 북마크 1개 · 폴더 1곳`);
  };
  await rename('고전');
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, ['https://c.example/'])).toEqual({ 'https://c.example/': ['AI', '고전', '소설'] });
  await chooseShow(page, 'all');
  await setTags(serviceWorker, { 'https://c.example/': ['AI', '고전'] });
  const tagsOfC = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^C$/ }) }).locator('.card-tag');
  await expect(tagsOfC).toHaveText(['#AI', '#고전']);
  await status.locator('.gallery-status-action').click();
  await expect(status).toHaveText('그 뒤에 다시 바뀌어 되돌릴 것이 없습니다.');
  await expect(page.locator('#search')).toBeFocused();

  // So when it is undone (080): the name is back, with focus in the search field.
  await chooseShow(page, 'tags');
  await tagTile(page, '고전').click();
  await rename('옛글');
  await chooseShow(page, 'all');
  await expect(tagsOfC).toHaveText(['#AI', '#옛글']);
  await status.locator('.gallery-status-action').click();
  await expect(tagsOfC).toHaveText(['#AI', '#고전']);
  await expect(page.locator('#search')).toBeFocused();

  // So when the tags cannot be read meanwhile (saved by a newer version on another PC).
  await chooseShow(page, 'tags');
  await tagTile(page, '고전').click();
  await rename('시');
  await chooseShow(page, 'all');
  await serviceWorker.evaluate(() => chrome.storage.sync.set({ m: { v: 99, r: 'newer', n: 1 } }));
  await expect(page.locator('#storage-warning')).toContainText('다른 기기에서 저장한 태그를 읽을 수 없어');
  await status.locator('.gallery-status-action').click();
  await expect(status).toHaveText('태그를 아직 읽지 못해 바꾸지 않았습니다.');
  await expect(page.locator('#search')).toBeFocused();
});

test('with no tags, 태그 says what to do and shows the bookmarks without tags; tags from another PC come in, an open tag gone closes', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  const empty = page.locator('#cards .tag-empty');
  await expect(empty).toContainText('아직 태그가 없습니다. 북마크에 태그를 붙이면 여기에 모여 보입니다.');
  await expect(page.locator('#tag-cloud')).toBeHidden();
  await expect(page.locator('#section-count')).toHaveText('0');
  await empty.locator('.tag-empty-untagged').click();
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'bookmarks');
  await expect(page.locator('#bookmark-filter [data-scope="untagged"]')).toHaveAttribute('aria-checked', 'true');
  await expect(titles(page)).toHaveText(['A', 'B', 'C', 'M1', 'J1', 'O1']);

  // Tags saved on another PC show as they come.
  await chooseShow(page, 'tags');
  await setTags(serviceWorker, TAGS);
  await expect(tagNames(page)).toHaveText(['#AI', '#메모', '#blues', '#음악', '#읽기', '#재즈']);
  await expect(empty).toHaveCount(0);
  await tagTile(page, '읽기').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#읽기 · 북마크 1개 · 폴더 1곳');
  // A change that keeps the open tag keeps it open, drawn again.
  await setTags(serviceWorker, { 'https://b.example/': ['ai', '읽기'] });
  await expect(page.locator('#tag-detail-title')).toHaveText('#읽기 · 북마크 2개 · 폴더 1곳');
  await expect(titles(page)).toHaveText(['B', 'C']);
  // The open tag gone: closed, and said so.
  await setTags(serviceWorker, { 'https://b.example/': ['ai'], 'https://c.example/': ['AI'] });
  await expect(page.locator('#tag-detail')).toBeHidden();
  await expect(page.locator('#status')).toHaveText('#읽기 태그가 없어져 닫았습니다.');
  await expect(tagNames(page)).toHaveText(['#AI', '#메모', '#blues', '#음악', '#재즈']);
  await expect(page.locator('#cards .card')).toHaveCount(0);
});

test('focus stays in 태그 when what had it goes: a tag renamed out of the search, the open tag gone with its last bookmark', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  const search = page.locator('#search');
  const detail = page.locator('#tag-detail');

  // F2 on #메모, found by '메', renamed #노트: open under its new name, which the words hide; focus to
  // the search field (no tag shows), not lost.
  await search.fill('메');
  await search.press('Enter');
  await expect(tagTile(page, '메모')).toBeFocused();
  await page.keyboard.press('F2');
  await page.locator('#folder-name-input').fill('노트');
  await page.locator('#folder-name-input').press('Enter');
  await expect(page.locator('#tag-detail-title')).toHaveText('#노트 · 북마크 2개 · 폴더 2곳');
  await expect(tagNames(page)).toHaveCount(0);
  await expect(search).toBeFocused();
  await search.fill('');

  // #읽기 is on C only: taken off C in its tag editor, the tag goes and its details close; focus to the
  // tags' Tab stop (the first tag), not lost.
  await tagTile(page, '읽기').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#읽기 · 북마크 1개 · 폴더 1곳');
  const card = page.locator('#cards .card').first();
  await card.hover();
  await card.locator('.card-tags-edit').click();
  const editor = card.locator('.card-tags-form-input');
  await expect(editor).toBeFocused();
  await editor.press('Backspace');
  await editor.press('Backspace');
  await editor.press('Escape');
  await expect(detail).toBeHidden();
  await expect(page.locator('#status')).toHaveText('#읽기 태그가 없어져 닫았습니다.');
  await expect(tagTile(page, 'ai')).toBeFocused();

  // #재즈 is on J1 only: J1 deleted from the keyboard, the tag goes with it; focus to the tags again.
  await tagTile(page, '재즈').click();
  await page.locator('#cards .card-link').first().focus();
  await page.keyboard.press('Delete');
  await page.locator('#confirm .confirm-delete').click();
  await expect(detail).toBeHidden();
  await expect(tagTile(page, '재즈')).toHaveCount(0);
  await expect(tagTile(page, 'ai')).toBeFocused();
});

test('Shift+Tab from a tag’s first tile, its tags changed, goes to the folder before it, drawn again with them (080)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1000, height: 800 });
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  await tagTile(page, 'ai').click();
  await expect(titles(page)).toHaveText(['A', 'B', 'C', 'M1']);
  const folder = page.locator('#tag-folders .tag-folder').last();
  const first = page.locator('#cards .card:not([hidden])').first();
  const editTags = async () => {
    await first.hover();
    await first.locator('.card-tags-edit').click();
    await expect(first.locator('.card-tags-form-input')).toBeFocused();
  };
  await editTags();
  await page.keyboard.type('소설');
  await page.keyboard.press('Shift+Tab');
  await expect(first.locator('.card-tag')).toHaveText(['#AI', '#메모', '#소설']);
  await expect(folder).toBeFocused();
  // The tag itself taken off: the tile leaves the list, the folders stay.
  await editTags();
  await first.locator('.card-tags-form-remove').first().click();
  await page.keyboard.press('Shift+Tab');
  await expect(titles(page)).toHaveText(['B', 'C', 'M1']);
  await expect(folder).toBeFocused();
});

test('a tag gone on another PC while its dialog is open is said once, and focus stays in 태그', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  // What the status line says from here on, each time it is said.
  await page.evaluate(() => {
    const said: string[] = [];
    (window as unknown as { said: string[] }).said = said;
    const status = document.getElementById('status')!;
    new MutationObserver((records) => {
      for (const record of records) for (const node of record.addedNodes) if (node.nodeType === Node.TEXT_NODE && node.textContent) said.push(node.textContent);
    }).observe(status, { childList: true });
  });
  const said = () => page.evaluate(() => (window as unknown as { said: string[] }).said);
  const detail = page.locator('#tag-detail');

  // 이름 바꾸기 from the details of #읽기 (on C only); taken off C on another PC meanwhile: its details
  // close and say so; the name given then changes nothing and says nothing more.
  await tagTile(page, '읽기').click();
  await page.locator('#tag-rename').click();
  await expect(page.locator('#folder-name-dialog')).toBeVisible();
  await setTags(serviceWorker, { 'https://c.example/': ['AI'] });
  await expect(detail).toBeHidden();
  await expect(page.locator('#status')).toHaveText('#읽기 태그가 없어져 닫았습니다.');
  await page.locator('#folder-name-input').fill('독서');
  await page.locator('#folder-name-input').press('Enter');
  await expect(page.locator('#folder-name-dialog')).toBeHidden();
  // Focus to the tags' Tab stop (the tag focused last is gone: the first), not lost with the details.
  await expect(tagTile(page, 'ai')).toBeFocused();
  await expect(tagNames(page)).toHaveText(['#AI', '#메모', '#blues', '#음악', '#재즈']);
  await page.waitForTimeout(300);
  expect(await said()).toEqual(['#읽기 태그가 없어져 닫았습니다.']);

  // 지우기 from the details of #재즈 (on J1 only), taken off on another PC while it asks: canceled,
  // focus to the tags too.
  await tagTile(page, '재즈').click();
  await page.locator('#tag-delete').click();
  await expect(page.locator('#confirm')).toBeVisible();
  await setTags(serviceWorker, { 'https://j1.example/': ['blues'] });
  await expect(detail).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#confirm')).toBeHidden();
  await expect(tagTile(page, 'ai')).toBeFocused();

  // F2 on a tag not open, gone on another PC while its name is asked: said once, by the rename.
  await tagTile(page, '음악').focus();
  await page.keyboard.press('F2');
  await expect(page.locator('#folder-name-dialog')).toBeVisible();
  await setTags(serviceWorker, { 'https://m1.example/': ['AI'] });
  await expect(tagTile(page, '음악')).toHaveCount(0);
  await page.locator('#folder-name-input').press('Enter');
  await expect(page.locator('#folder-name-dialog')).toBeHidden();
  await expect(page.locator('#status')).toHaveText('#음악 태그가 없어져 닫았습니다.');
  await expect(tagTile(page, 'ai')).toBeFocused();
  await page.waitForTimeout(300);
  expect(await said()).toEqual(['#읽기 태그가 없어져 닫았습니다.', '#재즈 태그가 없어져 닫았습니다.', '#음악 태그가 없어져 닫았습니다.']);
});

test('N makes no folder in 태그 but in a folder window in front, where it shows', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  const folders = (id: string) => serviceWorker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).filter((node) => !node.url).map((node) => node.title), id);
  const before = await folders('1');

  // No folder tile shows here, nor 새 폴더: nothing is made out of sight.
  await tagTile(page, 'ai').focus();
  await page.keyboard.press('n');
  await page.waitForTimeout(300);
  await expect(page.locator('#folder-name-dialog')).toBeHidden();
  expect(await folders('1')).toEqual(before);

  // A folder of the open tag's in a window in front: made there, as anywhere.
  await tagTile(page, 'ai').click();
  await page.locator('.tag-folder', { hasText: '음악' }).click();
  await expect(page.locator('#folder-window-title')).toHaveText('음악');
  await page.keyboard.press('n');
  await expect(page.locator('#folder-name-dialog')).toBeVisible();
  await page.locator('#folder-name-input').fill('새 음악');
  await page.locator('#folder-name-input').press('Enter');
  await expect.poll(() => folders(music)).toContain('새 음악');
  await expect(page.locator('#folder-window .folder-name', { hasText: '새 음악' })).toBeVisible();
  expect(await folders('1')).toEqual(before);
});

test('a tag in many folders shows the ones holding most of its bookmarks first, the rest behind 폴더 N곳 더 보기', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  // 폴더1 to 폴더11, folder k holding k bookmarks with #여행.
  const urls = await serviceWorker.evaluate(async () => {
    const made: string[] = [];
    for (let k = 1; k <= 11; k += 1) {
      const folder = await chrome.bookmarks.create({ parentId: '1', title: `폴더${k}` });
      for (let j = 0; j < k; j += 1) {
        const url = `https://f${k}-${j}.example/`;
        await chrome.bookmarks.create({ parentId: folder.id, title: `F${k}-${j}`, url });
        made.push(url);
      }
    }
    return made;
  });
  await setTags(serviceWorker, Object.fromEntries(urls.map((url) => [url, ['여행']])));
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  await tagTile(page, '여행').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#여행 · 북마크 66개 · 폴더 11곳');
  // The eight holding most, most first; the rest behind one pill; the bookmarks right under them.
  await expect(page.locator('.tag-folder')).toHaveText(['폴더11 · 11', '폴더10 · 10', '폴더9 · 9', '폴더8 · 8', '폴더7 · 7', '폴더6 · 6', '폴더5 · 5', '폴더4 · 4']);
  const more = page.locator('.tag-folders-more');
  await expect(more).toHaveText('폴더 3곳 더 보기');
  await expect(page.locator('#cards .card').first()).toBeInViewport();

  // Pressed (from the keyboard here): the rest show in its place, focus on the first of them.
  await more.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.tag-folder')).toHaveCount(11);
  await expect(page.locator('.tag-folder').nth(8)).toHaveText('폴더3 · 3');
  await expect(page.locator('.tag-folder').nth(8)).toBeFocused();
  await expect(more).toHaveCount(0);
  // Kept while the tag stays open, drawn again for a change of the tags.
  await setTags(serviceWorker, { [urls[0]!]: ['여행', '바다'] });
  await expect(tagTile(page, '바다')).toBeVisible();
  await expect(page.locator('.tag-folder')).toHaveCount(11);
  // Opened again: the first eight.
  await tagTile(page, '바다').click();
  await tagTile(page, '여행').click();
  await expect(page.locator('.tag-folder')).toHaveCount(8);
  await expect(more).toHaveText('폴더 3곳 더 보기');

  // Drawn again for a change on another PC with focus on it: kept on it; with no folder left behind it
  // (#여행 gone from 폴더1 to 폴더3), on the last folder, in its place.
  await more.focus();
  await setTags(serviceWorker, { [urls[0]!]: ['바다'] });
  await expect(more).toHaveText('폴더 2곳 더 보기');
  await expect(more).toBeFocused();
  await setTags(serviceWorker, Object.fromEntries(urls.slice(1, 6).map((url) => [url, ['바다']])));
  await expect(more).toHaveCount(0);
  await expect(page.locator('.tag-folder').last()).toHaveText('폴더4 · 4');
  await expect(page.locator('.tag-folder').last()).toBeFocused();
});

test('in the dark theme over a picture, the tools and an open tag’s folders read at 4.5:1 on its brightest part, pointed at or not (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await openGallery(page, extensionId);
  // As a first start opens: the dark theme, over a picture.
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-backdrop-layer', 'picture');
  /** The contrast of `locator`'s words, then with the pointer on `target` (it, or the box it is in). */
  const both = async (locator: Locator, target = locator) => {
    await page.mouse.move(0, 0);
    const still = await contrastOver(locator, HARDEST_PIXEL.dark);
    await target.hover();
    return [still, await contrastOver(locator, HARDEST_PIXEL.dark)];
  };

  // The section's tools lie on the picture itself.
  const tools = page.locator('.section-tools').locator('.tool-button, .gallery-sort').filter({ visible: true });
  expect(await tools.count()).toBeGreaterThan(1);
  for (const tool of await tools.all()) for (const value of await both(tool)) expect(value, await tool.evaluate((element) => element.id)).toBeGreaterThanOrEqual(4.5);

  // An open tag's folders: glass on its box, which scrolls over the picture.
  await chooseShow(page, 'tags');
  await tagTile(page, 'ai').click();
  const folders = page.locator('.tag-folder');
  await expect(folders).toHaveText(['맨 위 · 3', '음악 · 1']);
  for (const folder of await folders.all()) {
    for (const part of [folder.locator('.tag-folder-name'), folder.locator('.tag-folder-count')]) {
      for (const value of await both(part, folder)) expect(value, (await part.textContent()) ?? '').toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('태그 chosen, its tiles come in one after another as the tiles do; drawn again, or with less motion, at once', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  // 14 tags: from the 13th on, they come in together.
  const names = Array.from({ length: 14 }, (_, i) => `t${String(i + 1).padStart(2, '0')}`);
  await setTags(serviceWorker, { 'https://a.example/': names.slice(0, 10), 'https://b.example/': names.slice(10) });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openGallery(page, extensionId);
  /** Each tile's animation and its turn (--i), in order. */
  const entrance = () =>
    page.locator('#tag-cloud .tag-tile').evaluateAll((tiles) => tiles.map((tile) => [getComputedStyle(tile).animationName, getComputedStyle(tile).getPropertyValue('--i').trim()]));
  await chooseShow(page, 'tags');
  await expect(tagNames(page)).toHaveCount(14);
  const shown = await entrance();
  expect(shown.map(([name]) => name)).toEqual(Array(14).fill('tile-in'));
  expect(shown.map(([, turn]) => turn)).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '12']);

  // Drawn again (another order, a tag opened, a change of the tags): at once.
  await page.locator('#tag-sort').selectOption('name');
  expect((await entrance()).map(([name]) => name)).toEqual(Array(14).fill('none'));
  await tagTile(page, 't01').click();
  expect((await entrance()).map(([name]) => name)).toEqual(Array(14).fill('none'));
  await setTags(serviceWorker, { 'https://c.example/': ['t15'] });
  await expect(tagNames(page)).toHaveCount(15);
  expect((await entrance()).map(([name]) => name)).toEqual(Array(15).fill('none'));

  // Chosen again: in again. With less motion asked for: at once.
  await chooseShow(page, 'all');
  await chooseShow(page, 'tags');
  expect((await entrance()).map(([name]) => name)).toEqual(Array(15).fill('tile-in'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await chooseShow(page, 'all');
  await chooseShow(page, 'tags');
  expect((await entrance()).map(([name]) => name)).toEqual(Array(15).fill('none'));
});

test('a tag editor open is saved and closed before a tag is renamed', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  await setTags(serviceWorker, TAGS);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  await chooseShow(page, 'tags');
  await tagTile(page, 'ai').click();
  const card = page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: /^B$/ }) });
  await card.hover();
  await card.locator('.card-tags-edit').click();
  const editor = card.locator('.card-tags-form-input');
  await expect(editor).toBeFocused();
  await editor.fill('임시');
  await page.locator('#tag-rename').click();
  // The editor saved what was typed and closed before the dialog opened.
  await expect(page.locator('#folder-name-dialog')).toBeVisible();
  await expect(page.locator('.card-tags-form-input')).toHaveCount(0);
  await expect(page.locator('#folder-name-input')).toHaveValue('AI');
  await page.locator('#folder-name-input').fill('인공지능');
  await page.locator('#folder-name-input').press('Enter');
  await expect(page.locator('#tag-detail-title')).toHaveText('#인공지능 · 북마크 4개 · 폴더 2곳');
  await expect(card.locator('.card-tag')).toHaveText(['#인공지능', '#임시']);
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, ['https://b.example/'])).toEqual({ 'https://b.example/': ['인공지능', '임시'] });
});

test('with 3,000 bookmarks, 태그 shows and a tag opens in the time thousands may take (5 s)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    const folders: chrome.bookmarks.BookmarkTreeNode[] = [];
    for (let i = 0; i < 30; i += 1) folders.push(await chrome.bookmarks.create({ parentId: '1', title: `폴더 ${i}` }));
    await Promise.all(
      Array.from({ length: 3000 }, (_, i) =>
        chrome.bookmarks.create({ parentId: folders[i % folders.length]!.id, title: `항목 ${i}`, url: `https://site${i}.example/` }),
      ),
    );
  });
  const names = ['힙합', 'lofi', '재즈', '공부', '운동', '요리', '여행', 'k-pop', '뉴스', '개발'];
  await setTags(serviceWorker, Object.fromEntries(Array.from({ length: 3000 }, (_, i) => [`https://site${i}.example/`, ['모두', names[i % 10]!]])));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator('#count')).toHaveText('북마크 3,000개');
  await expect(page.locator('#cards .folder-card')).toHaveCount(30);

  let started = Date.now();
  await page.locator('#show-switch [data-scope="tags"]').click();
  await expect(tagNames(page)).toHaveCount(11);
  expect(Date.now() - started).toBeLessThan(THOUSANDS_MS);
  await expect(tagNames(page).first()).toHaveText('#모두');

  started = Date.now();
  await tagTile(page, '모두').click();
  await expect(page.locator('#tag-detail-title')).toHaveText('#모두 · 북마크 3,000개 · 폴더 30곳');
  await expect(page.locator('#cards .card')).toHaveCount(3000);
  expect(Date.now() - started).toBeLessThan(THOUSANDS_MS);
});
