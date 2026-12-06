import type { Page, Worker } from '@playwright/test';
import { expect, installModule, test } from './fixtures';

const TITLES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

async function seed(worker: Worker, titles = TITLES) {
  return worker.evaluate(async (list) => {
    for (const title of list) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
  }, titles);
}

async function openGallery(page: Page, extensionId: string) {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const link = (page: Page, title: string) =>
  page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) }).locator('.card-link');

/** The title of the tile whose link or open button has focus, and where that tile is laid out. */
function focused(page: Page) {
  return page.evaluate(() => {
    const tile = document.activeElement?.closest<HTMLElement>('.card, .folder-card');
    return tile ? { title: tile.querySelector('.card-title')?.textContent, left: tile.offsetLeft, top: tile.offsetTop } : undefined;
  });
}

/** Saves tags for `url` from the service worker, as another PC would. */
async function remoteSet(worker: Worker, url: string, tags: string[]) {
  await installModule(worker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
  await worker.evaluate(
    async ({ url, tags }) => {
      const g = globalThis as unknown as {
        storeModule: typeof import('../../src/storage/metadata-store');
        urlKeyModule: typeof import('../../src/storage/url-key');
      };
      const store = await g.storeModule.MetadataStore.open();
      store.setTags(await g.urlKeyModule.urlKey(url), tags);
      await store.flush();
    },
    { url, tags },
  );
}

test('the arrow keys, Home and End move between tiles in the grid', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await link(page, 'A').focus();

  await page.keyboard.press('ArrowRight');
  expect((await focused(page))?.title).toBe('B');
  await page.keyboard.press('ArrowLeft');
  const first = (await focused(page))!;
  expect(first.title).toBe('A');

  // Down: the tile of the next row in the same column.
  await page.keyboard.press('ArrowDown');
  const below = (await focused(page))!;
  expect(below.top).toBeGreaterThan(first.top);
  expect(below.left).toBe(first.left);
  await page.keyboard.press('ArrowUp');
  expect((await focused(page))?.title).toBe('A');

  await page.keyboard.press('End');
  expect((await focused(page))?.title).toBe('I');
  // Not past the end, and the page does not take the key.
  await page.keyboard.press('ArrowRight');
  expect((await focused(page))?.title).toBe('I');
  await page.keyboard.press('Home');
  expect((await focused(page))?.title).toBe('A');
  await page.keyboard.press('ArrowLeft');
  expect((await focused(page))?.title).toBe('A');
});

test('in the list, up and down go to the row above or below', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, ['A', 'B', 'C']);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#view').selectOption('list');
  await link(page, 'A').focus();
  await page.keyboard.press('ArrowDown');
  expect((await focused(page))?.title).toBe('B');
  await page.keyboard.press('ArrowDown');
  expect((await focused(page))?.title).toBe('C');
  await page.keyboard.press('ArrowDown');
  expect((await focused(page))?.title).toBe('C');
  await page.keyboard.press('ArrowUp');
  expect((await focused(page))?.title).toBe('B');
});

test('up from the first row goes to the categories, which move with the arrows and lead back down', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  await remoteSet(serviceWorker, 'https://c.example/', ['힙합']);
  await remoteSet(serviceWorker, 'https://e.example/', ['재즈']);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator('#tag-bar')).toBeVisible();
  await link(page, 'B').focus();

  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#tag-bar .tag-all')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#tag-bar .tag-all')).toBeFocused();
  // Right along the categories (전체 폴더 최근 추가 태그 없음 중복), then to the first tag.
  for (const name of ['폴더', '최근 추가', '태그 없음', '중복']) {
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#tag-bar .rail-category', { hasText: name })).toBeFocused();
  }
  await page.keyboard.press('ArrowRight');
  const chip = page.locator('#tag-bar .tag-chip').first();
  await expect(chip).toBeFocused();
  const tag = await chip.getAttribute('data-tag');

  // Enter presses the category, as a click does: only its bookmarks show.
  await page.keyboard.press('Enter');
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#cards .card:not([hidden])')).toHaveCount(1);

  // Down goes to the first tile shown; up from it comes back to the pressed category.
  await page.keyboard.press('ArrowDown');
  expect((await focused(page))?.title).toBe(tag === '힙합' ? 'C' : 'E');
  await page.keyboard.press('ArrowUp');
  await expect(chip).toBeFocused();

  await page.keyboard.press('End');
  await expect(page.locator('#tag-bar .tag-chip').last()).toBeFocused();
  await page.keyboard.press('Home');
  await expect(page.locator('#tag-bar .tag-all')).toBeFocused();
});

test('without tags, up from the first row goes to the pressed category', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, ['A', 'B']);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator('#tag-bar .tag-chip')).toHaveCount(0);
  await link(page, 'B').focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#tag-bar .tag-all')).toBeFocused();
});

test('down in the search field goes to the first result, skipping hidden cards', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#search').fill('g.example');
  await expect(page.locator('#cards .card:not([hidden])')).toHaveCount(1);
  await page.locator('#search').press('ArrowDown');
  expect((await focused(page))?.title).toBe('G');
  // With nothing shown, the field keeps focus.
  await page.locator('#search').fill('없는말');
  await page.locator('#search').press('ArrowDown');
  await expect(page.locator('#search')).toBeFocused();
});

test('Enter on a tile opens its page in a new tab', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, ['A', 'B']);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await context.route('https://b.example/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>B</title>' }));
  await link(page, 'B').focus();
  const opened = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  expect((await opened).url()).toContain('b.example');
});

test('Enter on a folder opens it with focus inside, the arrows move there, and Escape returns to the folder', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '모음' });
    for (const title of ['X', 'Y', 'Z']) await chrome.bookmarks.create({ parentId: folder.id, title, url: `https://${title.toLowerCase()}.example/` });
    await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const open = page.locator('#cards .folder-open');
  await open.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#folder-window')).toBeVisible();
  expect((await focused(page))?.title).toBe('X');
  await page.keyboard.press('ArrowRight');
  expect((await focused(page))?.title).toBe('Y');
  // Up on the panel's first row stays in the panel.
  await page.keyboard.press('ArrowUp');
  expect((await focused(page))?.title).toBe('Y');

  await page.keyboard.press('Escape');
  await expect(page.locator('#folder-window')).toBeHidden();
  await expect(open).toBeFocused();
});

test('an empty folder opened with Enter puts focus on the close button', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: '빈 폴더' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#cards .folder-open').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#folder-close')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#folder-window')).toBeHidden();
  await expect(page.locator('#cards .folder-open')).toBeFocused();
});

test('arrow keys typed in a card field edit the text, not the tiles', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, ['A', 'B']);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const card = page.locator('#cards .card').first();
  // The window is wide enough for the dock: choose the card, then 이름 바꾸기 there.
  await card.locator('.card-link').click();
  await page.locator('.dock-action', { hasText: '이름 바꾸기' }).click();
  const input = card.locator('.card-rename-input');
  await expect(input).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Home');
  await expect(input).toBeFocused();
});

test('a tile reached by the keyboard under the header is scrolled out from under it', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, Array.from({ length: 60 }, (_, index) => `T${index}`));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await link(page, 'T59').focus();
  await page.keyboard.press('Home');
  expect((await focused(page))?.title).toBe('T0');
  const [tileTop, headerBottom] = await page.evaluate(() => [
    document.activeElement!.closest('.card')!.getBoundingClientRect().top,
    document.querySelector('.gallery-header')!.getBoundingClientRect().bottom,
  ]);
  expect(tileTop).toBeGreaterThanOrEqual(headerBottom);
});
