import type { Page, Worker } from '@playwright/test';
import { expect, installModule, test } from './fixtures';

async function seed(worker: Worker, items: { title: string; url: string }[]) {
  return worker.evaluate(async (list) => {
    const folder = await chrome.bookmarks.create({ parentId: '2', title: '태그 시험' });
    const ids: string[] = [];
    for (const item of list) ids.push((await chrome.bookmarks.create({ parentId: folder.id, ...item })).id);
    return ids;
  }, items);
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

async function setTags(page: Page, index: number, text: string) {
  const card = page.locator('.card').nth(index);
  await card.hover();
  await card.locator('.card-tags-edit').click();
  const input = card.locator('.card-tags-form-input');
  await expect(input).toBeFocused();
  await input.fill(text);
  await input.press('Enter');
  await expect(page.locator('.card-tags-form-input')).toHaveCount(0);
}

function chipTexts(page: Page, index: number) {
  return page.locator('.card').nth(index).locator('.card-tag').allTextContents();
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
  await openGallery(page, extensionId);

  await setTags(page, 0, '#힙합, lofi , 힙합');
  expect(await chipTexts(page, 0)).toEqual(['#힙합', '#lofi']);
  await expect(page.locator('.tag-chip')).toHaveText(['#lofi 1', '#힙합 1']);

  // The field starts with the current tags.
  const card = page.locator('.card').first();
  await card.locator('.card-tags-edit').click();
  await expect(card.locator('.card-tags-form-input')).toHaveValue('힙합, lofi');
  await card.locator('.card-tags-form-input').press('Escape');
  await expect(card.locator('.card-tags-edit')).toBeFocused();

  // Saved to storage.sync (after the debounce) and shown again after a reload.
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

  await search.fill('힙합');
  expect(await visibleTitles()).toEqual(['A', 'C']);
  await expect(page.locator('#count')).toHaveText('북마크 3개 중 2개');

  await search.fill('#hiphop');
  expect(await visibleTitles()).toEqual(['B']);

  await search.fill('힙합 공부');
  expect(await visibleTitles()).toEqual(['A']);

  await search.fill('재즈');
  expect(await visibleTitles()).toEqual([]);
  await expect(page.locator('#no-results')).toHaveText('‘재즈’ 태그가 붙은 북마크가 없습니다.');

  await search.fill('');
  expect(await visibleTitles()).toEqual(['A', 'B', 'C']);
  await expect(page.locator('#count')).toHaveText('북마크 3개');
  await expect(page.locator('#no-results')).toBeHidden();

  // Tag bar: a chip filters to its tag, pressing it again clears the filter.
  const chip = page.locator('.tag-chip', { hasText: '#공부' });
  await chip.click();
  await expect(search).toHaveValue('공부');
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  expect(await visibleTitles()).toEqual(['A']);
  await chip.click();
  await expect(search).toHaveValue('');
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  expect(await visibleTitles()).toEqual(['A', 'B', 'C']);

  // A chip for a tag with spaces works the same way.
  await setTags(page, 1, 'lo fi');
  const spaced = page.locator('.tag-chip', { hasText: '#lo fi' });
  await spaced.click();
  await expect(search).toHaveValue('lo fi');
  await expect(spaced).toHaveAttribute('aria-pressed', 'true');
  expect(await visibleTitles()).toEqual(['B']);
  await spaced.click();
  await expect(search).toHaveValue('');
  await expect(spaced).toHaveAttribute('aria-pressed', 'false');
  await setTags(page, 1, 'HipHop');

  // The filter stays applied when tags change while searching.
  await search.fill('힙합');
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
  await expect(page.locator('#tag-bar')).toBeHidden();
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
  await installModule(serviceWorker, 'src/storage/metadata-store.ts', 'storeModule');
  await installModule(serviceWorker, 'src/storage/url-key.ts', 'urlKeyModule');
  const remoteSet = (url: string, tags: string[]) =>
    serviceWorker.evaluate(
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

  await remoteSet('https://a.example/', ['원격']);
  await expect.poll(() => chipTexts(page, 0)).toEqual(['#원격']);

  // While a tag field is open, the remote change waits.
  const card = page.locator('.card').nth(1);
  await card.locator('.card-tags-edit').click();
  await card.locator('.card-tags-form-input').fill('입력 중');
  await remoteSet('https://a.example/', ['원격', '둘째']);
  await page.waitForTimeout(500);
  await expect(card.locator('.card-tags-form-input')).toHaveValue('입력 중');
  await card.locator('.card-tags-form-input').press('Enter');
  await expect.poll(() => chipTexts(page, 0)).toEqual(['#원격', '#둘째']);
  expect(await chipTexts(page, 1)).toEqual(['#입력 중']);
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
    await chrome.storage.sync.set(filler);
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator('#storage-warning')).toContainText('태그 저장 공간을 9');

  await setTags(page, 0, Array.from({ length: 300 }, (_, i) => `아주 긴 태그 이름 ${i}`).join(', '));
  await expect(page.locator('#storage-warning')).toContainText('태그 저장 공간이 가득 차');
  // The tags stay on screen even though they could not be saved.
  expect((await chipTexts(page, 0)).length).toBe(300);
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
  expect(await chipTexts(page, 0)).toEqual(['#한글']);
});
