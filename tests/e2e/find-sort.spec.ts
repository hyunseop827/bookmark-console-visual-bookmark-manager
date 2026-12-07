// Finding and sorting out (047): search results by how well they match and Enter to open the best,
// moving a bookmark or folder to another folder from the dock, and tags in use offered while typing.
import type { Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

async function openGallery(page: Page, extensionId: string, width = 1440) {
  await page.setViewportSize({ width, height: 1000 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const tile = (page: Page, title: string) =>
  page.locator('#cards').locator('.card, .folder-card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });

function childTitles(worker: Worker, id: string) {
  return worker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), id);
}

/** Tags `title`'s card from its own bar (a narrow window, where the bar shows): types `text`, then closes. */
async function tagCard(page: Page, title: string, text: string) {
  const card = tile(page, title);
  await card.hover();
  await card.locator('.card-tags-edit').click();
  const input = card.locator('.card-tags-form-input');
  await input.fill(text);
  await input.press('Enter');
  await input.press('Enter');
  await expect(input).toHaveCount(0);
}

test('search results come by how well they match, the chosen sort among equals; Enter opens the first', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    for (const [title, url] of [
      ['Old page', 'https://jazz.example/'],
      ['My jazz', 'https://b.example/'],
      ['Tagged', 'https://c.example/'],
      ['Jazz bar', 'https://d.example/'],
      ['Other', 'https://e.example/'],
    ]) await chrome.bookmarks.create({ parentId: '1', title, url });
  });
  await context.route('https://d.example/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>D</title>' }));
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  await tagCard(page, 'Tagged', 'jazz');
  await page.locator('#search').fill('jazz');
  const shown = () => page.locator('#cards .card:not([hidden]) .card-title').allTextContents();
  // Title starting with it, title holding it, a tag being it, then the site only.
  await expect.poll(shown).toEqual(['Jazz bar', 'My jazz', 'Tagged', 'Old page']);
  // Another word: the order follows.
  await page.locator('#search').fill('page');
  await expect.poll(shown).toEqual(['Old page']);
  await page.locator('#search').fill('jazz');
  await expect.poll(shown).toEqual(['Jazz bar', 'My jazz', 'Tagged', 'Old page']);

  const opened = context.waitForEvent('page');
  await page.locator('#search').press('Enter');
  expect((await opened).url()).toBe('https://d.example/');
});

test('the dock moves a bookmark to a folder chosen by typing, the last ones first; the toast puts it back', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    await chrome.bookmarks.create({ parentId: '1', title: '공부' });
    for (const title of ['A', 'B']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const before = await childTitles(serviceWorker, '1');
  await tile(page, 'A').locator('.card-link').click();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  const dialog = page.locator('#move-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#move-title')).toHaveText('‘A’ 옮길 폴더');
  await expect(page.locator('#move-filter')).toBeFocused();
  // Every folder but the one it is in (the bookmark bar, 맨 위), with the folders above it from below
  // the bookmark bar (054).
  const names = () => page.locator('#move-list .move-option-name').allTextContents();
  expect(await names()).toEqual(expect.arrayContaining(['음악', '재즈', '공부']));
  expect(await names()).not.toContain('북마크바');
  expect(await names()).not.toContain('맨 위');
  await expect(page.locator('#move-list .move-option', { hasText: '재즈' }).locator('.move-option-path')).toHaveText('음악');
  await page.locator('#move-filter').fill('재');
  expect(await names()).toEqual(['재즈']);
  await page.locator('#move-filter').press('Enter');
  await expect(dialog).toBeHidden();
  await expect.poll(async () => (await serviceWorker.evaluate(() => chrome.bookmarks.search({ title: 'A' })))[0]?.parentId).not.toBe('1');
  await expect(page.locator('#status')).toContainText('‘재즈’ 폴더로 옮겼습니다.');
  await page.locator('#status').getByRole('button', { name: '되돌리기' }).click();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(before);

  // Next time 재즈 comes first; ↓ marks the next, a press takes one; Escape cancels.
  await tile(page, 'B').locator('.card-link').click();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  expect((await names())[0]).toBe('재즈');
  await page.locator('#move-filter').press('ArrowDown');
  await expect(page.locator('#move-list .move-option').nth(1)).toHaveAttribute('aria-selected', 'true');
  // Escape cancels at once, with words typed too.
  await page.locator('#move-filter').fill('공');
  await page.locator('#move-filter').press('Escape');
  await expect(dialog).toBeHidden();
  expect(await childTitles(serviceWorker, '1')).toEqual(before);
  await tile(page, 'B').locator('.card-link').focus();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  await page.locator('#move-list .move-option', { hasText: '공부' }).click();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(before.filter((title) => title !== 'B'));

  // Back to the bookmark bar: 맨 위, and the toast says so (054).
  await page.locator('#search').fill('b.example');
  await tile(page, 'B').locator('.card-link').click();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  await page.locator('#move-list .move-option', { hasText: '맨 위' }).click();
  await expect.poll(() => childTitles(serviceWorker, '1')).toContain('B');
  await expect(page.locator('#status')).toContainText('‘B’을(를) 맨 위로 옮겼습니다.');
});

test('a folder is not offered itself or the folders inside it', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    await chrome.bookmarks.create({ parentId: '1', title: '공부' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, '음악').locator('.folder-open').click();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  const names = await page.locator('#move-list .move-option-name').allTextContents();
  expect(names).toContain('공부');
  expect(names).not.toContain('음악');
  expect(names).not.toContain('재즈');
  await page.keyboard.press('Escape');
});

test('the tag field offers tags in use, most used first, narrowed by what is typed; Tab, ↓ Enter or a press adds one', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    for (const title of ['A', 'B', 'C', 'D', 'E']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  await tagCard(page, 'A', '힙합 재즈');
  await tagCard(page, 'B', '힙합');
  const card = tile(page, 'C');
  await card.hover();
  await card.locator('.card-tags-edit').click();
  const input = card.locator('.card-tags-form-input');
  const offered = () => card.locator('.card-tags-suggestion').allTextContents();
  await expect.poll(offered).toEqual(['#힙합', '#재즈']);
  // A warning bubble still sits above the box, over the suggestions under it.
  await input.fill(`${'x'.repeat(26)} `);
  const bubble = card.locator('.card-tags-bubble');
  await expect(bubble).toBeVisible();
  const bubbleBox = (await bubble.boundingBox())!;
  const fieldBox = (await card.locator('.card-tags-form-field').boundingBox())!;
  expect(bubbleBox.y + bubbleBox.height).toBeLessThanOrEqual(fieldBox.y);
  await input.fill('재');
  await expect.poll(offered).toEqual(['#재즈']);
  await input.press('Tab');
  await expect(card.locator('.card-tags-form-chip > span')).toHaveText(['#재즈']);
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect.poll(offered).toEqual(['#힙합']);
  await input.press('ArrowDown');
  await expect(card.locator('.card-tags-suggestion').first()).toHaveAttribute('aria-selected', 'true');
  await input.press('Enter');
  await expect(card.locator('.card-tags-form-chip > span')).toHaveText(['#재즈', '#힙합']);
  await expect(card.locator('.card-tags-suggestions')).toBeHidden();
  await input.press('Enter');
  await expect(card.locator('.card-tag')).toHaveText(['#재즈', '#힙합']);

  // After a tag typed and added with Enter, the empty field offers again; case does not matter, nor "#".
  const third = tile(page, 'D');
  await third.hover();
  await third.locator('.card-tags-edit').click();
  const field = third.locator('.card-tags-form-input');
  await field.fill('새것');
  await field.press('Enter');
  await expect(field).toHaveValue('');
  await expect.poll(() => third.locator('.card-tags-suggestion').allTextContents()).toEqual(['#힙합', '#재즈']);
  await field.fill('#재');
  await expect.poll(() => third.locator('.card-tags-suggestion').allTextContents()).toEqual(['#재즈']);
  await field.fill('');
  await field.press('Escape');

  // A press on one adds it, and the editor stays open.
  const other = tile(page, 'D');
  await other.hover();
  await other.locator('.card-tags-edit').click();
  await other.locator('.card-tags-suggestion', { hasText: '#재즈' }).click();
  await expect(other.locator('.card-tags-form-chip > span')).toHaveText(['#새것', '#재즈']);
  await expect(other.locator('.card-tags-form-input')).toBeFocused();
  await other.locator('.card-tags-form-input').press('Escape');

  // Tags differing only in case are one tag: offered once, counted together, and not to a card that
  // has it. lofi + Lofi + LOFI is 3 uses, as many as 재즈 and 힙합 (then by name: Latin first), while
  // each spelling alone is 1.
  await tagCard(page, 'A', 'lofi');
  await tagCard(page, 'B', 'Lofi');
  await tagCard(page, 'D', 'LOFI');
  const counted = tile(page, 'E');
  await counted.hover();
  await counted.locator('.card-tags-edit').click();
  await expect
    .poll(async () => (await counted.locator('.card-tags-suggestion').allTextContents()).map((text) => text.toLowerCase()))
    .toEqual(['#lofi', '#재즈', '#힙합', '#새것']);
  await counted.locator('.card-tags-form-input').press('Escape');
  for (const [title, expected] of [
    ['E', 1],
    ['A', 0],
  ] as const) {
    const target = tile(page, title);
    await target.hover();
    await target.locator('.card-tags-edit').click();
    await expect
      .poll(async () => (await target.locator('.card-tags-suggestion').allTextContents()).filter((text) => text.toLowerCase() === '#lofi').length)
      .toBe(expected);
    await target.locator('.card-tags-form-input').press('Escape');
  }
});
