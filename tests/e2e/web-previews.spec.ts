// Previews (021): web previews, and since 061 YouTube thumbnails too, behind one switch that is the
// access to websites the user grants.
import type { BrowserContext, Locator, Page, Route, Worker } from '@playwright/test';
import { askForPreviews, blockInternet, expect, fakePermissions, installModule, passSaveDelay, placeFolderWindow, test } from './fixtures';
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

/**
 * Waits until no page has been asked for in a quarter of a second (079: in place of a second's wait):
 * the tiles come near have all been asked for then, as asking waits for nothing but the answers, which
 * come at once here.
 */
async function settled(page: Page, asked: string[]): Promise<void> {
  await expect
    .poll(async () => {
      const before = asked.length;
      await page.waitForTimeout(250);
      return asked.length - before;
    })
    .toBe(0);
}

/** The keys of the previews this PC keeps (web previews "og:", playlist thumbnails "ytpl:"). */
async function cachedKeys(worker: Worker): Promise<string[]> {
  const stored = await worker.evaluate(() => chrome.storage.local.get(null));
  return Object.keys(stored)
    .filter((key) => key.startsWith('og:') || key.startsWith('ytpl:'))
    .sort();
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
  await page.clock.install();
  await fakePermissions(page);
  await openGallery(page, extensionId);
  const button = page.locator('#web-previews');
  const requested = () => page.evaluate(() => (window as unknown as { permissionState: { requested: unknown[] } }).permissionState.requested);

  // What they do and why Chrome is about to ask comes first (080). Not now: nothing was asked for.
  await button.click();
  const told = page.locator('#previews-dialog');
  await expect(told.locator('#previews-title')).toHaveText('미리보기 켜기');
  await expect(told.locator('li')).toHaveCount(4);
  await expect(told.locator('li').first()).toContainText('크롬이 모든 웹사이트에 접근해도 되는지 묻습니다.');
  // What is skipped, no more than docs/PRIVACY.md promises (084): an office's own site under an ordinary name is not told.
  await expect(told.locator('li').nth(1)).toContainText('집이나 회사 안에서 쓰는 숫자 주소(192.168.0.1 등)의 북마크는 건너뜁니다.');
  await expect(told.locator('#previews-go')).toBeFocused();
  await told.getByRole('button', { name: '취소' }).click();
  await expect(told).toBeHidden();
  await expect(button).toBeFocused();
  expect(await requested()).toEqual([]);

  // Refused: stays off, says so; YouTube stays off too.
  await page.evaluate(() => ((window as unknown as { permissionState: { answer: boolean } }).permissionState.answer = false));
  await askForPreviews(page);
  await expect(page.locator('#status')).toHaveText('미리보기 권한을 받지 못했습니다.');
  await expect(button).toHaveText('미리보기 켜기');
  expect(await requested()).toEqual([{ origins: ['http://*/*', 'https://*/*'] }]);
  await page.waitForTimeout(300);
  expect(asked).toEqual([]);
  expect(youtube).toEqual([]);
  await expect(card(page, 'Y').locator('img')).toHaveCount(0);

  // Granted: on, and every web page without a thumbnail of its own is fetched once.
  await page.evaluate(() => ((window as unknown as { permissionState: { answer: boolean } }).permissionState.answer = true));
  await askForPreviews(page);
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

  // Cached: shown on the next visit without fetching again (076: written together, a moment after
  // they came in).
  await passSaveDelay(page);
  await expect.poll(async () => (await cachedKeys(serviceWorker)).length).toBe(4);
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

  // Escape closes the window that says what they do, and not the folder window under it too (080).
  await page.locator('#folder-window .folder-window-header').click({ position: { x: 120, y: 10 } });
  await button.click();
  await expect(page.locator('#previews-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#previews-dialog')).toBeHidden();
  await expect(page.locator('#folder-window')).toBeVisible();
  await outer.locator('.card-link').click();

  // On: back on all of them at once, the dock's copy of the chosen video shown once its image comes in.
  await askForPreviews(page);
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
  await askForPreviews(page);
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

  await askForPreviews(page);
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

test('turning previews off stops the pages asked for, waiting or under way, and keeps none of them; on again asks again (076)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await blockInternet(context);
  const asked: string[] = [];
  /** Requests not answered (until `answering`): they stay under way. */
  const held: Route[] = [];
  let answering = false;
  const answer = (route: Route) =>
    route.fulfill({
      contentType: 'text/html; charset=utf-8',
      headers: { 'access-control-allow-origin': '*' },
      body: `<html><head><meta property="og:image" content="${IMAGE}"></head><body></body></html>`,
    });
  await context.route('https://site.example/**', (route) => {
    asked.push(new URL(route.request().url()).pathname);
    if (answering) return answer(route);
    held.push(route);
    return undefined;
  });
  await context.route('https://img.example/**', (route) => route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) }));
  // Twelve pages on the bookmark bar, all on the screen.
  const paths = Array.from({ length: 12 }, (_, i) => `/p${i}`);
  await serviceWorker.evaluate(async (paths) => {
    for (const path of paths) await chrome.bookmarks.create({ parentId: '1', title: path.slice(1), url: `https://site.example${path}` });
  }, paths);
  const page = await context.newPage();
  await page.clock.install();
  const cutOff: string[] = [];
  page.on('requestfailed', (request) => {
    if (request.url().startsWith('https://site.example/')) cutOff.push(new URL(request.url()).pathname);
  });
  await fakePermissions(page, { granted: true });
  await openGallery(page, extensionId);
  const button = page.locator('#web-previews');
  await expect(button).toHaveText('미리보기 끄기');
  // Four at once (web-previews.ts MAX_REQUESTS), under way; the others wait their turn.
  await expect.poll(() => asked.length).toBe(4);
  await page.waitForTimeout(300);
  expect(asked).toHaveLength(4);

  // Off: the four under way are cut off and the waiting ones never go out.
  await button.click();
  await expect(button).toHaveText('미리보기 켜기');
  await expect.poll(() => [...cutOff].sort()).toEqual([...asked].sort());
  // An answer coming now is too late (the request is gone), and none of them is cached, even once the
  // cache has been written.
  await Promise.all(held.map((route) => answer(route).catch(() => {})));
  await passSaveDelay(page);
  await page.waitForTimeout(300);
  expect(asked).toHaveLength(4);
  expect(await cachedKeys(serviceWorker)).toEqual([]);
  for (const path of paths) await expect(card(page, path.slice(1)).locator('img')).toHaveCount(0);

  // On again: the pages on the screen are asked for again, answered now, shown and cached.
  answering = true;
  await askForPreviews(page);
  await expect(button).toHaveText('미리보기 끄기');
  for (const path of paths) await expect(card(page, path.slice(1)).locator('img.card-image')).toHaveAttribute('src', IMAGE);
  expect(asked.slice(4).sort()).toEqual([...paths].sort());
  await passSaveDelay(page);
  await expect.poll(async () => (await cachedKeys(serviceWorker)).length).toBe(paths.length);
});

test('no page is asked for while access to websites is being given back, by the button or in Chrome (076)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { asked } = await serveSites(context);
  // 150 pages: many screens of tiles.
  await serviceWorker.evaluate(async () => {
    for (let i = 0; i < 150; i += 1) await chrome.bookmarks.create({ parentId: '1', title: `P${i}`, url: `https://site.example/p${i}` });
  });
  const page = await context.newPage();
  await page.clock.install();
  await fakePermissions(page, { granted: true });
  // Giving access back, and asking about it once Chrome took it back, take a moment, as they may in
  // Chrome: 1.5 s on the page's clock, which the test moves on (079). takeBack() stands in for access
  // taken back in chrome://extensions.
  await page.addInitScript(() => {
    type Calls = { contains: (...args: unknown[]) => Promise<boolean>; remove: (...args: unknown[]) => Promise<boolean>; onRemoved: object };
    const permissions = (globalThis as { chrome?: { permissions?: Calls } }).chrome?.permissions;
    if (!permissions) return;
    const { contains, remove } = permissions;
    const later = (answer: () => Promise<boolean>) => new Promise<boolean>((resolve) => setTimeout(() => resolve(answer()), 1500));
    const listeners: (() => void)[] = [];
    let takenBack = false;
    Object.assign(permissions, {
      remove: (...args: unknown[]) => later(() => remove(...args)),
      contains: (...args: unknown[]) => (takenBack ? later(() => contains(...args)) : contains(...args)),
    });
    Object.assign(permissions.onRemoved, { addListener: (listener: () => void) => listeners.push(listener) });
    Object.assign(globalThis, {
      takeBack: () => {
        takenBack = true;
        localStorage.removeItem('test.granted');
        for (const listener of listeners) listener();
      },
    });
  });
  await openGallery(page, extensionId);
  const button = page.locator('#web-previews');
  /** A moment for the tiles to come near while Chrome has not answered, then its answer. */
  const answerLater = async () => {
    await page.waitForTimeout(300);
    await page.clock.runFor(1_500);
  };
  await expect.poll(() => asked).toContain('/p0');
  await settled(page, asked);
  let count = asked.length;

  // Off by the button: tiles come near while access is given back, and none is asked for.
  await button.click();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await answerLater();
  await expect(button).toHaveText('미리보기 켜기');
  await page.waitForTimeout(500);
  expect(asked.slice(count)).toEqual([]);

  // On again (the button is above the tiles: pressing it scrolls up to it), then down to the end: the
  // tiles come near are asked for.
  await askForPreviews(page);
  await expect(button).toHaveText('미리보기 끄기');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => asked).toContain('/p149');
  await settled(page, asked);
  count = asked.length;

  // Taken back in Chrome: tiles come near while it is asked about, and none is asked for.
  await page.evaluate(() => (globalThis as unknown as { takeBack: () => void }).takeBack());
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2));
  await answerLater();
  await expect(button).toHaveText('미리보기 켜기');
  await page.waitForTimeout(500);
  expect(asked.slice(count)).toEqual([]);
});

test('pages are asked for only for the tiles on the screen or a screen away, and more as they come near: scrolled to or in a folder window (076)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { asked } = await serveSites(context);
  // The folder 폴더 first, holding 40 pages (its first ones on its tile, as papers), then 150 pages:
  // many screens of tiles.
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '폴더' });
    for (let i = 0; i < 40; i += 1) await chrome.bookmarks.create({ parentId: folder.id, title: `F${i}`, url: `https://site.example/f${i}` });
    for (let i = 0; i < 150; i += 1) await chrome.bookmarks.create({ parentId: '1', title: `P${i}`, url: `https://site.example/p${i}` });
  });
  const page = await context.newPage();
  await fakePermissions(page, { granted: true });
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 140, width: 480, height: 360 });
  const askedOf = (letter: string) => asked.filter((path) => path.startsWith(`/${letter}`));

  // The tiles on the screen and near it, and the papers on the folder's tile (three in the default shape).
  await expect.poll(() => asked).toContain('/p0');
  await expect.poll(() => askedOf('f').sort()).toEqual(['/f0', '/f1', '/f2']);
  await settled(page, asked);
  expect(askedOf('p').length).toBeGreaterThan(8);
  expect(askedOf('p').length).toBeLessThan(80);
  expect(asked).not.toContain('/p149');
  expect(askedOf('f')).toHaveLength(3);

  // The folder's window: the tiles in its view and near it.
  await page.locator('#cards .folder-card .folder-open').first().dblclick();
  await expect(page.locator('#folder-cards .card')).toHaveCount(40);
  await expect.poll(() => asked).toContain('/f3');
  await settled(page, asked);
  expect(asked).not.toContain('/f39');
  // Scrolled down its list: the ones come near.
  await page.locator('#folder-cards').evaluate((list) => (list.scrollTop = list.scrollHeight));
  await expect.poll(() => asked).toContain('/f39');

  // The gallery scrolled to its end: its last tiles too, not the ones passed over on the way.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => asked).toContain('/p149');
  expect(asked).not.toContain('/p75');
  // Each page once.
  expect(new Set(asked).size).toBe(asked.length);
});
