// Previews (021): web previews, and since 061 YouTube thumbnails too, behind one switch that is the
// access to websites the user grants.
import type { BrowserContext, Locator, Page, Worker } from '@playwright/test';
import { blockInternet, expect, fakePermissions, installModule, placeFolderWindow, test } from './fixtures';
import { solidPng } from './png';

const IMAGE = 'https://img.example/a.png';
const VIDEO_IMAGE = 'https://i.ytimg.com/vi/aaaaaaaaaaa/hqdefault.jpg';
const PLAYLIST_IMAGE = 'https://i.ytimg.com/vi/firstvideo1/hqdefault.jpg';

/**
 * Serves the bookmarked pages (allowing the extension page by CORS, in place of the real permission)
 * and YouTube (its images and the playlist's oEmbed), and records requests: the paths of the pages,
 * and every request to YouTube. Other sites are cut off.
 */
async function serveSites(context: BrowserContext): Promise<{ asked: string[]; youtube: string[] }> {
  await blockInternet(context);
  const asked: string[] = [];
  const youtube: string[] = [];
  const html = (body: string) => ({
    contentType: 'text/html; charset=utf-8',
    headers: { 'access-control-allow-origin': '*' },
    body: `<html><head>${body}</head><body></body></html>`,
  });
  await context.route('https://site.example/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    asked.push(path);
    if (path === '/a') return route.fulfill(html(`<meta property="og:image" content="${IMAGE}">`));
    if (path === '/broken') return route.fulfill(html('<meta property="og:image" content="https://img.example/broken.png">'));
    return route.fulfill(html('<title>no image</title>'));
  });
  await context.route('https://img.example/**', (route) =>
    route.request().url() === IMAGE ? route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) }) : route.fulfill({ status: 404, body: '' }),
  );
  await context.route('https://i.ytimg.com/**', (route) => {
    youtube.push(route.request().url());
    return route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) });
  });
  await context.route('https://www.youtube.com/oembed**', (route) => {
    youtube.push(route.request().url());
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ thumbnail_url: PLAYLIST_IMAGE }) });
  });
  return { asked, youtube };
}

async function seed(worker: Worker) {
  await installModule(worker, 'src/storage/url-key.ts', 'urlKeyModule');
  await worker.evaluate(async () => {
    for (const [title, url] of [
      ['A', 'https://site.example/a'],
      ['A2', 'https://site.example/a#again'],
      ['B', 'https://site.example/b'],
      ['Broken', 'https://site.example/broken'],
      ['Chosen', 'https://site.example/chosen'],
      ['Y', 'https://www.youtube.com/watch?v=aaaaaaaaaaa'],
      ['P', 'https://www.youtube.com/playlist?list=PLgood'],
      ['Settings', 'chrome://settings/'],
    ]) {
      await chrome.bookmarks.create({ parentId: '1', title, url });
    }
    // Chosen has a thumbnail address of its own (020), so no preview is fetched for it.
    const key = await (globalThis as unknown as { urlKeyModule: { urlKey(url: string): Promise<string> } }).urlKeyModule.urlKey(
      'https://site.example/chosen',
    );
    await chrome.storage.sync.set({ [`th.${key}`]: 'https://img.example/a.png' });
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

function card(page: Page, title: string): Locator {
  return page.locator('.card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });
}

test('without access to websites, the button offers to turn previews on, and no page or YouTube image is asked for', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { asked, youtube } = await serveSites(context);
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const button = page.locator('#web-previews');
  await expect(button).toBeVisible();
  await expect(button).toHaveText('미리보기 켜기');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(button).toHaveAttribute(
    'title',
    '유튜브 썸네일과 웹 페이지 미리보기(북마크한 사이트의 대표 이미지)를 보여 줍니다. 모든 사이트 접근 권한을 요청합니다.',
  );
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  await expect(card(page, 'A').locator('img')).toHaveCount(0);
  // Previews off are YouTube's too (061): the video and the playlist keep their fallback art, and
  // neither i.ytimg.com nor the playlist's oEmbed is asked.
  await expect(card(page, 'Y').locator('img')).toHaveCount(0);
  await expect(card(page, 'P').locator('img')).toHaveCount(0);
  expect(youtube).toEqual([]);
  // A thumbnail the user chose shows all the same.
  await expect(card(page, 'Chosen').locator('img.card-image')).toHaveAttribute('src', IMAGE);
});

test('turning previews on asks for websites, then shows each page image and YouTube’s; turning them off hides them', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { asked, youtube } = await serveSites(context);
  await seed(serviceWorker);
  const page = await context.newPage();
  await fakePermissions(page);
  await openGallery(page, extensionId);
  const button = page.locator('#web-previews');
  const requested = () => page.evaluate(() => (window as unknown as { permissionState: { requested: unknown[] } }).permissionState.requested);

  // Refused: stays off, says so; YouTube stays off too.
  await page.evaluate(() => ((window as unknown as { permissionState: { answer: boolean } }).permissionState.answer = false));
  await button.click();
  await expect(page.locator('#status')).toHaveText('미리보기 권한을 받지 못했습니다.');
  await expect(button).toHaveText('미리보기 켜기');
  expect(await requested()).toEqual([{ origins: ['http://*/*', 'https://*/*'] }]);
  await page.waitForTimeout(300);
  expect(asked).toEqual([]);
  expect(youtube).toEqual([]);
  await expect(card(page, 'Y').locator('img')).toHaveCount(0);

  // Granted: on, and every web page without a thumbnail of its own is fetched once.
  await page.evaluate(() => ((window as unknown as { permissionState: { answer: boolean } }).permissionState.answer = true));
  await button.click();
  await expect(button).toHaveText('미리보기 끄기');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  for (const title of ['A', 'A2']) {
    await expect(card(page, title).locator('img.card-image')).toHaveAttribute('src', IMAGE);
    await expect(card(page, title).locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  }
  await expect.poll(() => [...asked].sort()).toEqual(['/a', '/b', '/broken']);
  await expect(card(page, 'B').locator('img')).toHaveCount(0);
  // An image that does not load leaves the fallback art.
  await expect(card(page, 'Broken').locator('img')).toHaveCount(0);
  // The chosen address keeps its own thumbnail; the YouTube video and playlist show theirs (061),
  // the playlist's asked from YouTube once.
  await expect(card(page, 'Chosen').locator('img.card-image')).toHaveAttribute('src', IMAGE);
  await expect(card(page, 'Y').locator('img.card-image')).toHaveAttribute('src', VIDEO_IMAGE);
  await expect(card(page, 'P').locator('img.card-image')).toHaveAttribute('src', PLAYLIST_IMAGE);
  await expect(card(page, 'P').locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  expect(youtube.filter((url) => url.includes('/oembed'))).toHaveLength(1);

  // Cached: shown on the next visit without fetching again.
  asked.length = 0;
  youtube.length = 0;
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(button).toHaveText('미리보기 끄기');
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', IMAGE);
  await expect(card(page, 'P').locator('img.card-image')).toHaveAttribute('src', PLAYLIST_IMAGE);
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  expect(youtube.filter((url) => url.includes('/oembed'))).toEqual([]);
  const cached = await serviceWorker.evaluate(async () =>
    Object.values(Object.fromEntries(Object.entries(await chrome.storage.local.get(null)).filter(([key]) => key.startsWith('og:')))),
  );
  expect(cached).toHaveLength(3);

  // Off: the permission is given back and previews leave the cards, YouTube's too (the cache stays).
  await button.click();
  await expect(button).toHaveText('미리보기 켜기');
  await expect(card(page, 'A').locator('img')).toHaveCount(0);
  await expect(card(page, 'Y').locator('img')).toHaveCount(0);
  await expect(card(page, 'P').locator('img')).toHaveCount(0);
  await expect(card(page, 'Chosen').locator('img.card-image')).toHaveAttribute('src', IMAGE);
  expect(await page.evaluate(() => localStorage.getItem('test.granted'))).toBeNull();
  // Off after a reload too, and YouTube is not asked.
  youtube.length = 0;
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(button).toHaveText('미리보기 켜기');
  await expect(card(page, 'Y').locator('img')).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(youtube).toEqual([]);
});

test('turning previews off and on takes YouTube images off and back onto tiles, folder papers, open windows and the dock at once', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { youtube } = await serveSites(context);
  // Bookmark bar: the video Y, and the folder 영상 holding the video V2 (a paper on its tile).
  const folder = await serviceWorker.evaluate(async () => {
    await chrome.bookmarks.create({ parentId: '1', title: 'Y', url: 'https://www.youtube.com/watch?v=aaaaaaaaaaa' });
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '영상' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'V2', url: 'https://youtu.be/bbbbbbbbbbb' });
    return folder.id;
  });
  const V2_IMAGE = 'https://i.ytimg.com/vi/bbbbbbbbbbb/hqdefault.jpg';
  const page = await context.newPage();
  await fakePermissions(page, { granted: true });
  // Wide enough for the dock.
  await page.setViewportSize({ width: 1440, height: 900 });
  await openGallery(page, extensionId);
  // Out of the way of the gallery's tiles.
  await placeFolderWindow(page, { x: 520, y: 420, width: 480, height: 360 });
  const button = page.locator('#web-previews');
  const outer = card(page, 'Y');
  const paper = page.locator(`#cards .folder-card[data-folder-id="${folder}"] .folder-paper`);
  const inWindow = page.locator('.folder-window .card');
  const dockPicture = page.locator('#dock-preview .dock-picture');

  await expect(button).toHaveText('미리보기 끄기');
  await expect(outer.locator('img.card-image')).toHaveAttribute('src', VIDEO_IMAGE);
  await expect(paper.locator('img.card-image')).toHaveAttribute('src', V2_IMAGE);
  // The folder opened: its window's tile, and the dock showing the window's folder with its paper.
  await page.locator(`#cards .folder-card[data-folder-id="${folder}"] .folder-open`).dblclick();
  await expect(inWindow.locator('img.card-image')).toHaveAttribute('src', V2_IMAGE);
  await expect(dockPicture.locator('.folder-paper img.card-image')).toHaveAttribute('src', V2_IMAGE);

  // Off: gone from all of them at once, and YouTube is not asked again.
  await button.click();
  await expect(button).toHaveText('미리보기 켜기');
  await expect(outer.locator('img')).toHaveCount(0);
  await expect(paper.locator('img')).toHaveCount(0);
  await expect(inWindow.locator('img')).toHaveCount(0);
  await expect(dockPicture.locator('img')).toHaveCount(0);
  // The video chosen: the dock shows its fallback art.
  await outer.locator('.card-link').click();
  await expect(page.locator('#dock-title')).toHaveText('Y');
  await expect(dockPicture.locator('img')).toHaveCount(0);
  await expect(dockPicture).not.toHaveClass(/card-thumb--image/);
  const asked = youtube.length;
  await page.waitForTimeout(300);
  expect(youtube).toHaveLength(asked);

  // On: back on all of them at once, the dock's copy of the chosen video shown once its image comes in.
  await button.click();
  await expect(button).toHaveText('미리보기 끄기');
  await expect(outer.locator('img.card-image')).toHaveAttribute('src', VIDEO_IMAGE);
  await expect(outer.locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  await expect(paper.locator('img.card-image')).toHaveAttribute('src', V2_IMAGE);
  await expect(inWindow.locator('img.card-image')).toHaveAttribute('src', V2_IMAGE);
  await expect(dockPicture.locator('img.card-image')).toHaveAttribute('src', VIDEO_IMAGE);
  await expect(dockPicture).toHaveClass(/card-thumb--image/);
  await expect(page.locator('#dock-title')).toHaveText('Y');
});

test('a playlist thumbnail and a web preview fetched once previews are on come onto folder papers and the dock too', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { asked, youtube } = await serveSites(context);
  // Bookmark bar: the folder 목록 holding the playlist P and the page A (papers on its tile), none cached.
  const folder = await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '목록' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'P', url: 'https://www.youtube.com/playlist?list=PLgood' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'A', url: 'https://site.example/a' });
    return folder.id;
  });
  const page = await context.newPage();
  await fakePermissions(page);
  // Wide enough for the dock.
  await page.setViewportSize({ width: 1440, height: 900 });
  await openGallery(page, extensionId);
  const tile = page.locator(`#cards .folder-card[data-folder-id="${folder}"]`);
  const papers = tile.locator('.folder-paper');
  const dockPapers = page.locator('#dock-preview .dock-picture .folder-paper');
  await expect(papers).toHaveCount(2);
  await expect(papers.locator('img')).toHaveCount(0);
  // The folder chosen: the dock shows its picture, without images yet.
  await tile.locator('.folder-open').click();
  await expect(page.locator('#dock-title')).toHaveText('목록');
  await expect(dockPapers).toHaveCount(2);
  await expect(dockPapers.locator('img')).toHaveCount(0);

  // On: the playlist's thumbnail and the page's image are asked for after the tile was drawn again,
  // and come onto its papers as they come in, and onto the dock's copy of it.
  await page.locator('#web-previews').click();
  await expect(page.locator('#web-previews')).toHaveText('미리보기 끄기');
  await expect(papers.nth(0).locator('img.card-image')).toHaveAttribute('src', PLAYLIST_IMAGE);
  await expect(papers.nth(1).locator('img.card-image')).toHaveAttribute('src', IMAGE);
  await expect(dockPapers.nth(0).locator('img.card-image')).toHaveAttribute('src', PLAYLIST_IMAGE);
  await expect(dockPapers.nth(1).locator('img.card-image')).toHaveAttribute('src', IMAGE);
  await expect(page.locator('#dock-title')).toHaveText('목록');
  expect(asked).toEqual(['/a']);
  expect(youtube.some((url) => url.startsWith('https://www.youtube.com/oembed'))).toBe(true);
});

test('while the browser is offline, no page is fetched', async ({ context, extensionId, serviceWorker }) => {
  const { asked } = await serveSites(context);
  await seed(serviceWorker);
  const page = await context.newPage();
  await fakePermissions(page, { granted: true });
  await context.setOffline(true);
  await openGallery(page, extensionId);
  await expect(page.locator('#web-previews')).toHaveText('미리보기 끄기');
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  await context.setOffline(false);
});

test('a permission call that fails, or access Chrome keeps, is said and changes nothing', async ({ context, extensionId, serviceWorker }) => {
  await serveSites(context);
  await seed(serviceWorker);
  const page = await context.newPage();
  await fakePermissions(page);
  await page.addInitScript(() => {
    Object.assign(chrome.permissions, {
      request: async () => Promise.reject(new Error('Prompt failed')),
      remove: async () => false,
    });
  });
  await openGallery(page, extensionId);
  const button = page.locator('#web-previews');

  await button.click();
  await expect(page.locator('#status')).toHaveText('미리보기를 바꾸지 못했습니다: Prompt failed');
  await expect(button).toHaveText('미리보기 켜기');

  await page.evaluate(() => localStorage.setItem('test.granted', '1'));
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(button).toHaveText('미리보기 끄기');
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', IMAGE);
  await button.click();
  await expect(page.locator('#status')).toHaveText('미리보기 권한을 돌려주지 못했습니다.');
  await expect(button).toHaveText('미리보기 끄기');
  await expect(card(page, 'A').locator('img.card-image')).toHaveAttribute('src', IMAGE);
});
