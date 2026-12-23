import type { Page, Worker } from '@playwright/test';
import { chooseShow, expect, grantPreviews, installModule, passSaveDelay, shownChoice, test } from './fixtures';
import { solidPng } from './png';

async function seed(worker: Worker, items: { title: string; url: string }[]) {
  return worker.evaluate(async (list) => {
    // The bookmark bar is the gallery's outer view.
    const folder = { id: '1' };
    const ids: string[] = [];
    for (const item of list) ids.push((await chrome.bookmarks.create({ parentId: folder.id, ...item })).id);
    return ids;
  }, items);
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** Opens the card's tag editor and returns its field (focused). */
async function openTags(page: Page, index: number) {
  const card = page.locator('.card').nth(index);
  await card.hover();
  await card.locator('.card-tags-edit').click();
  const input = card.locator('.card-tags-form-input');
  await expect(input).toBeFocused();
  return input;
}

/** Replaces the card's tags: removes every chip with Backspace (twice each), types `text`, then closes with Enter. */
async function setTags(page: Page, index: number, text: string) {
  const input = await openTags(page, index);
  const chips = page.locator('.card').nth(index).locator('.card-tags-form-chip');
  for (let left = await chips.count(); left > 0; left -= 1) {
    await input.press('Backspace');
    await input.press('Backspace');
  }
  await expect(chips).toHaveCount(0);
  await input.fill(text);
  // Enter makes a chip of the text left after the last separator, then Enter in the empty field closes.
  if ((await input.inputValue()) !== '') await input.press('Enter');
  await expect(input).toHaveValue('');
  await input.press('Enter');
  await expect(page.locator('.card-tags-form-input')).toHaveCount(0);
}

function chipTexts(page: Page, index: number) {
  return page.locator('.card').nth(index).locator('.card-tag').allTextContents();
}

function editorChips(page: Page, index: number) {
  return page.locator('.card').nth(index).locator('.card-tags-form-chip > span').allTextContents();
}

async function installStore(serviceWorker: Worker) {
  await installModule(serviceWorker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(serviceWorker, 'src/storage/url-key.ts', 'urlKeyModule');
}

type StoreGlobals = {
  storeModule: typeof import('../../src/storage/metadata-store');
  urlKeyModule: typeof import('../../src/storage/url-key');
  /** Where a test installs it too (savedTags). */
  codecModule: typeof import('../../src/storage/codec');
};

/** Saves tags for `url` from the service worker, as another PC would (needs installStore). */
function remoteSet(serviceWorker: Worker, url: string, tags: string[]) {
  return serviceWorker.evaluate(
    async ({ url, tags }) => {
      const g = globalThis as unknown as StoreGlobals;
      const store = await g.storeModule.MetadataStore.open();
      store.setTags(await g.urlKeyModule.urlKey(url), tags);
      await store.flush();
    },
    { url, tags },
  );
}

/** The tags of `url` as saved in storage.sync (needs installStore). */
function storedTags(serviceWorker: Worker, url: string) {
  return serviceWorker.evaluate(async (url) => {
    const g = globalThis as unknown as StoreGlobals;
    const store = await g.storeModule.MetadataStore.open();
    return store.getTags(await g.urlKeyModule.urlKey(url));
  }, url);
}

/**
 * The tags of `url` just as storage.sync holds them (079), read without a store, which would clean
 * tags against the rules on the way (needs installStore and src/storage/codec.ts as codecModule).
 */
function savedTags(serviceWorker: Worker, url: string) {
  return serviceWorker.evaluate(async (url) => {
    const g = globalThis as unknown as StoreGlobals;
    const saved = g.codecModule.assemble(await chrome.storage.sync.get(null));
    if (saved.state !== 'ready') return saved.state;
    return g.codecModule.decodeMetadata(saved.text).tags.get(await g.urlKeyModule.urlKey(url)) ?? [];
  }, url);
}

test('adds tags to a card, shows them, and keeps them in storage.sync across reloads', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    { title: '힙합 영상', url: 'https://www.youtube.com/watch?v=aaaaaaaaaaa' },
    { title: '재즈', url: 'https://jazz.example/' },
  ]);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);

  await setTags(page, 0, '#힙합, lofi , 힙합');
  expect(await chipTexts(page, 0)).toEqual(['#힙합', '#lofi']);
  await expect(page.locator('.tag-chip')).toHaveText(['#lofi 1', '#힙합 1']);

  // The editor starts with the current tags as chips and an empty field.
  const card = page.locator('.card').first();
  const input = await openTags(page, 0);
  expect(await editorChips(page, 0)).toEqual(['#힙합', '#lofi']);
  await expect(card.locator('.card-tags-form-remove').first()).toHaveAttribute('aria-label', /^태그 삭제: /);
  await expect(input).toHaveValue('');
  await input.press('Escape');
  await expect(card.locator('.card-tags-edit')).toBeFocused();

  // Saved to storage.sync (after the debounce) and shown again after a reload.
  await passSaveDelay(page);
  await expect
    .poll(() => serviceWorker.evaluate(async () => Object.keys(await chrome.storage.sync.get(null)).sort()))
    .toEqual(['c0', 'm']);
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  expect(await chipTexts(page, 0)).toEqual(['#힙합', '#lofi']);
  expect(await chipTexts(page, 1)).toEqual([]);
});

test('bookmarks of the same page share tags (same URL, other YouTube link forms)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    { title: 'watch', url: 'https://www.youtube.com/watch?v=bbbbbbbbbbb' },
    { title: 'short link', url: 'https://youtu.be/bbbbbbbbbbb?si=share' },
    { title: 'copy', url: 'https://www.youtube.com/watch?v=bbbbbbbbbbb' },
    { title: 'other', url: 'https://other.example/' },
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await setTags(page, 1, '명곡');
  for (const index of [0, 1, 2]) expect(await chipTexts(page, index)).toEqual(['#명곡']);
  expect(await chipTexts(page, 3)).toEqual([]);
  await expect(page.locator('.tag-chip')).toHaveText(['#명곡 3']);
});

test('tags that differ only in letter case are one tag on the rail and in the suggestions, its bookmarks counted together, each kept as saved (078)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const ids = await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
    { title: 'C', url: 'https://c.example/' },
    { title: 'D', url: 'https://d.example/' },
  ]);
  await installStore(serviceWorker);
  await remoteSet(serviceWorker, 'https://a.example/', ['AI', '재즈']);
  await remoteSet(serviceWorker, 'https://b.example/', ['ai']);
  await remoteSet(serviceWorker, 'https://c.example/', ['AI']);
  const revision = () => serviceWorker.evaluate(async () => ((await chrome.storage.sync.get('m')).m as { r: string }).r);
  const saved = await revision();
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);

  // One chip, named by the spelling more bookmarks have, counting the bookmarks of both.
  const chips = page.locator('#tag-bar .tag-chip');
  await expect(chips).toHaveText(['#AI 3', '#재즈 1']);
  await expect(chips.first()).toHaveAttribute('data-tag-key', 'ai');
  await expect(chips.first()).toHaveAttribute('data-tag', 'AI');
  // Each bookmark keeps its own spelling: opening the gallery saved nothing, nor later (the time a save
  // waits passed, and a moment for its write).
  expect(await chipTexts(page, 1)).toEqual(['#ai']);
  await passSaveDelay(page);
  await page.waitForTimeout(300);
  expect(await revision()).toBe(saved);
  expect(await storedTags(serviceWorker, 'https://b.example/')).toEqual(['ai']);

  // Offered once in the tag editor.
  const input = await openTags(page, 3);
  await expect(page.locator('.card').nth(3).locator('.card-tags-suggestion')).toHaveText(['#AI', '#재즈']);
  await input.press('Escape');

  // Pressed, it shows the bookmarks of both spellings; the arrows move along the tags.
  const visibleTitles = () => page.locator('.card:not([hidden]) .card-title').allTextContents();
  await chips.first().click();
  await expect(page.locator('#search')).toHaveValue('#AI');
  await expect(chips.first()).toHaveAttribute('aria-pressed', 'true');
  expect(await visibleTitles()).toEqual(['A', 'B', 'C']);
  await chips.first().click();
  await expect(page.locator('#search')).toHaveValue('');
  await chips.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(chips.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(chips.first()).toBeFocused();

  // Counted again when tags change (here: on another PC) and when bookmarks do.
  await remoteSet(serviceWorker, 'https://d.example/', ['AI']);
  await expect(chips).toHaveText(['#AI 4', '#재즈 1']);
  await serviceWorker.evaluate((id) => chrome.bookmarks.remove(id), ids[2]!);
  await expect(chips).toHaveText(['#AI 3', '#재즈 1']);
});

test('filters cards by tag from the search box and the tag bar', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
    { title: 'C', url: 'https://c.example/' },
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await setTags(page, 0, '힙합, 공부');
  await setTags(page, 1, 'HipHop');
  await setTags(page, 2, '힙합');

  const visibleTitles = () => page.locator('.card:not([hidden]) .card-title').allTextContents();
  const search = page.locator('#search');
  // Searching tags only: words with "#" (054: no scope buttons).
  await expect(search).toHaveAttribute('placeholder', '제목·주소·#태그 검색');

  await search.fill('#힙합');
  expect(await visibleTitles()).toEqual(['A', 'C']);
  // The header keeps the whole count (050); the section heading has the number found.
  await expect(page.locator('#count')).toHaveText('북마크 3개');
  await expect(page.locator('#section-count')).toHaveText('2');

  await search.fill('#hiphop');
  expect(await visibleTitles()).toEqual(['B']);

  await search.fill('#힙합 #공부');
  expect(await visibleTitles()).toEqual(['A']);

  await search.fill('#재즈');
  expect(await visibleTitles()).toEqual([]);
  await expect(page.locator('#no-results')).toHaveText('‘#재즈’에 맞는 북마크가 없습니다.');

  await search.fill('');
  expect(await visibleTitles()).toEqual(['A', 'B', 'C']);
  await expect(page.locator('#count')).toHaveText('북마크 3개');
  await expect(page.locator('#no-results')).toBeHidden();

  // Tag bar: a chip filters to its tag, pressing it again clears the filter.
  const chip = page.locator('.tag-chip', { hasText: '#공부' });
  await chip.click();
  await expect(search).toHaveValue('#공부');
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  expect(await visibleTitles()).toEqual(['A']);
  await chip.click();
  await expect(search).toHaveValue('');
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  expect(await visibleTitles()).toEqual(['A', 'B', 'C']);

  // The rail is the tags only (059): 전체 and the other views are in 보여 줄 것 (078). A chip pressed in
  // 태그 없음 (nothing there has tags) looks in 전체; pressed again it clears the words only.
  await expect(page.locator('#tag-bar .rail-category, #tag-bar .tag-all')).toHaveCount(0);
  await chooseShow(page, 'untagged');
  await chip.click();
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'all');
  await expect(page.locator('#bookmark-filter')).toBeHidden();
  await expect(search).toHaveValue('#공부');
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#section-name')).toHaveText('#공부');
  expect(await visibleTitles()).toEqual(['A']);
  await chooseShow(page, 'duplicates');
  // In another view the heading reads the words as typed, as for any search there.
  await expect(page.locator('#section-name')).toHaveText('중복 · ‘#공부’');
  await chip.click();
  await expect(search).toHaveValue('');
  await expect(page.locator('#bookmark-filter [aria-checked="true"]')).toHaveAttribute('data-scope', 'duplicates');
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  // In 북마크 (078) a chip narrows 북마크 itself, the tag as the heading's words; × clears them there.
  await chooseShow(page, 'bookmarks');
  await chip.click();
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'bookmarks');
  await expect(page.locator('#bookmark-filter [aria-checked="true"]')).toHaveAttribute('data-scope', 'bookmarks');
  await expect(page.locator('#section-name')).toHaveText('북마크 · #공부');
  expect(await visibleTitles()).toEqual(['A']);
  await page.locator('#search-clear').click();
  await expect(search).toHaveValue('');
  await expect(shownChoice(page)).toHaveAttribute('data-scope', 'bookmarks');
  await expect(page.locator('#section-name')).toHaveText('북마크');
  expect(await visibleTitles()).toEqual(['A', 'B', 'C']);
  await chooseShow(page, 'all');
  expect(await visibleTitles()).toEqual(['A', 'B', 'C']);

  // The filter stays applied when tags change while searching.
  await search.fill('#힙합');
  expect(await visibleTitles()).toEqual(['A', 'C']);
  // C is the third card still: B, hidden between the results, keeps its place (079).
  await expect(page.locator('.card .card-title').nth(2)).toHaveText('C');
  await setTags(page, 2, '재즈');
  expect(await visibleTitles()).toEqual(['A']);
});

test('removing every tag clears the card and the tag bar', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await setTags(page, 0, '임시');
  await expect(page.locator('#tag-bar')).toBeVisible();
  await setTags(page, 0, ' , ');
  expect(await chipTexts(page, 0)).toEqual([]);
  await expect(page.locator('#tag-bar .tag-chip')).toHaveCount(0);
});

test('tags saved on another PC show up live, and an open tag field is not wiped out', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await installStore(serviceWorker);

  await remoteSet(serviceWorker, 'https://a.example/', ['원격']);
  await expect.poll(() => chipTexts(page, 0)).toEqual(['#원격']);

  // While a tag editor is open, the remote change waits.
  const input = await openTags(page, 1);
  await input.fill('입력중');
  await remoteSet(serviceWorker, 'https://a.example/', ['원격', '둘째']);
  await page.waitForTimeout(500);
  await expect(input).toHaveValue('입력중');
  await input.press('Enter');
  expect(await editorChips(page, 1)).toEqual(['#입력중']);
  await input.press('Enter');
  await expect.poll(() => chipTexts(page, 0)).toEqual(['#원격', '#둘째']);
  expect(await chipTexts(page, 1)).toEqual(['#입력중']);
});

test('tags saved earlier with a space still show, filter by their chip, and can be removed', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
  ]);
  await installStore(serviceWorker);
  await remoteSet(serviceWorker, 'https://a.example/', ['lo fi', '재즈']);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  expect(await chipTexts(page, 0)).toEqual(['#lo fi', '#재즈']);

  const visibleTitles = () => page.locator('.card:not([hidden]) .card-title').allTextContents();
  const spaced = page.locator('.tag-chip', { hasText: '#lo fi' });
  await spaced.click();
  // In 전체, each of its words looked for in tags.
  await expect(page.locator('#search')).toHaveValue('#lo #fi');
  await expect(spaced).toHaveAttribute('aria-pressed', 'true');
  expect(await visibleTitles()).toEqual(['A']);
  await spaced.click();
  await expect(page.locator('#search')).toHaveValue('');

  await openTags(page, 0);
  expect(await editorChips(page, 0)).toEqual(['#lo fi', '#재즈']);
  await page.locator('.card').first().getByRole('button', { name: '태그 삭제: lo fi' }).click();
  expect(await editorChips(page, 0)).toEqual(['#재즈']);
  await page.locator('.card-tags-form-input').press('Escape');
  expect(await chipTexts(page, 0)).toEqual(['#재즈']);
});

test('tags work for bookmarks that cannot be renamed or opened as links', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [{ title: '북마클릿', url: 'javascript:alert(1)' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await setTags(page, 0, '도구');
  expect(await chipTexts(page, 0)).toEqual(['#도구']);
});

test('warns when the sync space is nearly full and when a save does not fit', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  // Fill storage.sync with other data, as if it were nearly full.
  await serviceWorker.evaluate(async () => {
    const filler: Record<string, string> = {};
    for (let i = 0; i < 12; i += 1) filler[`filler${i}`] = 'x'.repeat(8000);
    // Leave less room than ten long tags take.
    filler.filler12 = 'x'.repeat(5900);
    await chrome.storage.sync.set(filler);
  });
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  await expect(page.locator('#storage-warning')).toContainText('동기화 저장 공간(태그·썸네일·폴더 꾸미기)을 9');
  // The header's line says so too (hidden while all is well, 051: home.spec.ts).
  await expect(page.locator('.home-sync')).toBeVisible();
  await expect(page.locator('.home-sync')).toHaveText('저장 확인 필요');

  await setTags(page, 0, Array.from({ length: 10 }, (_, i) => `${i}${'가'.repeat(24)}`).join(', '));
  await passSaveDelay(page);
  await expect(page.locator('#storage-warning')).toContainText('동기화 저장 공간(태그·썸네일·폴더 꾸미기)이 가득 차');
  // The tags stay on screen even though they could not be saved.
  expect((await chipTexts(page, 0)).length).toBe(10);
});

test('storage.sync not telling how much it holds leaves no error uncaught, as the page opens or a while after a tag is given (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const sync = (globalThis as { chrome?: typeof chrome }).chrome?.storage?.sync;
    if (sync) sync.getBytesInUse = (() => Promise.reject(new Error('no answer'))) as typeof sync.getBytesInUse;
  });
  await page.clock.install();
  await openGallery(page, extensionId);
  await setTags(page, 0, 'lofi');
  // The save cannot measure storage either, and says so; the space is checked 2.5 s after the change.
  await page.clock.runFor(2_600);
  await expect(page.locator('#status')).toHaveText('태그를 저장하지 못했습니다. 잠시 뒤 다시 저장합니다. (no answer)');
  await page.waitForTimeout(300);
  expect(errors).toEqual([]);
});

test('Escape and Enter in the tag field during input-method composition do not end editing', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const card = page.locator('.card').first();
  await card.locator('.card-tags-edit').click();
  const input = card.locator('.card-tags-form-input');
  await input.fill('한글');
  await input.evaluate((el: HTMLInputElement) => {
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    el.form!.requestSubmit();
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  });
  await expect(input).toBeVisible();
  await input.evaluate((el: HTMLInputElement) => el.dispatchEvent(new CompositionEvent('compositionend')));
  await input.press('Enter');
  expect(await editorChips(page, 0)).toEqual(['#한글']);

  // A space or comma typed while composing is split only once the composition ends.
  await input.evaluate((el: HTMLInputElement) => {
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    el.value = '재즈 힙';
    el.dispatchEvent(new InputEvent('input', { isComposing: true, bubbles: true }));
  });
  await expect(input).toHaveValue('재즈 힙');
  expect(await editorChips(page, 0)).toEqual(['#한글']);
  await input.evaluate((el: HTMLInputElement) => el.dispatchEvent(new CompositionEvent('compositionend')));
  expect(await editorChips(page, 0)).toEqual(['#한글', '#재즈']);
  await expect(input).toHaveValue('힙');

  // Backspace during composition belongs to the input method.
  await input.evaluate((el: HTMLInputElement) => {
    el.value = '';
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    el.dispatchEvent(new CompositionEvent('compositionend'));
  });
  expect(await editorChips(page, 0)).toEqual(['#한글', '#재즈']);
  await input.press('Enter');
  expect(await chipTexts(page, 0)).toEqual(['#한글', '#재즈']);
});

test('space, comma and Enter turn typed text into chips, saved at once', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  await installStore(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  const input = await openTags(page, 0);

  await input.pressSequentially('#힙합 재즈,Lo-Fi');
  expect(await editorChips(page, 0)).toEqual(['#힙합', '#재즈']);
  await expect(input).toHaveValue('Lo-Fi');
  await input.press('Enter');
  expect(await editorChips(page, 0)).toEqual(['#힙합', '#재즈', '#Lo-Fi']);
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();

  // Saved while the editor is still open.
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual(['힙합', '재즈', 'Lo-Fi']);

  // A tag already there (in any letter case) is not added again; the typed text is cleared.
  await input.pressSequentially('lo-fi ');
  expect(await editorChips(page, 0)).toEqual(['#힙합', '#재즈', '#Lo-Fi']);
  await expect(input).toHaveValue('');

  // Pasted text is split the same way.
  await input.fill('a, b\tc d');
  expect(await editorChips(page, 0)).toEqual(['#힙합', '#재즈', '#Lo-Fi', '#a', '#b', '#c']);
  await expect(input).toHaveValue('d');
  await input.press('Enter');

  // Enter in the empty field closes the editor.
  await input.press('Enter');
  await expect(page.locator('.card-tags-form')).toHaveCount(0);
  expect(await chipTexts(page, 0)).toEqual(['#힙합', '#재즈', '#Lo-Fi', '#a', '#b', '#c', '#d']);
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual(['힙합', '재즈', 'Lo-Fi', 'a', 'b', 'c', 'd']);
});

test('Backspace in the empty field marks the last chip and removes it on a second press, × removes its chip, both saved at once', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  await installStore(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  await setTags(page, 0, 'a b c d');

  const input = await openTags(page, 0);
  const marked = page.locator('.card-tags-form-chip--marked');
  await input.press('Backspace');
  expect(await editorChips(page, 0)).toEqual(['#a', '#b', '#c', '#d']);
  await expect(marked).toHaveText(/^#d/);
  await expect(marked).toHaveAttribute('aria-current', 'true');
  await input.press('Backspace');
  expect(await editorChips(page, 0)).toEqual(['#a', '#b', '#c']);
  await expect(marked).toHaveCount(0);
  // The next chip needs two presses again.
  await input.press('Backspace');
  expect(await editorChips(page, 0)).toEqual(['#a', '#b', '#c']);
  await input.press('Backspace');
  expect(await editorChips(page, 0)).toEqual(['#a', '#b']);
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual(['a', 'b']);

  // Backspace with text in the field edits the text only.
  await input.pressSequentially('xy');
  await input.press('Backspace');
  await expect(input).toHaveValue('x');
  expect(await editorChips(page, 0)).toEqual(['#a', '#b']);
  await input.fill('');

  // × removes that chip and keeps the editor open with the field focused.
  const card = page.locator('.card').first();
  await card.getByRole('button', { name: '태그 삭제: a' }).click();
  expect(await editorChips(page, 0)).toEqual(['#b']);
  await expect(input).toBeFocused();
  await expect(card.locator('.card-tags-form')).toHaveCount(1);
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual(['b']);

  // Removing the last chip leaves no tags.
  await input.press('Backspace');
  await input.press('Backspace');
  expect(await editorChips(page, 0)).toEqual([]);
  await input.press('Backspace');
  await expect(marked).toHaveCount(0);
  await input.press('Enter');
  expect(await chipTexts(page, 0)).toEqual([]);
  await expect(page.locator('#tag-bar .tag-chip')).toHaveCount(0);
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual([]);
});

test('anything but Backspace unmarks the last chip without removing it', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  await installStore(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  await setTags(page, 0, 'a b c');
  const input = await openTags(page, 0);
  const marked = page.locator('.card-tags-form-chip--marked');
  const card = page.locator('.card').first();

  // Modifier keys keep the mark; another key clears it.
  await input.press('Backspace');
  await expect(marked).toHaveCount(1);
  await input.press('Shift');
  await input.press('Meta');
  await expect(marked).toHaveCount(1);
  await input.press('ArrowLeft');
  await expect(marked).toHaveCount(0);
  await input.press('Backspace');
  await expect(marked).toHaveCount(1);
  await input.press('Backspace');
  expect(await editorChips(page, 0)).toEqual(['#a', '#b']);

  // Typing clears it, and the typed text is kept.
  await input.press('Backspace');
  await input.pressSequentially('x');
  await expect(marked).toHaveCount(0);
  await input.press('Backspace');
  await expect(input).toHaveValue('');
  expect(await editorChips(page, 0)).toEqual(['#a', '#b']);
  await expect(marked).toHaveCount(0);

  // Starting an input-method composition clears it.
  await input.press('Backspace');
  await expect(marked).toHaveCount(1);
  await input.evaluate((el: HTMLInputElement) => {
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    el.dispatchEvent(new CompositionEvent('compositionend'));
  });
  await expect(marked).toHaveCount(0);

  // × clears it; the next Backspace only marks.
  await input.press('Backspace');
  await card.getByRole('button', { name: '태그 삭제: a' }).click();
  expect(await editorChips(page, 0)).toEqual(['#b']);
  await expect(marked).toHaveCount(0);
  await input.press('Backspace');
  expect(await editorChips(page, 0)).toEqual(['#b']);
  await expect(marked).toHaveCount(1);

  // Escape clears it and closes the editor without removing anything.
  await input.press('Escape');
  await expect(page.locator('.card-tags-form')).toHaveCount(0);
  expect(await chipTexts(page, 0)).toEqual(['#b']);
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual(['b']);
});

test('the editor looks like one field: chips inside a bordered box, the borderless field right after the last chip', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await setTags(page, 0, 'a b');
  const input = await openTags(page, 0);
  const box = page.locator('.card-tags-form-field');
  await expect(box.locator('.card-tags-form-input')).toHaveCount(1);
  await expect(box.locator('.card-tags-form-chip')).toHaveCount(2);
  expect(await box.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('solid');
  expect(await input.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('none');
  const last = (await page.locator('.card-tags-form-chip').last().boundingBox())!;
  const field = (await input.boundingBox())!;
  // Same line, to the right of the last chip.
  expect(field.x).toBeGreaterThanOrEqual(last.x + last.width);
  expect(Math.abs(field.y + field.height / 2 - (last.y + last.height / 2))).toBeLessThan(4);
});

test('Escape and pressing outside close the editor, keeping the text still typed as tags', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  let input = await openTags(page, 0);
  await input.pressSequentially('하나');
  await input.press('Escape');
  await expect(page.locator('.card-tags-form')).toHaveCount(0);
  await expect(page.locator('.card').first().locator('.card-tags-edit')).toBeFocused();
  expect(await chipTexts(page, 0)).toEqual(['#하나']);

  input = await openTags(page, 0);
  await input.pressSequentially('둘');
  await page.locator('#search').click();
  await expect(page.locator('.card-tags-form')).toHaveCount(0);
  expect(await chipTexts(page, 0)).toEqual(['#하나', '#둘']);

  // Pressing another card's tag button closes this editor (keeping its text) and opens that one.
  input = await openTags(page, 0);
  await input.pressSequentially('셋');
  await page.locator('.card').nth(1).hover();
  await page.locator('.card').nth(1).locator('.card-tags-edit').click();
  await expect(page.locator('.card').nth(1).locator('.card-tags-form-input')).toBeFocused();
  expect(await chipTexts(page, 0)).toEqual(['#하나', '#둘', '#셋']);
});

test('the gallery reloaded or closed right after a tag is given keeps it, and the word still typed as a tag (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  await installStore(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  // Within the second a save waits for: 힙합 a chip not saved yet, 재즈 only typed.
  const input = await openTags(page, 0);
  await input.fill('힙합 재즈');
  expect(await editorChips(page, 0)).toEqual(['#힙합']);
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect.soft(page.locator('.card').first().locator('.card-tag')).toHaveText(['#힙합', '#재즈']);

  // The editor closed, then the tab.
  await setTags(page, 0, 'lofi');
  await page.close();
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual(['lofi']);
});

test('an open tag editor shows its bookmark’s tags changed elsewhere, and keeps that change with the word typed as the tab closes (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  await installStore(serviceWorker);
  await remoteSet(serviceWorker, 'https://a.example/', ['AI']);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  // #AI renamed #ML on another PC while the editor is open, 재즈 typed: the chips follow, the word stays.
  const input = await openTags(page, 0);
  await input.fill('재즈');
  await remoteSet(serviceWorker, 'https://a.example/', ['ML']);
  await expect.poll(() => editorChips(page, 0)).toEqual(['#ML']);
  await expect(input).toHaveValue('재즈');
  await expect(input).toBeFocused();
  // Not the old name back.
  await page.close();
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual(['ML', '재즈']);
});

test('while a tag editor is open, the tiles, the rail and the dock say the tags as they are now, the tile edited in its place; a tag pressed then is pressed (080)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
    { title: 'C', url: 'https://c.example/' },
    { title: 'D', url: 'https://d.example/' },
  ]);
  await installStore(serviceWorker);
  await remoteSet(serviceWorker, 'https://d.example/', ['넷']);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  await openGallery(page, extensionId);
  const titles = page.locator('#cards .card:not([hidden]) .card-title');
  const chipsOf = (title: string) => page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: title }) }).locator('.card-tag');
  const rail = page.locator('#tag-bar .tag-chip:not([hidden]) .tag-chip-name');
  const input = page.locator('#dock-editor .card-tags-form-input');
  const edit = async (title: string) => {
    await page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: title }) }).click();
    await page.locator('#dock-actions [data-action="tags"]').click();
    await expect(input).toBeFocused();
  };

  // In 태그 없음, A gets a tag: it is no longer one without, yet stays while it is edited.
  await chooseShow(page, 'untagged');
  await edit('A');
  await input.pressSequentially('하나 ');
  await expect(chipsOf('A')).toHaveText(['#하나']);
  await expect(rail).toHaveText(['#넷', '#하나']);
  await expect(page.locator('#dock-tags .dock-tag')).toHaveText(['#하나']);
  // B gets one on another PC meanwhile.
  await remoteSet(serviceWorker, 'https://b.example/', ['둘']);
  await expect(chipsOf('B')).toHaveText(['#둘']);
  await expect(rail).toHaveText(['#넷', '#둘', '#하나']);
  await expect(titles).toHaveText(['A', 'B', 'C']);
  await expect(input).toBeFocused();
  await input.press('Escape');
  await expect(titles).toHaveText(['C']);

  // A word still typed becomes a tag as a tag of the rail is pressed, and the press counts all the same.
  await edit('C');
  await input.pressSequentially('셋');
  const chip = page.locator('#tag-bar .tag-chip[data-tag="하나"]');
  await chip.hover();
  await page.mouse.down();
  await expect(input).toHaveCount(0);
  await page.mouse.up();
  await expect(page.locator('#search')).toHaveValue('#하나');
  await expect(titles).toHaveText(['A']);
  await expect(rail).toHaveText(['#넷', '#둘', '#셋', '#하나']);
  await expect(chip).toBeFocused();
});

test('what is typed in a tag editor open in its tile does not move that tile: the first tag brings the rail, and a line on the tile, as it closes (080)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
  ]);
  await installStore(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const place = () => page.locator('.card').first().boundingBox();
  const input = await openTags(page, 0);
  const before = await place();
  await input.pressSequentially('하나 둘');
  expect(await editorChips(page, 0)).toEqual(['#하나']);
  expect(await place()).toEqual(before);
  // Another tile's, from another PC, shows; the rail waits.
  await remoteSet(serviceWorker, 'https://b.example/', ['셋']);
  await expect.poll(() => chipTexts(page, 1)).toEqual(['#셋']);
  await expect(page.locator('#tag-bar')).toBeHidden();
  await input.press('Escape');
  await expect(page.locator('#tag-bar .tag-chip')).toHaveCount(3);
  expect(await chipTexts(page, 0)).toEqual(['#하나', '#둘']);
});

test('in 태그 없음, a tile whose editor closed by pressing another tile’s tag button leaves the list once that one is done (080)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseShow(page, 'untagged');
  const titles = page.locator('#cards .card:not([hidden]) .card-title');
  const first = await openTags(page, 0);
  await first.pressSequentially('하나');
  const second = await openTags(page, 1);
  await expect(titles).toHaveText(['A', 'B']);
  await second.press('Escape');
  await expect(titles).toHaveText(['B']);
});

test('changing tags does not redraw the cards or reload their thumbnails', async ({ context, extensionId, serviceWorker }) => {
  // The two videos show their thumbnails: previews on (061), the images served here.
  await grantPreviews(context);
  await context.route('https://i.ytimg.com/**', (route) => route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) }));
  await seed(serviceWorker, [
    { title: 'A', url: 'https://www.youtube.com/watch?v=aaaaaaaaaaa' },
    { title: 'B', url: 'https://www.youtube.com/watch?v=bbbbbbbbbbb' },
    { title: 'C', url: 'https://c.example/' },
  ]);
  await installStore(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  // Mark every card and thumbnail element; a redraw would replace them with unmarked ones.
  const mark = () =>
    page.evaluate(() => {
      for (const el of document.querySelectorAll('#cards :is(.card, .card-image, .card-thumb)')) (el as unknown as { kept: boolean }).kept = true;
      return document.querySelectorAll('.card-image').length;
    });
  const allKept = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('#cards :is(.card, .card-image, .card-thumb)')].every((el) => (el as unknown as { kept?: boolean }).kept),
    );
  expect(await mark()).toBe(2);

  // An edit on this page.
  await setTags(page, 0, '힙합');
  expect(await chipTexts(page, 0)).toEqual(['#힙합']);
  await expect(page.locator('.tag-chip')).toHaveText(['#힙합 1']);
  expect(await allKept()).toBe(true);

  // A save from another PC.
  await remoteSet(serviceWorker, 'https://c.example/', ['재즈']);
  await expect.poll(() => chipTexts(page, 2)).toEqual(['#재즈']);
  await expect(page.locator('.tag-chip')).toHaveText(['#재즈 1', '#힙합 1']);
  expect(await allKept()).toBe(true);

  // The search result follows the change without a redraw either. (Starting a search switches to
  // the search view, which is drawn once; mark its cards again.)
  await page.locator('#search').fill('힙합');
  await expect(page.locator('#section-count')).toHaveText('1');
  await mark();
  await setTags(page, 0, '공부');
  await expect(page.locator('#section-count')).toHaveText('0');
  expect(await allKept()).toBe(true);
});

const LIMIT_NOTE = '태그는 10개까지 붙일 수 있습니다.';
const LENGTH_NOTE = '태그는 25자까지 붙일 수 있습니다.';

test('a bookmark takes up to ten tags: more are dropped from the field, and a bubble says so', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  await installStore(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  const input = await openTags(page, 0);
  const bubble = page.locator('.card-tags-bubble');
  const box = page.locator('.card-tags-form-field');
  /** The time the bubble shows (tag-editor.ts), passed on the page's clock. */
  const bubbleTime = () => page.clock.runFor(3_100);
  const nine = Array.from({ length: 9 }, (_, i) => `t${i + 1}`);

  // Pasting eleven: the first ten become chips, the eleventh is cleared from the field.
  await input.fill(`${nine.join(' ')} t10 t11 `);
  expect(await editorChips(page, 0)).toEqual([...nine, 't10'].map((tag) => `#${tag}`));
  await expect(input).toHaveValue('');
  await expect(bubble).toHaveText(LIMIT_NOTE);
  await expect(bubble).toHaveAttribute('role', 'status');
  await expect(box).toHaveClass(/card-tags-form-field--warning/);
  await bubbleTime();
  await expect(bubble).toBeHidden();
  await expect(box).not.toHaveClass(/card-tags-form-field--warning/);

  // Enter, space and comma clear the text too.
  for (const key of ['Enter', ' ', ',']) {
    await input.pressSequentially('abc');
    await input.press(key === ' ' ? 'Space' : key === ',' ? 'Comma' : key);
    await expect(input).toHaveValue('');
    await expect(bubble).toHaveText(LIMIT_NOTE);
    expect((await editorChips(page, 0)).length).toBe(10);
  }

  // A tag already there is no new tag, so no bubble: looked at once, as the field is cleared by the same
  // typing that would show it; one shown by mistake would hide itself while a check waited for that.
  await bubbleTime();
  await expect(bubble).toBeHidden();
  await input.fill('T1 ');
  await expect(input).toHaveValue('');
  expect(await bubble.isHidden()).toBe(true);

  // After removing one, another fits.
  await input.press('Backspace');
  await input.press('Backspace');
  await input.pressSequentially('새것 ');
  expect(await editorChips(page, 0)).toEqual([...nine, '새것'].map((tag) => `#${tag}`));

  // Closing drops what does not fit.
  await input.pressSequentially('넘침');
  await input.press('Escape');
  await expect(bubble).toHaveCount(0);
  expect((await chipTexts(page, 0)).length).toBe(10);
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual([...nine, '새것']);
});

test('a tag takes up to 25 characters: a longer word stays in the field as typed, to be fixed', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  await installStore(serviceWorker);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  const input = await openTags(page, 0);
  const bubble = page.locator('.card-tags-bubble');
  const long = `#${'가'.repeat(26)}`;

  for (const key of ['Space', 'Comma', 'Enter']) {
    await input.fill('');
    await input.pressSequentially(long);
    await input.press(key);
    await expect(input).toHaveValue(long);
    expect(await editorChips(page, 0)).toEqual([]);
    await expect(bubble).toHaveText(LENGTH_NOTE);
  }

  // Fixing it (one character less) makes it a chip.
  await input.press('End');
  await input.press('Backspace');
  await input.press('Enter');
  expect(await editorChips(page, 0)).toEqual([`#${'가'.repeat(25)}`]);
  await expect(input).toHaveValue('');

  // Pasted words: the ones that fit become chips, the long one stays.
  const tooLong = 'x'.repeat(26);
  await input.fill(`a ${tooLong} b `);
  expect(await editorChips(page, 0)).toEqual([`#${'가'.repeat(25)}`, '#a', '#b']);
  await expect(input).toHaveValue(tooLong);
  await expect(bubble).toHaveText(LENGTH_NOTE);

  // Closing drops it.
  await page.locator('#search').click();
  expect(await chipTexts(page, 0)).toEqual([`#${'가'.repeat(25)}`, '#a', '#b']);
  await passSaveDelay(page);
  await expect.poll(() => storedTags(serviceWorker, 'https://a.example/')).toEqual(['가'.repeat(25), 'a', 'b']);
});

test('the warning bubble shows above the box, inside the card', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const input = await openTags(page, 0);
  await input.fill(`${'x'.repeat(26)} `);
  const bubble = page.locator('.card-tags-bubble');
  await expect(bubble).toBeVisible();
  const bubbleBox = (await bubble.boundingBox())!;
  const fieldBox = (await page.locator('.card-tags-form-field').boundingBox())!;
  const cardBox = (await page.locator('.card').first().boundingBox())!;
  expect(bubbleBox.y + bubbleBox.height).toBeLessThanOrEqual(fieldBox.y);
  expect(bubbleBox.y).toBeGreaterThanOrEqual(cardBox.y);
  // Chips added while it shows grow the box; the bubble moves up with it.
  await input.fill('a b c d e f g h ');
  await expect(bubble).toBeVisible();
  const moved = (await bubble.boundingBox())!;
  const grown = (await page.locator('.card-tags-form-field').boundingBox())!;
  expect(grown.height).toBeGreaterThan(fieldBox.height);
  expect(moved.y + moved.height).toBeLessThanOrEqual(grown.y);
  // ...and back down when it shrinks, without a new warning.
  for (let i = 0; i < 7; i += 1) {
    await input.press('Backspace');
    await input.press('Backspace');
  }
  await expect(bubble).toBeVisible();
  const shrunk = (await page.locator('.card-tags-form-field').boundingBox())!;
  const lowered = (await bubble.boundingBox())!;
  expect(shrunk.height).toBeLessThan(grown.height);
  expect(lowered.y).toBeGreaterThan(moved.y);
  expect(shrunk.y - (lowered.y + lowered.height)).toBeLessThan(20);
  expect(shrunk.y - (lowered.y + lowered.height)).toBeGreaterThanOrEqual(0);
  await input.fill('');

  // Ten chips make the box tall; the bubble still stays inside the card.
  await input.fill(`${Array.from({ length: 10 }, (_, i) => `태그${i}`).join(' ')} 넘침 `);
  await expect(bubble).toHaveText(LIMIT_NOTE);
  const tall = (await bubble.boundingBox())!;
  const tallField = (await page.locator('.card-tags-form-field').boundingBox())!;
  expect(tall.y).toBeGreaterThanOrEqual(cardBox.y);
  // Above the box, unless the box fills the card (then at the card's top).
  if (tallField.y >= cardBox.y + tall.height + 6) expect(tall.y + tall.height).toBeLessThanOrEqual(tallField.y);
  else expect(tall.y).toBeLessThanOrEqual(cardBox.y + 8);
});

test('tags saved by an older version against the rules are cleaned for every PC', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
  ]);
  await installStore(serviceWorker);
  await installModule(serviceWorker, 'src/storage/codec.ts', 'codecModule');
  const twelve = Array.from({ length: 12 }, (_, i) => `t${i + 1}`);
  const long = 'z'.repeat(30);
  // Written straight into storage.sync, as an older version would have.
  await serviceWorker.evaluate(
    async ({ twelve, long }) => {
      const g = globalThis as unknown as StoreGlobals;
      const keyA = await g.urlKeyModule.urlKey('https://a.example/');
      const keyB = await g.urlKeyModule.urlKey('https://b.example/');
      const dict = [...twelve, long, '짧은'];
      const items = `${keyA}${twelve.map((_, i) => i.toString(36)).join('.')};${keyB}c.d`;
      await chrome.storage.sync.set({ m: { v: 1, r: 'old', n: 1 }, c0: { r: 'old', s: JSON.stringify({ v: 1, tags: dict, items }) } });
    },
    { twelve, long },
  );
  expect(await savedTags(serviceWorker, 'https://a.example/')).toEqual(twelve);
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId);
  expect((await chipTexts(page, 0)).length).toBe(10);
  expect(await chipTexts(page, 1)).toEqual(['#짧은']);
  // Saved so by the page itself, for the other PCs to read.
  await passSaveDelay(page);
  await expect.poll(() => savedTags(serviceWorker, 'https://a.example/')).toEqual(twelve.slice(0, 10));
  await expect.poll(() => savedTags(serviceWorker, 'https://b.example/')).toEqual(['짧은']);
});

test('holding Backspace stops at the chips: a repeated press only marks', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await setTags(page, 0, 'a b c');
  const input = await openTags(page, 0);
  await expect(input).toHaveAttribute('aria-label', /Backspace를 두 번/);
  await input.pressSequentially('ab');
  // Holding the key: one press, then repeats.
  await input.evaluate((el: HTMLInputElement) => {
    const key = (repeat: boolean) => {
      const event = new KeyboardEvent('keydown', { key: 'Backspace', repeat, bubbles: true, cancelable: true });
      if (el.dispatchEvent(event)) el.value = el.value.slice(0, -1);
    };
    key(false);
    for (let i = 0; i < 5; i += 1) key(true);
  });
  await expect(input).toHaveValue('');
  expect(await editorChips(page, 0)).toEqual(['#a', '#b', '#c']);
  await expect(page.locator('.card-tags-form-chip--marked')).toHaveCount(1);
  // Pressing again removes the marked chip.
  await input.press('Backspace');
  expect(await editorChips(page, 0)).toEqual(['#a', '#b']);
});

test('a tag longer than the box is cut short with an ellipsis and keeps its × in the box', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, [{ title: 'A', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const long = 'w'.repeat(25);
  await setTags(page, 0, `${long} b`);
  await openTags(page, 0);
  const box = (await page.locator('.card-tags-form-field').boundingBox())!;
  const chip = page.locator('.card-tags-form-chip').first();
  await expect(chip).toHaveAttribute('title', `#${long}`);
  const chipBox = (await chip.boundingBox())!;
  const remove = (await chip.locator('.card-tags-form-remove').boundingBox())!;
  expect(chipBox.x + chipBox.width).toBeLessThanOrEqual(box.x + box.width);
  expect(remove.x + remove.width).toBeLessThanOrEqual(box.x + box.width);
  expect(await chip.locator('span').evaluate((el) => getComputedStyle(el).textOverflow)).toBe('ellipsis');
  await page.getByRole('button', { name: `태그 삭제: ${long}` }).click();
  expect(await editorChips(page, 0)).toEqual(['#b']);
});

test('one search finds titles, addresses, folders and tags; "#" looks in tags only; no scope buttons (054)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '요리' });
    await chrome.bookmarks.create({ parentId: '1', title: 'Lo-fi 작업 음악', url: 'https://music.example/lofi' });
    await chrome.bookmarks.create({ parentId: '1', title: '날씨', url: 'https://weather.example/seoul' });
    await chrome.bookmarks.create({ parentId: folder.id, title: '김치찌개', url: 'https://recipe.example/kimchi' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await setTags(page, 1, '서울');
  const visibleTitles = () => page.locator('.card:not([hidden]) .card-title').allTextContents();
  const search = page.locator('#search');

  // No scope to choose (054): the field alone, its hint naming "#".
  await expect(page.locator('#search-modes, .search-mode')).toHaveCount(0);
  await expect(search).toHaveAttribute('placeholder', '제목·주소·#태그 검색');
  await search.fill('작업');
  expect(await visibleTitles()).toEqual(['Lo-fi 작업 음악']);
  await search.fill('seoul');
  expect(await visibleTitles()).toEqual(['날씨']);
  await search.fill('요리');
  expect(await visibleTitles()).toEqual(['김치찌개']);
  await search.fill('서울');
  expect(await visibleTitles()).toEqual(['날씨']);
  // "#" looks in tags only.
  await search.fill('#작업');
  expect(await visibleTitles()).toEqual([]);
  await expect(page.locator('#no-results')).toHaveText('‘#작업’에 맞는 북마크가 없습니다.');
  await search.fill('#서울');
  expect(await visibleTitles()).toEqual(['날씨']);

  // Tab goes from the field to × while there are words (059), then to 보여 줄 것's choice shown (078,
  // its one Tab stop), then to the next control (the settings).
  await search.focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#search-clear')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#show-switch [data-scope="all"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#palette-button')).toBeFocused();

  // A tag chip puts its words in with "#", and takes them out again.
  await search.fill('');
  const chip = page.locator('.tag-chip', { hasText: '#서울' });
  await chip.click();
  await expect(search).toHaveValue('#서울');
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  expect(await visibleTitles()).toEqual(['날씨']);
  await chip.click();
  await expect(search).toHaveValue('');

  // A scope an older version kept on this PC (태그) changes nothing.
  await page.evaluate(() => localStorage.setItem('gallery.searchMode', 'tags'));
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await page.locator('#search').fill('작업');
  expect(await visibleTitles()).toEqual(['Lo-fi 작업 음악']);
});
