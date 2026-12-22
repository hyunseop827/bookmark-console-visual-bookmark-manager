// Quick add (078): the page in a tab is bookmarked at once from the right-click menus or Chrome's
// shortcut, then a small window names it, puts it in a folder and tags it. Playwright can press neither
// the menus nor the shortcut (nor give the activeTab grant they give), so the tests call the worker's
// quick add with the tab they would give (installModule), with Chrome's own popup or a stand-in for it,
// and open the small window's page as a tab of its own.
import type { BrowserContext, Locator, Page, Worker } from '@playwright/test';
import { expect, installModule, test } from './fixtures';

type Globals = {
  quickAddModule: typeof import('../../src/background/quick-add');
  storeModule: typeof import('../../src/storage/metadata-store');
  urlKeyModule: typeof import('../../src/storage/url-key');
  openCalls?: { windowId: number; popup: string }[];
};

interface Tab {
  id?: number;
  windowId: number;
  url?: string;
  title?: string;
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** The tab and window of an extension page (a stand-in for the tab the menu or the shortcut gives). */
const tabOf = (page: Page) =>
  page.evaluate(async () => ({ id: (await chrome.tabs.getCurrent())!.id!, windowId: (await chrome.windows.getCurrent()).id! }));

/**
 * Runs a quick add in the service worker for `tab`, opening the popup with Chrome's own openPopup
 * (`chrome`), or with a stand-in that notes the popup set for the tab meanwhile and opens it (`stand-in`)
 * or fails as Chrome before 127 does (`fails`).
 */
function quickAdd(worker: Worker, tab: Tab, opener: 'chrome' | 'stand-in' | 'fails' = 'stand-in') {
  return worker.evaluate(
    async ({ tab, opener }) => {
      const g = globalThis as unknown as Globals;
      const calls = (g.openCalls ??= []);
      const open =
        opener === 'chrome'
          ? undefined
          : async (windowId: number) => {
              calls.push({ windowId, popup: tab.id === undefined ? '' : await chrome.action.getPopup({ tabId: tab.id }) });
              if (opener === 'fails') throw new Error('This API is not available');
            };
      return g.quickAddModule.quickAdd(tab, open);
    },
    { tab, opener },
  );
}

const openCalls = (worker: Worker) => worker.evaluate(() => (globalThis as unknown as Globals).openCalls ?? []);

const badge = (worker: Worker, tabId: number) =>
  worker.evaluate(async (tabId) => [await chrome.action.getBadgeText({ tabId }), await chrome.action.getTitle({ tabId })], tabId);

const childTitles = (worker: Worker, parentId: string) =>
  worker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), parentId);

const parentOf = (worker: Worker, id: string) => worker.evaluate(async (id) => (await chrome.bookmarks.get(id))[0]?.parentId, id);

const bookmarkCount = (worker: Worker) => worker.evaluate(async () => (await chrome.bookmarks.search({})).filter((node) => node.url).length);

/** Saves tags for urls from the service worker, as another PC would. */
async function setTags(worker: Worker, tags: Record<string, string[]>) {
  await worker.evaluate(async (tags) => {
    const g = globalThis as unknown as Globals;
    const store = await g.storeModule.MetadataStore.open();
    for (const [url, list] of Object.entries(tags)) store.setTags(await g.urlKeyModule.urlKey(url), list);
    await store.flush();
  }, tags);
}

/** The tags of `url` as saved in storage.sync. */
function storedTags(worker: Worker, url: string) {
  return worker.evaluate(async (url) => {
    const g = globalThis as unknown as Globals;
    const store = await g.storeModule.MetadataStore.open();
    return store.getTags(await g.urlKeyModule.urlKey(url));
  }, url);
}

async function installAll(worker: Worker) {
  await installModule(worker, 'src/background/quick-add.ts', 'quickAddModule');
  await installModule(worker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
}

/** Opens the small window's page for bookmark `id` (`created` by the quick add) as a tab. */
async function openSmall(context: BrowserContext, extensionId: string, id: string, created: boolean) {
  const small = await context.newPage();
  await small.setViewportSize({ width: 380, height: 640 });
  await small.goto(`chrome-extension://${extensionId}/gallery/quick-add.html?id=${id}${created ? '&new=1' : ''}`);
  await expect(small.locator('#quick-add-name')).toBeEnabled();
  return small;
}

const card = (page: Page, title: string) =>
  page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });

function folderTile(page: Page, name: string): Locator {
  return page.locator('#cards .folder-card').filter({ has: page.locator('.folder-name', { hasText: new RegExp(`^${name}$`) }) });
}

const tagInput = (small: Page) => small.locator('#quick-add-tags .card-tags-form-input');
const chips = (small: Page) => small.locator('#quick-add-tags .card-tags-form-chip > span');
const folderNames = (small: Page) => small.locator('#quick-add-folders .move-option-name').allTextContents();

test('the menus: 북마크 콘솔 with 북마크 추가… and the capture under it on web pages, and an item on the toolbar button', async ({
  serviceWorker,
}) => {
  const exists = (id: string) =>
    serviceWorker.evaluate((id) => new Promise<boolean>((resolve) => chrome.contextMenus.update(id, {}, () => resolve(chrome.runtime.lastError === undefined))), id);
  // Polled: made again at each start of Chrome too (079), the items are gone for a moment in between.
  for (const id of ['console', 'quick-add', 'capture-thumbnail', 'quick-add-action']) await expect.poll(() => exists(id), { message: id }).toBe(true);
  expect(await exists('not-an-item')).toBe(false);
});

test('a page not bookmarked yet is bookmarked at once at the end of the bookmark bar, and Chrome’s popup opens for it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' }));
  await installAll(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tab = await tabOf(page);

  const result = await quickAdd(serviceWorker, { ...tab, url: 'https://new.example/x', title: '  New page ' }, 'chrome');
  expect(result).toMatchObject({ ok: true, created: true, shown: 'popup' });
  const id = (result as { id: string }).id;
  // Named by the tab's title, last in the bookmark bar; the button says so.
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'New page']);
  expect(await badge(serviceWorker, tab.id)).toEqual(['✓', '북마크했습니다']);
  // The toolbar's popup shows the small window for it; the button opens the gallery again after.
  const popups = await serviceWorker.evaluate(async () =>
    (await chrome.runtime.getContexts({ contextTypes: [chrome.runtime.ContextType.POPUP] })).map((context) => context.documentUrl),
  );
  expect(popups).toEqual([`chrome-extension://${extensionId}/gallery/quick-add.html?id=${id}&new=1`]);
  expect(await serviceWorker.evaluate((tabId) => chrome.action.getPopup({ tabId }), tab.id)).toBe('');
  // The open gallery shows it at once.
  await expect(card(page, 'New page')).toBeVisible();

  // A tab without a title: named by its address.
  const untitled = await quickAdd(serviceWorker, { ...tab, url: 'https://untitled.example/', title: '' });
  expect(untitled).toMatchObject({ ok: true, created: true });
  expect(await childTitles(serviceWorker, '1')).toEqual(['A', 'New page', 'https://untitled.example/']);
});

test('a page bookmarked already (the same page) is not bookmarked again: the small window shows its bookmark', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const existing = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/page' })).id);
  await installAll(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tab = await tabOf(page);

  const result = await quickAdd(serviceWorker, { ...tab, url: 'https://www.a.example/page?utm_source=x#top', title: 'A again' });
  expect(result).toEqual({ ok: true, id: existing, created: false, shown: 'popup' });
  expect(await bookmarkCount(serviceWorker)).toBe(1);
  expect(await badge(serviceWorker, tab.id)).toEqual(['✓', '이미 북마크한 페이지입니다']);
  // The popup was set for that tab while it opened, for that bookmark (not one made now).
  expect(await openCalls(serviceWorker)).toEqual([
    { windowId: tab.windowId, popup: `chrome-extension://${extensionId}/gallery/quick-add.html?id=${existing}` },
  ]);
  expect(await serviceWorker.evaluate((tabId) => chrome.action.getPopup({ tabId }), tab.id)).toBe('');

  // Its window says so, and has no 북마크 취소 (the bookmark was not made by it).
  const small = await openSmall(context, extensionId, existing, false);
  await expect(small.locator('#quick-add-title')).toHaveText('이미 북마크한 페이지입니다');
  await expect(small.locator('#quick-add-remove')).toBeHidden();
  await expect(small.locator('#quick-add-done')).toBeVisible();
});

test('a page that is not a web page is not bookmarked: the button shows ! and why', async ({ context, extensionId, serviceWorker }) => {
  await installAll(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tab = await tabOf(page);
  for (const url of ['chrome://settings/', 'file:///Users/me/a.html', `chrome-extension://${extensionId}/gallery/index.html`]) {
    expect(await quickAdd(serviceWorker, { ...tab, url, title: 'X' })).toEqual({ ok: false, reason: '웹 페이지만 북마크할 수 있습니다.' });
  }
  expect(await badge(serviceWorker, tab.id)).toEqual(['!', '웹 페이지만 북마크할 수 있습니다.']);
  // A tab given without its address (Chrome's shortcut gave no tab, and the one in front has no
  // activeTab grant): the button says the address could not be read, not that it is no web page.
  const noAddress = '이 탭의 주소를 읽지 못해 북마크하지 않았습니다. 페이지를 우클릭해 북마크해 주세요.';
  expect(await quickAdd(serviceWorker, { ...tab, title: 'X' })).toEqual({ ok: false, reason: noAddress });
  expect(await badge(serviceWorker, tab.id)).toEqual(['!', noAddress]);
  expect(await bookmarkCount(serviceWorker)).toBe(0);
  expect(await openCalls(serviceWorker)).toEqual([]);
});

test('where the popup cannot open, a small window of its own opens; the next quick add shows there', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const existing = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/page' })).id);
  await installAll(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tab = await tabOf(page);

  const opened = context.waitForEvent('page');
  const result = await quickAdd(serviceWorker, { ...tab, url: 'https://new.example/x', title: 'New page' }, 'fails');
  expect(result).toMatchObject({ ok: true, created: true, shown: 'window' });
  const id = (result as { id: string }).id;
  const small = await opened;
  await expect(small).toHaveURL(`chrome-extension://${extensionId}/gallery/quick-add.html?id=${id}&new=1&window=1`);
  await expect(small.locator('#quick-add-title')).toHaveText('북마크했습니다');
  await expect(small.locator('html')).toHaveAttribute('data-mode', 'window');
  await expect(small.locator('#quick-add-remove')).toBeVisible();
  // The popup was tried first, then the button was given back to the gallery.
  expect(await openCalls(serviceWorker)).toEqual([
    { windowId: tab.windowId, popup: `chrome-extension://${extensionId}/gallery/quick-add.html?id=${id}&new=1` },
  ]);
  expect(await serviceWorker.evaluate((tabId) => chrome.action.getPopup({ tabId }), tab.id)).toBe('');
  // A window without tabs or address bar, in front. (Its size and place, 380 by 560 at the top right of
  // the window it was asked from, the unit tests check: Playwright gives every page it attaches to its
  // own size, and the screen here is too small for that place, so Chrome places it.)
  const popups = await serviceWorker.evaluate(async () =>
    (await chrome.windows.getAll({ windowTypes: ['popup'], populate: true })).map(({ focused, tabs }) => ({ focused, tabs: tabs?.length })),
  );
  expect(popups).toEqual([{ focused: true, tabs: 1 }]);

  // Open now: the next quick add shows in it (no other window, no popup tried); a word still typed in
  // its tag field, not made a chip, stays a tag of the bookmark it showed.
  await expect(tagInput(small)).toBeFocused();
  await small.keyboard.type('나중');
  const again = await quickAdd(serviceWorker, { ...tab, url: 'https://a.example/page', title: 'A' }, 'fails');
  expect(again).toEqual({ ok: true, id: existing, created: false, shown: 'window' });
  await expect(small).toHaveURL(`chrome-extension://${extensionId}/gallery/quick-add.html?id=${existing}&window=1`);
  await expect.poll(() => storedTags(serviceWorker, 'https://new.example/x')).toEqual(['나중']);
  await expect(small.locator('#quick-add-title')).toHaveText('이미 북마크한 페이지입니다');
  await expect(small.locator('#quick-add-name')).toHaveValue('A');
  await expect(small.locator('#quick-add-remove')).toBeHidden();
  expect(await serviceWorker.evaluate(async () => (await chrome.windows.getAll({ windowTypes: ['popup'] })).length)).toBe(1);
  expect(await openCalls(serviceWorker)).toHaveLength(1);
});

test('the small window: the name, the folder (the one it is in, the last ones, the rest, by typing) and tags change at once, shown in an open gallery', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const ids = await serviceWorker.evaluate(async () => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    const jazz = await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    const study = await chrome.bookmarks.create({ parentId: '1', title: '공부' });
    await chrome.bookmarks.create({ parentId: music.id, title: 'Lo-fi', url: 'https://lofi.example/' });
    await chrome.bookmarks.create({ parentId: jazz.id, title: 'Jazz', url: 'https://jazz.example/' });
    const news = await chrome.bookmarks.create({ parentId: '1', title: 'News today', url: 'https://www.news.example.com/today' });
    return { music: music.id, jazz: jazz.id, study: study.id, news: news.id };
  });
  await installAll(serviceWorker);
  await setTags(serviceWorker, { 'https://lofi.example/': ['music', 'lofi'], 'https://jazz.example/': ['music'] });
  const gallery = await context.newPage();
  await openGallery(gallery, extensionId);
  // 공부 was moved to last (the gallery's move dialog, the same list).
  await gallery.evaluate((study) => localStorage.setItem('gallery.recentFolders', JSON.stringify([study])), ids.study);
  await expect(card(gallery, 'News today')).toBeVisible();

  const small = await openSmall(context, extensionId, ids.news, true);
  await expect(small).toHaveTitle('북마크 추가');
  await expect(small.locator('#quick-add-title')).toHaveText('북마크했습니다');
  await expect(small.locator('#quick-add-host')).toHaveText('news.example.com');
  await expect(small.locator('#quick-add-name')).toHaveValue('News today');
  await expect(small.locator('#quick-add-remove')).toBeVisible();
  // Focus starts in the tag field, the tags in use offered, the most used first.
  await expect(tagInput(small)).toBeFocused();
  await expect(small.locator('#quick-add-tags .card-tags-suggestion')).toHaveText(['#music', '#lofi']);

  // Tags: saved as they are given, shown in the open gallery at once.
  await small.keyboard.type('news ');
  await expect(chips(small)).toHaveText(['#news']);
  await small.keyboard.type('lo');
  await expect(small.locator('#quick-add-tags .card-tags-suggestion')).toHaveText(['#lofi']);
  await small.keyboard.press('ArrowDown');
  await small.keyboard.press('Enter');
  await expect(chips(small)).toHaveText(['#news', '#lofi']);
  await expect.poll(() => storedTags(serviceWorker, 'https://www.news.example.com/today')).toEqual(['news', 'lofi']);
  await expect(card(gallery, 'News today').locator('.card-tag')).toHaveText(['#news', '#lofi']);

  // The name: saved as it is typed.
  await small.locator('#quick-add-name').fill('News of the day');
  await expect.poll(async () => (await serviceWorker.evaluate((id) => chrome.bookmarks.get(id), ids.news))[0]?.title).toBe('News of the day');
  await expect(card(gallery, 'News of the day')).toBeVisible();

  // The folders: the one it is in now first and marked, then the one moved to last, then the rest.
  const names = await folderNames(small);
  expect(names.slice(0, 2)).toEqual(['맨 위', '공부']);
  expect(names).toEqual(expect.arrayContaining(['음악', '재즈']));
  await expect(small.locator('#quick-add-folders .move-option').first().locator('.move-option-current')).toHaveText('지금 폴더');
  await expect(small.locator('#quick-add-folders .move-option-current')).toHaveCount(1);
  await expect(small.locator('#quick-add-folders .move-option', { hasText: '재즈' }).locator('.move-option-path')).toHaveText('음악');
  // Narrowed by typing; Enter puts it there, at once.
  await small.locator('#quick-add-folder-filter').fill('재');
  expect(await folderNames(small)).toEqual(['재즈']);
  await small.locator('#quick-add-folder-filter').press('Enter');
  await expect.poll(() => parentOf(serviceWorker, ids.news)).toBe(ids.jazz);
  await expect(small.locator('#quick-add-status')).toHaveText('‘News of the day’을(를) ‘재즈’ 폴더로 옮겼습니다.');
  await expect(card(gallery, 'News of the day')).toHaveCount(0);
  // A press on another one puts it there; it is the one it is in now.
  await small.locator('#quick-add-folder-filter').fill('');
  await expect(small.locator('#quick-add-folders .move-option').first()).toContainText('재즈');
  await expect(small.locator('#quick-add-folders .move-option').first()).toContainText('지금 폴더');
  await small.locator('#quick-add-folders .move-option', { hasText: '공부' }).click();
  await expect.poll(() => parentOf(serviceWorker, ids.news)).toBe(ids.study);
  await expect(folderTile(gallery, '공부').locator('.card-meta')).toHaveText('북마크 1');
  // Offered first next time, here and in the gallery's move dialog.
  expect(await small.evaluate(() => JSON.parse(localStorage.getItem('gallery.recentFolders') ?? '[]'))).toEqual([ids.study, ids.jazz]);

  // The folder chosen last is where the next quick add puts a page (kept by the service worker once the
  // bookmark is there, 079); once gone, the bookmark bar.
  await expect.poll(() => serviceWorker.evaluate(() => chrome.storage.local.get('quickAddFolder'))).toEqual({ quickAddFolder: ids.study });
  const tab = await tabOf(gallery);
  const next = await quickAdd(serviceWorker, { ...tab, url: 'https://second.example/', title: 'Second' });
  expect(await parentOf(serviceWorker, (next as { id: string }).id)).toBe(ids.study);
  await serviceWorker.evaluate((id) => chrome.bookmarks.removeTree(id), ids.study);
  // The window says its bookmark is gone (it was in that folder).
  await expect(small.locator('#quick-add-title')).toHaveText('이 북마크를 찾을 수 없습니다. 다른 곳에서 지웠을 수 있습니다.');
  await expect(small.locator('#quick-add-name')).toBeDisabled();
  const third = await quickAdd(serviceWorker, { ...tab, url: 'https://third.example/', title: 'Third' });
  expect(await parentOf(serviceWorker, (third as { id: string }).id)).toBe('1');
});

test('a folder chosen just before the window closes is kept for the next page; two at once, the last; a move that fails, the one before, its folder pressed again meanwhile too, the window closed before the answer too (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const ids = await serviceWorker.evaluate(async () => {
    const make = async (details: chrome.bookmarks.CreateDetails) => (await chrome.bookmarks.create({ parentId: '1', ...details })).id;
    return { study: await make({ title: '공부' }), jazz: await make({ title: '재즈' }), page: await make({ title: 'Page', url: 'https://page.example/' }) };
  });
  /** Presses the folders one right after another (the status line emptied first), and closes the window in the same turn. */
  const press = (small: Page, folders: string[], close = false) =>
    small.evaluate(
      ({ folders, close }) => {
        document.getElementById('quick-add-status')!.textContent = '';
        for (const id of folders) document.querySelector<HTMLElement>(`#quick-add-folders .move-option[data-folder-id="${id}"]`)!.click();
        if (close) window.close();
      },
      { folders, close },
    );
  const next = () => serviceWorker.evaluate(async () => (await chrome.storage.local.get('quickAddFolder')).quickAddFolder);
  const last = (small: Page) => small.evaluate(() => JSON.parse(localStorage.getItem('gallery.recentFolders') ?? '[]') as string[]);

  let small = await openSmall(context, extensionId, ids.page, true);
  await Promise.all([small.waitForEvent('close'), press(small, [ids.study], true).catch(() => {})]);
  await expect.poll(next).toBe(ids.study);
  await expect.poll(() => parentOf(serviceWorker, ids.page)).toBe(ids.study);

  // 재즈, then 공부 again, before the move to 재즈 is answered.
  small = await openSmall(context, extensionId, ids.page, true);
  expect(await last(small)).toEqual([ids.study]);
  await press(small, [ids.jazz, ids.study]);
  const status = small.locator('#quick-add-status');
  await expect(status).toHaveText('‘Page’을(를) ‘공부’ 폴더로 옮겼습니다.');
  await expect.poll(next).toBe(ids.study);
  expect(await parentOf(serviceWorker, ids.page)).toBe(ids.study);
  expect(await last(small)).toEqual([ids.study, ids.jazz]);

  await small.evaluate(() => {
    chrome.bookmarks.move = () => Promise.reject(new Error('refused'));
  });
  await press(small, [ids.jazz]);
  await expect(status).toHaveText('옮기지 못했습니다: refused');
  expect(await next()).toBe(ids.study);
  expect(await last(small)).toEqual([ids.study, ids.jazz]);
  // Not a choice any more: a move there made elsewhere later is not taken for it.
  expect(await serviceWorker.evaluate(() => chrome.storage.local.get('quickAddChoice'))).toEqual({});

  // Pressed again before that move is answered, or once it is but before the folders are read again: 재즈
  // is not taken to be where the bookmark is, 공부 stays.
  await press(small, [ids.jazz, ids.jazz]);
  await expect(status).toHaveText('옮기지 못했습니다: refused');
  await expect.poll(next).toBe(ids.study);
  expect(await last(small)).toEqual([ids.study, ids.jazz]);
  await small.evaluate(async (jazz) => {
    document.getElementById('quick-add-status')!.textContent = '';
    const option = document.querySelector<HTMLElement>(`#quick-add-folders .move-option[data-folder-id="${jazz}"]`)!;
    option.click();
    // The failure answered and the folders put back, in this turn: the tree is not read again before a task.
    for (let tick = 0; tick < 10; tick += 1) await null;
    option.click();
  }, ids.jazz);
  await expect(status).toHaveText('옮기지 못했습니다: refused');
  await expect.poll(next).toBe(ids.study);
  expect(await last(small)).toEqual([ids.study, ids.jazz]);

  // A move Chrome refuses (재즈 deleted after the window listed it), the window closed in the same turn,
  // before the answer: 공부 stays the folder of the next quick add.
  small = await openSmall(context, extensionId, ids.page, true);
  await Promise.all([
    small.waitForEvent('close'),
    small
      .evaluate(async (jazz) => {
        await chrome.bookmarks.removeTree(jazz);
        document.querySelector<HTMLElement>(`#quick-add-folders .move-option[data-folder-id="${jazz}"]`)!.click();
        window.close();
      }, ids.jazz)
      .catch(() => {}),
  ]);
  expect(await serviceWorker.evaluate((jazz) => chrome.bookmarks.get(jazz).catch(() => 'gone'), ids.jazz)).toBe('gone');
  expect(await parentOf(serviceWorker, ids.page)).toBe(ids.study);
  expect(await next()).toBe(ids.study);
});

test('the folder of the next quick add is the one chosen last in the small window: a move made elsewhere afterwards leaves it (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const ids = await serviceWorker.evaluate(async () => {
    const make = async (details: chrome.bookmarks.CreateDetails) => (await chrome.bookmarks.create({ parentId: '1', ...details })).id;
    const study = await make({ title: '공부' });
    const jazz = await make({ title: '재즈' });
    const page = await make({ title: 'Page', url: 'https://page.example/' });
    return { study, jazz, page, other: await make({ parentId: jazz, title: 'Other', url: 'https://other.example/' }) };
  });
  const next = () => serviceWorker.evaluate(async () => (await chrome.storage.local.get('quickAddFolder')).quickAddFolder);
  /**
   * Moves bookmark `id` into folder `parentId` elsewhere than in the small window (as the gallery, Chrome's
   * bookmark manager or another PC would), and gives back the folder of the next quick add once the
   * worker has heard of that move.
   */
  const moveElsewhere = (id: string, parentId: string) =>
    serviceWorker.evaluate(
      async ({ id, parentId }) => {
        const heard = new Promise<void>((done) => {
          const listener = () => {
            chrome.bookmarks.onMoved.removeListener(listener);
            done();
          };
          chrome.bookmarks.onMoved.addListener(listener);
        });
        await chrome.bookmarks.move(id, { parentId });
        await heard;
        // The worker's own listener, called before this one, read the storage first: once a read asked for
        // after it is answered, anything it writes then is asked for too.
        await chrome.storage.local.get('quickAddChoice');
        return (await chrome.storage.local.get('quickAddFolder')).quickAddFolder;
      },
      { id, parentId },
    );

  // Page put in 공부 from its small window.
  let small = await openSmall(context, extensionId, ids.page, true);
  await small.locator('#quick-add-folders .move-option', { hasText: '공부' }).click();
  await expect.poll(next).toBe(ids.study);
  await small.close();
  // Then Other's small window: the folder it is in, 재즈, pressed (as Enter in the filter does).
  small = await openSmall(context, extensionId, ids.other, false);
  await small.locator('#quick-add-folders .move-option', { hasText: '재즈' }).click();
  await expect.poll(next).toBe(ids.jazz);
  await small.close();
  // Page moved out of 공부 and back in elsewhere, within the minute: 재즈 stays.
  expect(await moveElsewhere(ids.page, '1')).toBe(ids.jazz);
  expect(await moveElsewhere(ids.page, ids.study)).toBe(ids.jazz);
});

test('⌘/Ctrl+Enter and Escape close the small window, keeping what was typed; not while an input method composes', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const id = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', title: 'Later', url: 'https://later.example/' })).id);
  await installAll(serviceWorker);
  const gallery = await context.newPage();
  await openGallery(gallery, extensionId);

  let small = await openSmall(context, extensionId, id, true);
  await expect(tagInput(small)).toBeFocused();
  await small.keyboard.type('읽기');
  // While Korean is composed, Enter and Escape are the composition's: nothing closes, no tag is made.
  await tagInput(small).evaluate((input) => {
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    for (const key of ['Escape', 'Enter']) input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, isComposing: true }));
  });
  await small.keyboard.press('Escape');
  await small.waitForTimeout(300);
  expect(small.isClosed()).toBe(false);
  await expect(chips(small)).toHaveCount(0);
  await tagInput(small).evaluate((input) => input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true })));
  // ⌘/Ctrl+Enter: done, the word typed kept as a tag; the name changed in it too.
  await small.locator('#quick-add-name').fill('Read later');
  await tagInput(small).focus();
  let closed = small.waitForEvent('close');
  await small.keyboard.press('Control+Enter').catch(() => {});
  await closed;
  expect(await storedTags(serviceWorker, 'https://later.example/')).toEqual(['읽기']);
  expect((await serviceWorker.evaluate((id) => chrome.bookmarks.get(id), id))[0]?.title).toBe('Read later');

  // Escape from the folder field; 완료 too.
  small = await openSmall(context, extensionId, id, false);
  await expect(chips(small)).toHaveText(['#읽기']);
  await small.locator('#quick-add-folder-filter').focus();
  closed = small.waitForEvent('close');
  // The window may close before the key is let go.
  await small.keyboard.press('Escape').catch(() => {});
  await closed;
  small = await openSmall(context, extensionId, id, false);
  await tagInput(small).fill('blog');
  closed = small.waitForEvent('close');
  await small.locator('#quick-add-done').click();
  await closed;
  expect(await storedTags(serviceWorker, 'https://later.example/')).toEqual(['읽기', 'blog']);
  await expect(card(gallery, 'Read later').locator('.card-tag')).toHaveText(['#읽기', '#blog']);
});

test('the text typed in the tag field is kept when the window goes another way (its popup losing focus), not made a chip first', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const id = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', title: 'Song', url: 'https://song.example/' })).id);
  await installAll(serviceWorker);
  await setTags(serviceWorker, { 'https://song.example/': ['노래'] });
  const small = await openSmall(context, extensionId, id, true);
  await expect(chips(small)).toHaveText(['#노래']);
  await tagInput(small).focus();
  // No space, comma or Enter: the word is still text in the field, not a chip, as the page goes.
  await small.keyboard.type('음악');
  await expect(chips(small)).toHaveCount(1);
  await small.close();
  await expect.poll(() => storedTags(serviceWorker, 'https://song.example/')).toEqual(['노래', '음악']);
});

test('the small window shows its page’s tags changed elsewhere, and saves what is given with that change', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const id = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', title: 'Paper', url: 'https://paper.example/' })).id);
  await installAll(serviceWorker);
  await setTags(serviceWorker, { 'https://paper.example/': ['ai', 'read'] });
  const small = await openSmall(context, extensionId, id, false);
  await expect(chips(small)).toHaveText(['#ai', '#read']);
  // Renamed elsewhere (태그's rename in a gallery, another PC) while the window is open.
  await setTags(serviceWorker, { 'https://paper.example/': ['ML', 'read'] });
  await expect(chips(small)).toHaveText(['#ML', '#read']);
  await tagInput(small).focus();
  await small.keyboard.type('paper ');
  await expect(chips(small)).toHaveText(['#ML', '#read', '#paper']);
  await expect.poll(() => storedTags(serviceWorker, 'https://paper.example/')).toEqual(['ML', 'read', 'paper']);
  // Taken off elsewhere: it does not come back with the next tag given here.
  await setTags(serviceWorker, { 'https://paper.example/': ['ML', 'paper'] });
  await expect(chips(small)).toHaveText(['#ML', '#paper']);
  await small.keyboard.type('later ');
  await expect.poll(() => storedTags(serviceWorker, 'https://paper.example/')).toEqual(['ML', 'paper', 'later']);
});

test('북마크 취소 takes back the bookmark made, and the tags given in the window', async ({ context, extensionId, serviceWorker }) => {
  await installAll(serviceWorker);
  // Tags the page had kept from before (a bookmark of it taken away once).
  await setTags(serviceWorker, { 'https://new.example/x': ['old'] });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tab = await tabOf(page);
  const made = await quickAdd(serviceWorker, { ...tab, url: 'https://new.example/x', title: 'New page' });
  const id = (made as { id: string }).id;
  await expect(card(page, 'New page')).toBeVisible();

  const small = await openSmall(context, extensionId, id, true);
  await expect(chips(small)).toHaveText(['#old']);
  await small.keyboard.type('temp ');
  await expect.poll(() => storedTags(serviceWorker, 'https://new.example/x')).toEqual(['old', 'temp']);
  const closed = small.waitForEvent('close');
  await small.locator('#quick-add-remove').click();
  await closed;
  expect(await bookmarkCount(serviceWorker)).toBe(0);
  expect(await storedTags(serviceWorker, 'https://new.example/x')).toEqual(['old']);
  await expect(card(page, 'New page')).toHaveCount(0);
});

test('the small window follows folders made or renamed and a move made elsewhere, and says when the tags given cannot be kept', async ({ context, extensionId, serviceWorker }) => {
  const ids = await serviceWorker.evaluate(async () => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    const page = await chrome.bookmarks.create({ parentId: '1', title: 'Page', url: 'https://page.example/' });
    return { music: music.id, page: page.id };
  });
  const small = await context.newPage();
  // storage.sync is full (other data in it): the tags given here cannot be saved.
  await small.addInitScript(() => {
    const sync = chrome.storage.sync;
    const real = sync.getBytesInUse.bind(sync);
    sync.getBytesInUse = ((keys?: string | string[] | null) => (keys == null ? Promise.resolve(200_000) : real(keys))) as typeof sync.getBytesInUse;
  });
  await small.setViewportSize({ width: 380, height: 640 });
  await small.goto(`chrome-extension://${extensionId}/gallery/quick-add.html?id=${ids.page}&new=1`);
  const first = small.locator('#quick-add-folders .move-option').first();
  await expect(first.locator('.move-option-name')).toHaveText('맨 위');
  await expect(tagInput(small)).toBeFocused();
  // A folder made elsewhere shows in the list, as renamed there too.
  const made = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', title: '여행' })).id);
  await expect.poll(() => folderNames(small)).toContain('여행');
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: '여행 2027' }), made);
  await expect.poll(() => folderNames(small)).toContain('여행 2027');
  expect(await folderNames(small)).not.toContain('여행');

  // Moved elsewhere (the gallery, another PC) while the window is open: the folder it is in now comes
  // first, and the one it was in is a folder to move it back to.
  await serviceWorker.evaluate(({ page, music }) => chrome.bookmarks.move(page, { parentId: music }), ids);
  await expect(first.locator('.move-option-name')).toHaveText('음악');
  await expect(first.locator('.move-option-current')).toHaveText('지금 폴더');
  await small.locator('#quick-add-folders .move-option', { hasText: '맨 위' }).click();
  await expect.poll(() => parentOf(serviceWorker, ids.page)).toBe('1');
  await expect(small.locator('#quick-add-status')).toHaveText('‘Page’을(를) 맨 위로 옮겼습니다.');

  // A tag given: the window says it could not be saved, as the gallery does.
  await tagInput(small).focus();
  await small.keyboard.type('later ');
  await expect(chips(small)).toHaveText(['#later']);
  await expect(small.locator('#quick-add-status')).toHaveText('동기화 저장 공간(태그·썸네일·폴더 꾸미기)이 가득 차 새 태그를 저장하지 못했습니다. 갤러리 설정의 ‘저장 공간’에서 정리하거나, 쓰지 않는 태그·썸네일을 지워 주세요.');
  await expect(small.locator('#quick-add-status')).toHaveAttribute('data-kind', 'error');
});

test('the small window is in the gallery’s language and theme', async ({ context, extensionId, serviceWorker }) => {
  const id = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' })).id);
  const gallery = await context.newPage();
  await openGallery(gallery, extensionId);
  await gallery.evaluate(() => {
    localStorage.setItem('gallery.language', 'en');
    localStorage.setItem('gallery.theme', 'light');
  });
  const small = await openSmall(context, extensionId, id, true);
  await expect(small.locator('html')).toHaveAttribute('lang', 'en');
  await expect(small.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(small).toHaveTitle('Add bookmark');
  await expect(small.locator('#quick-add-title')).toHaveText('Bookmarked');
  await expect(small.locator('label[for="quick-add-name"]')).toHaveText('Name');
  await expect(small.locator('#quick-add-folder-filter')).toHaveAttribute('placeholder', 'Find a folder by name');
  await expect(small.locator('#quick-add-folders .move-option').first()).toContainText('Current');
  await expect(small.locator('#quick-add-remove')).toHaveText('Remove bookmark');
  await expect(small.locator('#quick-add-done')).toHaveText('Done');
  const light = await small.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor);
  // Another theme chosen in the gallery shows at once.
  await gallery.evaluate(() => localStorage.setItem('gallery.theme', 'dark'));
  await expect(small.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await small.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor)).not.toBe(light);
});
