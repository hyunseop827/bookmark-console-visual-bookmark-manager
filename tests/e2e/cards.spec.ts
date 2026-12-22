import type { Worker } from '@playwright/test';
import { chooseShow, expect, test, THOUSANDS_MS } from './fixtures';

/**
 * Adds bookmarks to the bookmark bar (the gallery's outer view) and returns their ids and the
 * bar's title (Chrome names it in the browser's language).
 */
async function seed(worker: Worker, items: { title: string; url: string }[]) {
  return worker.evaluate(async (list) => {
    const [bar] = await chrome.bookmarks.get('1');
    const ids: string[] = [];
    for (const item of list) ids.push((await chrome.bookmarks.create({ parentId: '1', ...item })).id);
    return { folderId: '1', barTitle: bar!.title, ids };
  }, items);
}

test('shows every bookmark as a card with title, host and folder', async ({ context, extensionId, serviceWorker }) => {
  const { barTitle } = await seed(serviceWorker, [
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
  // The site; right in the bookmark bar, which is the outer view, no folder (054).
  await expect(first.locator('.card-meta')).toHaveText('youtube.com');
  expect(barTitle).not.toBe('');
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
  const { barTitle } = await seed(serviceWorker, [
    { title: '설정', url: 'chrome://settings/' },
    { title: '데이터', url: 'data:text/html,hi' },
    { title: '파일', url: 'file:///tmp/' },
  ]);
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('.card')).toHaveCount(3);
  // file: URLs have no host, so the meta line is only the folder path, without a separator: none
  // right in the bookmark bar (054).
  await expect(page.locator('.card').nth(2).locator('.card-meta')).toHaveText('');
  expect(barTitle).not.toBe('');

  for (const [index, url] of ['chrome://settings/', 'data:text/html,hi', 'file:///tmp/'].entries()) {
    const opened = context.waitForEvent('page');
    await page.locator('.card-link').nth(index).dblclick();
    expect((await opened).url()).toBe(url);
  }
  expect(page.url()).toBe(`chrome-extension://${extensionId}/gallery/index.html`);
});

test('with no bookmarks, says how to make one (080), in 전체 and 북마크; the first one made takes its place', async ({ context, extensionId, serviceWorker }) => {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  const empty = page.locator('.cards-empty');
  await expect(empty).toHaveText('아직 북마크가 없습니다. 웹 페이지에서 주소창의 별(☆)이나 ⌘D·Ctrl+D를 누르면 여기에 타일로 나타납니다.');
  await expect(page.locator('#count')).toHaveText('북마크 0개');
  await chooseShow(page, 'bookmarks');
  await expect(empty).toContainText('아직 북마크가 없습니다.');
  await seed(serviceWorker, [{ title: '처음', url: 'https://first.example/' }]);
  await expect(page.locator('.card')).toHaveCount(1);
  await expect(empty).toHaveCount(0);
});

test('with folders but no bookmark, 전체 says so over the folders too (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: '빈 폴더' }));
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  const note = page.locator('#no-results');
  await expect(page.locator('#cards .folder-card')).toHaveCount(1);
  await expect(note).toHaveText('아직 북마크가 없습니다. 웹 페이지에서 주소창의 별(☆)이나 ⌘D·Ctrl+D를 누르면 여기에 타일로 나타납니다.');
  // Searched, only bookmarks are listed: once, in their place. 폴더 lists folders alone.
  await page.locator('#search').fill('없는');
  await expect(page.locator('.cards-empty')).toContainText('아직 북마크가 없습니다.');
  await expect(note).toBeHidden();
  await page.locator('#search').fill('');
  await expect(note).toContainText('아직 북마크가 없습니다.');
  await chooseShow(page, 'folders');
  await expect(note).toBeHidden();
  await chooseShow(page, 'all');
  await expect(note).toBeVisible();
  await seed(serviceWorker, [{ title: '처음', url: 'https://first.example/' }]);
  await expect(page.locator('.card')).toHaveCount(1);
  await expect(note).toBeHidden();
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

  await serviceWorker.evaluate(async () => {
    for (const node of await chrome.bookmarks.getChildren('1')) await chrome.bookmarks.removeTree(node.id);
  });
  await expect(page.locator('.cards-empty')).toBeVisible();
});

test('renders thousands of bookmarks', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    const folder = { id: '1' };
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
  expect(Date.now() - started).toBeLessThan(THOUSANDS_MS);
  await expect(page.locator('.card')).toHaveCount(3000);
});
