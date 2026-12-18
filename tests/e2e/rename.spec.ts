import type { Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

async function seed(worker: Worker, items: { title: string; url: string }[]) {
  return worker.evaluate(async (list) => {
    // The bookmark bar is the gallery's outer view.
    const folder = { id: '1' };
    const ids: string[] = [];
    for (const item of list) ids.push((await chrome.bookmarks.create({ parentId: folder.id, ...item })).id);
    return { folderId: folder.id, ids };
  }, items);
}

function bookmarkTitle(worker: Worker, id: string) {
  return worker.evaluate(async (bookmarkId) => (await chrome.bookmarks.get(bookmarkId))[0]?.title, id);
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/**
 * Makes the names saved in Chrome from `page` slow: Chrome answers once the function returned is
 * called, so a save stays under way for as long as the test needs (079: not a set time, which a slow
 * machine could outlast).
 */
async function holdSaves(page: Page): Promise<() => Promise<void>> {
  await page.evaluate(() => {
    const update = chrome.bookmarks.update.bind(chrome.bookmarks);
    const answered = new Promise<void>((resolve) => Object.assign(window, { answerSaves: resolve }));
    chrome.bookmarks.update = (async (id: string, changes: chrome.bookmarks.UpdateChanges) => {
      await answered;
      return update(id, changes);
    }) as typeof chrome.bookmarks.update;
  });
  return () => page.evaluate(() => (window as unknown as { answerSaves: () => void }).answerSaves());
}

test('renames a bookmark in Chrome with Enter and shows the new name', async ({ context, extensionId, serviceWorker }) => {
  const { ids } = await seed(serviceWorker, [{ title: '옛 이름', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  const card = page.locator('.card').first();
  await card.hover();
  await card.locator('.card-edit').click();
  const input = card.locator('.card-rename-input');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('옛 이름');
  expect(await input.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd])).toEqual([0, 4]);

  await input.fill('  새 이름  ');
  await input.press('Enter');
  await expect(card.locator('.card-title')).toHaveText('새 이름');
  await expect(page.locator('.card-rename-input')).toHaveCount(0);
  expect(await bookmarkTitle(serviceWorker, ids[0]!)).toBe('새 이름');
  expect(context.pages()).toHaveLength(2); // the fixture's blank page and the gallery: no link was opened
});

test('Escape cancels and leaving the field saves', async ({ context, extensionId, serviceWorker }) => {
  const { ids } = await seed(serviceWorker, [
    { title: '그대로', url: 'https://a.example/' },
    { title: '바꿀 것', url: 'https://b.example/' },
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  const first = page.locator('.card').nth(0);
  await first.locator('.card-edit').focus();
  await page.keyboard.press('Enter');
  await first.locator('.card-rename-input').fill('취소될 이름');
  await page.keyboard.press('Escape');
  await expect(first.locator('.card-rename-input')).toHaveCount(0);
  await expect(first.locator('.card-edit')).toBeFocused();
  await expect(first.locator('.card-title')).toHaveText('그대로');
  expect(await bookmarkTitle(serviceWorker, ids[0]!)).toBe('그대로');

  const second = page.locator('.card').nth(1);
  await second.locator('.card-edit').click();
  await second.locator('.card-rename-input').fill('밖을 눌러 저장');
  await page.locator('#section-title').click();
  await expect(second.locator('.card-title')).toHaveText('밖을 눌러 저장');
  expect(await bookmarkTitle(serviceWorker, ids[1]!)).toBe('밖을 눌러 저장');
});

test('an empty name falls back to the host, and an unchanged name writes nothing', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { ids } = await seed(serviceWorker, [{ title: '이름', url: 'https://www.host.example/' }]);
  await serviceWorker.evaluate(() => {
    (globalThis as unknown as { changes: number }).changes = 0;
    chrome.bookmarks.onChanged.addListener(() => (globalThis as unknown as { changes: number }).changes++);
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const card = page.locator('.card').first();

  await card.locator('.card-edit').click();
  await card.locator('.card-rename-input').fill(' 이름 ');
  await card.locator('.card-rename-input').press('Enter');
  await expect(card.locator('.card-rename-input')).toHaveCount(0);
  expect(await serviceWorker.evaluate(() => (globalThis as unknown as { changes: number }).changes)).toBe(0);

  await card.locator('.card-edit').click();
  await card.locator('.card-rename-input').fill('   ');
  await card.locator('.card-rename-input').press('Enter');
  await expect(card.locator('.card-title')).toHaveText('host.example');
  expect(await bookmarkTitle(serviceWorker, ids[0]!)).toBe('');
});

test('other bookmark changes wait until renaming ends', async ({ context, extensionId, serviceWorker }) => {
  const { folderId } = await seed(serviceWorker, [{ title: '편집 중', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const card = page.locator('.card').first();
  await card.locator('.card-edit').click();
  await card.locator('.card-rename-input').fill('입력하던 글');

  await serviceWorker.evaluate(
    (parentId) => chrome.bookmarks.create({ parentId, title: '다른 PC에서 추가', url: 'https://b.example/' }),
    folderId,
  );
  await page.waitForTimeout(500);
  await expect(page.locator('.card-rename-input')).toHaveValue('입력하던 글');
  await expect(page.locator('.card')).toHaveCount(1);

  await page.locator('.card-rename-input').press('Enter');
  await expect(page.locator('.card')).toHaveCount(2);
  await expect(page.locator('.card-title').first()).toHaveText('입력하던 글');
});

test('shows an error when the bookmark disappeared while renaming', async ({ context, extensionId, serviceWorker }) => {
  const { ids } = await seed(serviceWorker, [{ title: '사라질 것', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const card = page.locator('.card').first();
  await card.locator('.card-edit').click();
  await serviceWorker.evaluate((id) => chrome.bookmarks.remove(id), ids[0]!);
  await card.locator('.card-rename-input').fill('새 이름');
  await card.locator('.card-rename-input').press('Enter');
  await expect(page.locator('#status')).toContainText('이름을 바꾸지 못했습니다');
  await expect(page.locator('.cards-empty')).toBeVisible();
});

test('clicking inside the field does not open the link', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker, [{ title: '링크', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const card = page.locator('.card').first();
  await card.locator('.card-edit').click();
  await card.locator('.card-rename-input').click();
  await card.locator('.card-rename-input').click({ button: 'middle' });
  await page.waitForTimeout(300);
  expect(context.pages()).toHaveLength(2);
  await expect(card.locator('.card-rename-input')).toBeFocused();
});

test('pressing another card’s button saves the open field and opens the new one', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { ids } = await seed(serviceWorker, [
    { title: '첫째', url: 'https://a.example/' },
    { title: '둘째', url: 'https://b.example/' },
    { title: '셋째', url: 'https://c.example/' },
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const cards = page.locator('.card');

  // Unchanged field: the next card opens.
  await cards.nth(0).locator('.card-edit').click();
  await cards.nth(1).hover();
  await cards.nth(1).locator('.card-edit').click();
  await expect(page.locator('.card-rename-input')).toHaveCount(1);
  await expect(cards.nth(1).locator('.card-rename-input')).toBeFocused();

  // Changed field: it is saved, and the next card opens as well.
  await cards.nth(1).locator('.card-rename-input').fill('둘째 새 이름');
  await cards.nth(2).hover();
  await cards.nth(2).locator('.card-edit').click();
  await expect(cards.nth(2).locator('.card-rename-input')).toBeFocused();
  await expect(page.locator('.card-rename-input')).toHaveCount(1);
  await expect(cards.nth(1).locator('.card-title')).toHaveText('둘째 새 이름');
  expect(await bookmarkTitle(serviceWorker, ids[1]!)).toBe('둘째 새 이름');

  await cards.nth(2).locator('.card-rename-input').fill('셋째 새 이름');
  await cards.nth(2).locator('.card-rename-input').press('Enter');
  await expect(cards.nth(2).locator('.card-title')).toHaveText('셋째 새 이름');
  await expect(cards.nth(0).locator('.card-title')).toHaveText('첫째');
});

test('Enter and Escape during input-method composition do not end renaming', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { ids } = await seed(serviceWorker, [{ title: '이름', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const card = page.locator('.card').first();
  await card.locator('.card-edit').click();
  const input = card.locator('.card-rename-input');
  await input.fill('한글');

  // While composing, the form submission (Enter) and Escape are ignored.
  await input.evaluate((el: HTMLInputElement) => {
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    el.form!.requestSubmit();
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  });
  await expect(input).toBeVisible();
  expect(await bookmarkTitle(serviceWorker, ids[0]!)).toBe('이름');

  // Once the composition ends, Enter saves the whole text.
  await input.evaluate((el: HTMLInputElement) => {
    el.value = '한글 이름';
    el.dispatchEvent(new CompositionEvent('compositionend'));
  });
  await input.press('Enter');
  await expect(card.locator('.card-title')).toHaveText('한글 이름');
  expect(await bookmarkTitle(serviceWorker, ids[0]!)).toBe('한글 이름');
});

/** Presses the element with real mouse input, even when it is disabled. */
async function mousePress(page: Page, locator: import('@playwright/test').Locator) {
  const box = (await locator.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

test('presses anywhere on the card being renamed, other than its field, change nothing', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { ids } = await seed(serviceWorker, [{ title: '원래', url: 'https://a.example/' }]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const card = page.locator('.card').first();
  const button = card.locator('.card-edit');

  // A double click on the button opens the field and the second click leaves it open.
  await button.dblclick();
  const input = card.locator('.card-rename-input');
  await expect(input).toBeFocused();
  await expect(button).toBeDisabled();

  // Keyboard and scripts cannot press the disabled button.
  await button.evaluate((el: HTMLButtonElement) => el.click());

  // Single, double, key-held and dragged presses on the button and the thumbnail, with the value
  // changed or not: the field stays open and focused, nothing is saved, no link opens.
  const box = (await button.boundingBox())!;
  const thumb = (await card.locator('.card-thumb').boundingBox())!;
  const spots = [
    [box.x + box.width / 2, box.y + box.height / 2],
    [thumb.x + 20, thumb.y + thumb.height / 2],
  ] as const;
  for (const value of ['원래', '바뀐 값']) {
    await input.fill(value);
    for (const [x, y] of spots) {
      await page.mouse.click(x, y);
      await page.mouse.dblclick(x, y);
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.keyboard.down('Shift');
      await page.mouse.up();
      await page.keyboard.up('Shift');
      await page.mouse.down();
      await page.mouse.move(5, 5);
      await page.mouse.up();
      await expect(input).toBeFocused();
      await expect(input).toHaveValue(value);
    }
  }
  expect(context.pages()).toHaveLength(2);
  expect(await bookmarkTitle(serviceWorker, ids[0]!)).toBe('원래');

  // A press outside the card saves and closes; then the button works again.
  await page.locator('#section-title').click();
  await expect(card.locator('.card-title')).toHaveText('바뀐 값');
  await expect(card.locator('.card-edit')).toBeEnabled();
  await card.locator('.card-edit').focus();
  await page.keyboard.press('Enter');
  await expect(card.locator('.card-rename-input')).toBeFocused();
  await card.locator('.card-rename-input').press('Escape');
  await card.locator('.card-edit').evaluate((el: HTMLButtonElement) => el.click());
  await expect(card.locator('.card-rename-input')).toBeFocused();
});

test('when several other cards are pressed during a slow save, the last one opens', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { ids } = await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
    { title: 'C', url: 'https://c.example/' },
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const finishSave = await holdSaves(page);
  const cards = page.locator('.card');
  await cards.nth(0).locator('.card-edit').click();
  await cards.nth(0).locator('.card-rename-input').fill('A 새 이름');
  await cards.nth(1).hover();
  await cards.nth(1).locator('.card-edit').click();
  await cards.nth(2).hover();
  await cards.nth(2).locator('.card-edit').click();
  await finishSave();

  await expect(cards.nth(2).locator('.card-rename-input')).toBeFocused();
  await expect(page.locator('.card-rename-input')).toHaveCount(1);
  await expect(cards.nth(0).locator('.card-title')).toHaveText('A 새 이름');
  expect(await bookmarkTitle(serviceWorker, ids[0]!)).toBe('A 새 이름');
});

test('during a slow save the saving card’s button stays disabled and the last other card pressed opens', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { ids } = await seed(serviceWorker, [
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
  ]);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const finishSave = await holdSaves(page);
  const cards = page.locator('.card');
  await cards.nth(0).locator('.card-edit').click();
  await cards.nth(0).locator('.card-rename-input').fill('A2');
  await cards.nth(1).hover();
  await cards.nth(1).locator('.card-edit').click();

  // A is saving: its button is still disabled, by mouse, keyboard or script.
  await expect(cards.nth(0).locator('.card-edit')).toBeDisabled();
  await mousePress(page, cards.nth(0).locator('.card-edit'));
  await cards.nth(0).locator('.card-edit').evaluate((el: HTMLButtonElement) => el.click());
  await finishSave();

  await expect(cards.nth(1).locator('.card-rename-input')).toBeFocused();
  await expect(page.locator('.card-rename-input')).toHaveCount(1);
  await expect(cards.nth(0).locator('.card-title')).toHaveText('A2');
  expect(await bookmarkTitle(serviceWorker, ids[0]!)).toBe('A2');
});
