import type { Worker } from '@playwright/test';
import { expect, test } from './fixtures';

/** Creates a folder with bookmarks under "Other bookmarks" and returns their ids. */
async function seed(worker: Worker, items: { title: string; url: string }[]) {
  return worker.evaluate(async (list) => {
    const [root] = await chrome.bookmarks.getTree();
    const other = root!.children!.find((node) => node.id === '2') ?? root!.children![1]!;
    const folder = await chrome.bookmarks.create({ parentId: other.id, title: '시험 폴더' });
    const ids: string[] = [];
    for (const item of list) ids.push((await chrome.bookmarks.create({ parentId: folder.id, ...item })).id);
    return { folderId: folder.id, ids };
  }, items);
}

test('shows every bookmark as a card with title, host and folder', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [
    { title: '힙합 플레이리스트', url: 'https://www.youtube.com/watch?v=abc' },
    { title: '', url: 'https://github.com/' },
    { title: '<img src=x onerror=alert(1)>', url: 'https://xss.example/' },
    { title: '북마클릿', url: 'javascript:alert(1)' },
  ]);

  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();

  const cards = page.locator('.card');
  await expect(cards).toHaveCount(4);
  await expect(page.locator('#count')).toHaveText('북마크 4개');

  const first = cards.nth(0);
  await expect(first.locator('.card-title')).toHaveText('힙합 플레이리스트');
  await expect(first.locator('.card-meta')).toContainText('youtube.com');
  await expect(first.locator('.card-meta')).toContainText('시험 폴더');
  await expect(first.locator('.card-initial')).toHaveText('힙');
  await expect(first.locator('.card-link')).toHaveAttribute('href', 'https://www.youtube.com/watch?v=abc');
  await expect(first.locator('.card-link')).toHaveAttribute('target', '_blank');

  await expect(cards.nth(1).locator('.card-title')).toHaveText('github.com');
  await expect(cards.nth(2).locator('.card-title')).toHaveText('<img src=x onerror=alert(1)>');
  await expect(cards.nth(2).locator('img')).toHaveCount(0);

  const bookmarklet = cards.nth(3);
  await expect(bookmarklet.locator('.card-link')).not.toHaveAttribute('href', /.*/);
  await expect(bookmarklet).toHaveClass(/card--disabled/);
});

test('opens browser-internal URLs that a plain link cannot open', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [
    { title: '설정', url: 'chrome://settings/' },
    { title: '데이터', url: 'data:text/html,hi' },
    { title: '파일', url: 'file:///tmp/' },
  ]);
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('.card')).toHaveCount(3);
  // file: URLs have no host, so the meta line is only the folder path, without a separator.
  await expect(page.locator('.card').nth(2).locator('.card-meta')).toHaveText(/^[^·]+ \/ 시험 폴더$/);

  for (const [index, url] of ['chrome://settings/', 'data:text/html,hi', 'file:///tmp/'].entries()) {
    const opened = context.waitForEvent('page');
    await page.locator('.card-link').nth(index).click();
    expect((await opened).url()).toBe(url);
  }
  expect(page.url()).toBe(`chrome-extension://${extensionId}/gallery/index.html`);
});

test('shows an empty message when there are no bookmarks', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('.cards-empty')).toHaveText('북마크가 없습니다.');
  await expect(page.locator('#count')).toHaveText('북마크 0개');
});

test('updates when bookmarks change while the gallery is open', async ({ context, extensionId, serviceWorker }) => {
  const { folderId, ids } = await seed(serviceWorker, [{ title: '처음', url: 'https://first.example/' }]);
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('.card')).toHaveCount(1);

  await serviceWorker.evaluate(
    ({ folderId, id }) =>
      Promise.all([
        chrome.bookmarks.create({ parentId: folderId, title: '추가', url: 'https://added.example/' }),
        chrome.bookmarks.update(id, { title: '바뀐 이름' }),
      ]),
    { folderId, id: ids[0]! },
  );
  await expect(page.locator('.card')).toHaveCount(2);
  await expect(page.locator('.card-title').first()).toHaveText('바뀐 이름');

  await serviceWorker.evaluate((id) => chrome.bookmarks.removeTree(id), folderId);
  await expect(page.locator('.cards-empty')).toBeVisible();
});

test('renders thousands of bookmarks', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '2', title: '많음' });
    await Promise.all(
      Array.from({ length: 3000 }, (_, i) =>
        chrome.bookmarks.create({ parentId: folder.id, title: `항목 ${i}`, url: `https://site${i}.example/` }),
      ),
    );
  });
  const page = await context.newPage();
  const started = Date.now();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('#count')).toHaveText('북마크 3,000개');
  expect(Date.now() - started).toBeLessThan(5000);
  await expect(page.locator('.card')).toHaveCount(3000);
});
