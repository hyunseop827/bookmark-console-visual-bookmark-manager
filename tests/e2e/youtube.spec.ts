// YouTube thumbnails (004) and playlist thumbnails (019), shown while previews are on (061): each test
// starts with them on.
import { expect, grantPreviews, passSaveDelay, test } from './fixtures';
import { solidPng } from './png';

const REAL = 'aaaaaaaaaaa';
const REMOVED = 'bbbbbbbbbbb';
const BROKEN = 'ccccccccccc';

test('shows YouTube thumbnails and keeps the fallback art when there is none', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await grantPreviews(context);
  const requested: string[] = [];
  await context.route('https://i.ytimg.com/**', (route) => {
    const url = route.request().url();
    requested.push(url);
    if (url.includes(REAL)) return route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) });
    if (url.includes(REMOVED)) return route.fulfill({ status: 404, contentType: 'image/png', body: solidPng(120, 90) });
    return route.fulfill({ status: 500, body: 'error' });
  });
  // The playlist has no thumbnail on YouTube.
  const oembed: string[] = [];
  await context.route('https://www.youtube.com/oembed**', (route) => {
    oembed.push(route.request().url());
    return route.fulfill({ status: 404, body: 'Not Found' });
  });

  await serviceWorker.evaluate(
    async (ids) => {
      const folder = { id: '1' };
      for (const [title, url] of [
        ['영상', `https://www.youtube.com/watch?v=${ids.REAL}`],
        ['지워진 영상', `https://youtu.be/${ids.REMOVED}`],
        ['오류', `https://www.youtube.com/shorts/${ids.BROKEN}`],
        ['재생목록', 'https://www.youtube.com/playlist?list=PLabc123'],
        ['일반', 'https://example.com/'],
      ]) {
        await chrome.bookmarks.create({ parentId: folder.id, title, url });
      }
    },
    { REAL, REMOVED, BROKEN },
  );

  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  const cards = page.locator('.card');
  await expect(cards).toHaveCount(5);

  const real = cards.nth(0);
  await expect(real.locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  await expect(real.locator('img.card-image')).toHaveAttribute('src', `https://i.ytimg.com/vi/${REAL}/hqdefault.jpg`);
  await expect(real.locator('img.card-image')).toHaveCSS('object-fit', 'cover');
  await expect(real.locator('.card-initial')).toHaveText('영');

  for (const index of [1, 2]) {
    await expect(cards.nth(index).locator('img')).toHaveCount(0);
    await expect(cards.nth(index).locator('.card-thumb')).not.toHaveClass(/card-thumb--image/);
  }
  await expect(cards.nth(3).locator('img')).toHaveCount(0);
  await expect(cards.nth(4).locator('img')).toHaveCount(0);

  expect(requested.sort()).toEqual(
    [REAL, REMOVED, BROKEN].map((id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`).sort(),
  );
  // Only the playlist was asked about, and its card keeps the fallback art without an error.
  await expect.poll(() => oembed).toHaveLength(1);
  expect(new URL(oembed[0]!).searchParams.get('url')).toBe('https://www.youtube.com/playlist?list=PLabc123');
  await expect(cards.nth(3).locator('img')).toHaveCount(0);
  await expect(page.locator('#status')).toHaveText('');
});

const PLAYLIST_IMAGE = 'https://i.ytimg.com/vi/firstvideo1/hqdefault.jpg';

test('playlist cards show the thumbnail YouTube gives for the playlist, cached for the next visit', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await grantPreviews(context);
  await context.route('https://i.ytimg.com/**', (route) =>
    route.request().url() === PLAYLIST_IMAGE
      ? route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) })
      : route.fulfill({ status: 404, body: '' }),
  );
  const oembed: string[] = [];
  await context.route('https://www.youtube.com/oembed**', (route) => {
    const asked = new URL(new URL(route.request().url()).searchParams.get('url')!).searchParams.get('list');
    oembed.push(asked ?? '');
    if (asked === 'PLgood') {
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ thumbnail_url: PLAYLIST_IMAGE }) });
    }
    // Not a YouTube image: not used.
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ thumbnail_url: 'https://evil.example/a.png' }) });
  });
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '목록' });
    for (const [parentId, title, url] of [
      ['1', '재생목록', 'https://www.youtube.com/playlist?list=PLgood'],
      [folder.id, '같은 목록', 'https://music.youtube.com/playlist?list=PLgood&si=x'],
      ['1', '이상한 목록', 'https://www.youtube.com/playlist?list=PLodd'],
      ['1', '영상과 목록', 'https://www.youtube.com/watch?v=aaaaaaaaaaa&list=PLvideo'],
      ['1', '일반', 'https://example.com/?list=PLnot'],
    ]) {
      await chrome.bookmarks.create({ parentId, title, url });
    }
  });

  const page = await context.newPage();
  await page.clock.install();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  const card = (title: string) => page.locator('.card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });
  await expect(card('재생목록').locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  await expect(card('재생목록').locator('img.card-image')).toHaveAttribute('src', PLAYLIST_IMAGE);
  await expect(card('이상한 목록').locator('img')).toHaveCount(0);
  // One request per playlist (two bookmarks share PLgood); none for the video or other links.
  await expect.poll(() => [...oembed].sort()).toEqual(['PLgood', 'PLodd']);

  // In the folder panel and in the search view too.
  await page.locator('.folder-card .folder-open').first().dblclick();
  await expect(card('같은 목록').locator('img.card-image')).toHaveAttribute('src', PLAYLIST_IMAGE);
  await page.locator('#folder-close').click();
  await card('재생목록').hover();
  await card('재생목록').locator('.card-tags-edit').click();
  await page.locator('.card-tags-form-input').fill('플리 ');
  await page.locator('.card-tags-form-input').press('Escape');
  await page.locator('#search').fill('플리');
  await expect(page.locator('#cards .card:not([hidden])')).toHaveCount(1);
  await expect(page.locator('#cards .card:not([hidden]) img.card-image')).toHaveAttribute('src', PLAYLIST_IMAGE);
  await page.locator('#search').fill('');

  // Next visit: from the cache (076: written together, a moment after the answers came in), without
  // asking YouTube again.
  await passSaveDelay(page);
  await expect
    .poll(async () => Object.keys(await serviceWorker.evaluate(() => chrome.storage.local.get(null))).filter((key) => key.startsWith('ytpl:')).sort())
    .toEqual(['ytpl:PLgood', 'ytpl:PLodd']);
  oembed.length = 0;
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(card('재생목록').locator('img.card-image')).toHaveAttribute('src', PLAYLIST_IMAGE);
  await expect(card('재생목록').locator('.card-thumb')).toHaveClass(/card-thumb--image/);
  await page.waitForTimeout(500);
  expect(oembed).toEqual([]);
  const cached = await serviceWorker.evaluate(() => chrome.storage.local.get(null));
  expect(cached['ytpl:PLgood']).toMatchObject({ u: PLAYLIST_IMAGE });
  expect(cached['ytpl:PLodd']).toMatchObject({ u: null });
});

test('loads thumbnails lazily', async ({ context, extensionId, serviceWorker }) => {
  await grantPreviews(context);
  const requested = new Set<string>();
  await context.route('https://i.ytimg.com/**', (route) => {
    requested.add(route.request().url());
    return route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) });
  });
  await serviceWorker.evaluate(async () => {
    const folder = { id: '1' };
    await Promise.all(
      Array.from({ length: 300 }, (_, i) =>
        chrome.bookmarks.create({
          parentId: folder.id,
          title: `영상 ${i}`,
          url: `https://youtu.be/${String(i).padStart(11, 'v')}`,
        }),
      ),
    );
  });

  const page = await context.newPage();
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('.card')).toHaveCount(300);
  await expect(page.locator('.card-thumb--image').first()).toBeVisible();
  expect(requested.size).toBeGreaterThan(0);
  expect(requested.size).toBeLessThan(300);
});
