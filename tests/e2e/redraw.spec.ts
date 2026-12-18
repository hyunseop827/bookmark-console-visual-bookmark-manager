import type { Page, Worker } from '@playwright/test';
import { expect, grantPreviews, test } from './fixtures';

/** Opens the gallery and waits until it is drawn (`timeout`: how long, in ms, when not the default). */
async function openGallery(page: Page, extensionId: string, timeout?: number) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible({ timeout });
}

/** Bookmark bar: A, B (a YouTube video), C, 음악/[M1]. */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const a = await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    const b = await chrome.bookmarks.create({ parentId: '1', title: 'B', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' });
    const c = await chrome.bookmarks.create({ parentId: '1', title: 'C', url: 'https://c.example/' });
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    const m1 = await chrome.bookmarks.create({ parentId: music.id, title: 'M1', url: 'https://m1.example/' });
    return { a: a.id, b: b.id, c: c.id, music: music.id, m1: m1.id };
  });
}

/**
 * Marks every tile element now shown (a property the page's own code never sets), and returns a
 * function listing, in order, which tiles shown then are still the same elements.
 */
async function markTiles(page: Page) {
  await page.evaluate(() => {
    for (const tile of document.querySelectorAll<HTMLElement>('.card, .folder-card')) {
      (tile as HTMLElement & { marked?: string }).marked = tile.dataset.id ?? tile.dataset.folderId;
    }
  });
  return () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.card, .folder-card')].map(
        (tile) => (tile as HTMLElement & { marked?: string }).marked ?? 'new',
      ),
    );
}

test('a change to one bookmark replaces only its tile; the others stay, thumbnails and all', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  // Previews on (061), and the thumbnail request answered here with a 480×360 image, so it counts as loaded.
  await grantPreviews(context);
  await context.route('https://i.ytimg.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"/>' }),
  );
  const { a, b, c, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator(`.card[data-id="${b}"] .card-thumb--image`)).toHaveCount(1);
  const kept = await markTiles(page);

  // Renamed elsewhere: only that card is rebuilt.
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: 'A2' }), a);
  await expect(page.locator(`.card[data-id="${a}"] .card-title`)).toHaveText('A2');
  expect(await kept()).toEqual(['new', b, c, music]);
  // The video card still shows its loaded thumbnail, in the same image element.
  await expect(page.locator(`.card[data-id="${b}"] .card-thumb--image`)).toHaveCount(1);

  // Created: only the new card is built, in its place.
  const keptAgain = await markTiles(page);
  const d = await serviceWorker.evaluate(async () => (await chrome.bookmarks.create({ parentId: '1', index: 1, title: 'D', url: 'https://d.example/' })).id);
  await expect(page.locator('#cards .card-title')).toHaveText(['A2', 'D', 'B', 'C', '음악']);
  expect(await keptAgain()).toEqual([a, 'new', b, c, music]);

  // Moved: the same elements in the new order.
  const keptMoved = await markTiles(page);
  await serviceWorker.evaluate((id) => chrome.bookmarks.move(id, { parentId: '1', index: 0 }), c);
  await expect(page.locator('#cards .card-title')).toHaveText(['C', 'A2', 'D', 'B', '음악']);
  expect(await keptMoved()).toEqual([c, a, d, b, music]);

  // Removed: only that card goes.
  await serviceWorker.evaluate((id) => chrome.bookmarks.remove(id), d);
  await expect(page.locator('#cards .card-title')).toHaveText(['C', 'A2', 'B', '음악']);
  expect(await keptMoved()).toEqual([c, a, b, music]);
});

test('a folder tile is rebuilt when what it shows changes, and kept otherwise', async ({ context, extensionId, serviceWorker }) => {
  const { a, b, c, music, m1 } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  // A bookmark inside a folder inside changes: the folder shows neither it nor a new count, so its tile is kept.
  const inner = await serviceWorker.evaluate(async (id) => {
    const folder = await chrome.bookmarks.create({ parentId: id, title: '안' });
    return (await chrome.bookmarks.create({ parentId: folder.id, title: 'I1', url: 'https://i1.example/' })).id;
  }, music);
  await expect(page.locator(`.folder-card[data-folder-id="${music}"] .card-meta`)).toHaveText('북마크 1 · 폴더 1');
  const keptAfterInner = await markTiles(page);
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: 'I2' }), inner);
  await page.waitForTimeout(500);
  expect(await keptAfterInner()).toEqual([a, b, c, music]);

  // A bookmark the folder shows on its tile (one of its first items) is renamed: only the folder tile is rebuilt.
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: 'M2' }), m1);
  await expect(page.locator(`.folder-card[data-folder-id="${music}"] .folder-paper-initial`).first()).toHaveText('M');
  await page.waitForTimeout(500);
  expect(await keptAfterInner()).toEqual([a, b, c, 'new']);

  // A bookmark is added inside: the count changes, so only the folder tile is rebuilt.
  const keptBeforeAdd = await markTiles(page);
  await serviceWorker.evaluate((id) => chrome.bookmarks.create({ parentId: id, title: 'M3', url: 'https://m3.example/' }), music);
  await expect(page.locator(`.folder-card[data-folder-id="${music}"] .card-meta`)).toHaveText('북마크 2 · 폴더 1');
  expect(await keptBeforeAdd()).toEqual([a, b, c, 'new']);

  // The folder window updates the same way.
  await page.locator(`.folder-card[data-folder-id="${music}"] .folder-open`).dblclick();
  const keptInWindow = await markTiles(page);
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: 'M2b' }), m1);
  await expect(page.locator('#folder-cards .card-title')).toHaveText(['M2b', '안', 'M3']);
  const inWindow = (await keptInWindow()).slice(-3);
  inWindow.splice(1, 1); // the folder 안 in the panel
  expect(inWindow[0]).toBe('new');
  expect(inWindow[1]).not.toBe('new');
});

test('switching between the search view and the outer view keeps the cards and shows them all again', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, b, c } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const kept = await markTiles(page);

  await page.locator('#search').fill('zzz');
  await expect(page.locator('#cards .card')).toHaveCount(4);
  await expect(page.locator('#cards .card:visible')).toHaveCount(0);
  await page.locator('#search').fill('');
  await expect(page.locator('#cards .card:visible')).toHaveCount(3);
  await expect(page.locator('#cards .folder-card')).toHaveCount(1);
  // The bookmark cards of the bar are the same elements as before the search.
  expect((await kept()).slice(0, 3)).toEqual([a, b, c]);
});

test('a change while thousands of bookmarks are shown rebuilds one card', async ({ context, extensionId, serviceWorker }) => {
  const first = await serviceWorker.evaluate(async () => {
    // B0 first, then the others all at once (079: one by one, they took seconds).
    const { id } = await chrome.bookmarks.create({ parentId: '1', title: 'B0', url: 'https://b0.example/' });
    await Promise.all(
      Array.from({ length: 1999 }, (_, i) => chrome.bookmarks.create({ parentId: '1', title: `B${i + 1}`, url: `https://b${i + 1}.example/` })),
    );
    return id;
  });
  const page = await context.newPage();
  // Right after 2,000 bookmarks are made, Chrome is sometimes busy for several seconds before the
  // page even starts (the gallery itself is ready about 0.1 s after that), so it is given longer.
  await openGallery(page, extensionId, 30_000);
  await expect(page.locator('#cards .card')).toHaveCount(2000);
  const kept = await markTiles(page);
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: 'B0 renamed' }), first);
  await expect(page.locator(`.card[data-id="${first}"] .card-title`)).toHaveText('B0 renamed');
  const after = await kept();
  expect(after.filter((mark) => mark === 'new')).toHaveLength(1);
  expect(after[0]).toBe('new');
});

test('a folder renamed here and turned back elsewhere before the redraw shows Chrome’s name', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { a, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const folder = page.locator(`.folder-card[data-folder-id="${music}"]`);

  await folder.hover();
  await folder.locator('.card-edit').click();
  await page.locator('.card-rename-input').fill('노래');
  // Pressing another card's tag button saves the name and opens that card's tag field at once, so
  // the redraw for the rename waits for the tag field; meanwhile the name goes back in Chrome.
  const card = page.locator(`.card[data-id="${a}"]`);
  await card.locator('.card-tags-edit').click();
  await expect(page.locator('.card-tags-form-input')).toBeFocused();
  await expect(folder.locator('.folder-name')).toHaveText('노래');
  await serviceWorker.evaluate(async (id) => {
    await chrome.bookmarks.update(id, { title: '음악' });
    await chrome.bookmarks.create({ parentId: '1', title: 'NEW', url: 'https://new.example/' });
  }, music);
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape');
  await expect(page.locator('#cards .card-title', { hasText: 'NEW' })).toHaveCount(1);
  await expect(folder.locator('.folder-name')).toHaveText('음악');
});
