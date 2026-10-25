import { expect, test } from './fixtures';
import { solidPng } from './png';

const REAL = 'aaaaaaaaaaa';
const REMOVED = 'bbbbbbbbbbb';
const BROKEN = 'ccccccccccc';

test('shows YouTube thumbnails and keeps the fallback art when there is none', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const requested: string[] = [];
  await context.route('https://i.ytimg.com/**', (route) => {
    const url = route.request().url();
    requested.push(url);
    if (url.includes(REAL)) return route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) });
    if (url.includes(REMOVED)) return route.fulfill({ status: 404, contentType: 'image/png', body: solidPng(120, 90) });
    return route.fulfill({ status: 500, body: 'error' });
  });

  await serviceWorker.evaluate(
    async (ids) => {
      const folder = await chrome.bookmarks.create({ parentId: '2', title: '유튜브' });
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
});

test('loads thumbnails lazily', async ({ context, extensionId, serviceWorker }) => {
  const requested = new Set<string>();
  await context.route('https://i.ytimg.com/**', (route) => {
    requested.add(route.request().url());
    return route.fulfill({ contentType: 'image/png', body: solidPng(480, 360) });
  });
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '2', title: '많은 영상' });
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
