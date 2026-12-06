import type { Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

async function seed(worker: Worker) {
  await worker.evaluate(async () => {
    for (const title of ['A', 'B']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const row = (page: Page, action: string) => page.locator(`#shortcuts-list tr[data-action="${action}"]`);

test('the first keys run their actions on the page', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  await page.keyboard.press('/');
  await expect(page.locator('#search')).toBeFocused();
  // Typed in the search field, keys are text, not shortcuts.
  await page.keyboard.type('t?');
  await expect(page.locator('#search')).toHaveValue('t?');
  await expect(page.locator('#palette')).toBeHidden();
  await page.locator('#search').fill('');
  await page.locator('#cards .card-link').first().focus();

  await page.keyboard.press('t');
  await expect(page.locator('#palette')).toBeVisible();
  await page.keyboard.press('Escape');

  await expect(page.locator('#view')).toHaveValue('medium');
  await page.keyboard.press('v');
  await expect(page.locator('#view')).toHaveValue('large');
  await expect(page.locator('body')).toHaveAttribute('data-view', 'large');
  await page.keyboard.press('v');
  await page.keyboard.press('v');
  await expect(page.locator('#view')).toHaveValue('small');

  await page.keyboard.press('n');
  await expect(page.locator('#folder-name-dialog')).toBeVisible();
  // While a window is open, keys are not shortcuts.
  await page.keyboard.press('Escape');
  await expect(page.locator('#folder-name-dialog')).toBeHidden();

  await page.keyboard.press('?');
  await expect(page.locator('#shortcuts-dialog')).toBeVisible();
  await page.keyboard.press('v');
  await expect(page.locator('#view')).toHaveValue('small');
});

test('the window lists the keys, changes one by pressing it, refuses taken and reserved keys, and remembers', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#shortcuts-button').click();
  const dialog = page.locator('#shortcuts-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#shortcuts-list th')).toHaveText([
    '검색창으로',
    '테마 팔레트 열기',
    '보기 바꾸기 (작은·보통·큰 타일·목록 차례로)',
    '새 폴더 (열린 폴더 패널, 없으면 북마크바)',
    '단축키 보기·바꾸기',
  ]);
  await expect(page.locator('#shortcuts-list .shortcut-key')).toHaveText(['/', 'T', 'V', 'N', '?']);
  await expect(page.locator('#shortcuts-fixed dt')).toHaveCount(7);

  // Change: press 바꾸기, then the new key.
  await row(page, 'search').locator('.shortcut-change').click();
  await expect(row(page, 'search').locator('.shortcut-key')).toHaveText('키를 누르세요…');
  await page.keyboard.press('Control+k');
  await expect(row(page, 'search').locator('.shortcut-key')).toHaveText('Ctrl+K');
  await expect(page.locator('#shortcuts-status')).toHaveText('‘검색창으로’ 키를 Ctrl+K(으)로 바꿨습니다.');
  await expect(row(page, 'search').locator('.shortcut-change')).toBeFocused();

  // A key another action has, and a reserved key, are refused.
  await row(page, 'search').locator('.shortcut-change').click();
  await page.keyboard.press('t');
  await expect(page.locator('#shortcuts-status')).toHaveText('T 키는 이미 ‘테마 팔레트 열기’에 씁니다.');
  await expect(row(page, 'search').locator('.shortcut-key')).toHaveText('Ctrl+K');
  await row(page, 'search').locator('.shortcut-change').click();
  await page.keyboard.press('Enter');
  await expect(page.locator('#shortcuts-status')).toHaveText('Enter 키는 쓸 수 없습니다(화면 이동·열기·닫기에 씀).');
  // With a modifier too: Ctrl+Enter opens a link in a new tab.
  await row(page, 'search').locator('.shortcut-change').click();
  await page.keyboard.press('Control+Enter');
  await expect(page.locator('#shortcuts-status')).toHaveText('Ctrl+Enter 키는 쓸 수 없습니다(화면 이동·열기·닫기에 씀).');

  // Esc while waiting cancels, and leaves the window open.
  await row(page, 'search').locator('.shortcut-change').click();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#shortcuts-status')).toHaveText('바꾸지 않았습니다.');
  await expect(row(page, 'search').locator('.shortcut-key')).toHaveText('Ctrl+K');

  // Take a key away.
  await row(page, 'view').locator('.shortcut-clear').click();
  await expect(row(page, 'view').locator('.shortcut-key')).toHaveText('없음');
  await expect(row(page, 'view').locator('.shortcut-clear')).toBeDisabled();

  // Esc closes the window; the new keys work, the old ones no longer.
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.locator('#cards .card-link').first().focus();
  await page.keyboard.press('/');
  await expect(page.locator('#search')).not.toBeFocused();
  await page.keyboard.press('v');
  await expect(page.locator('#view')).toHaveValue('medium');
  await page.keyboard.press('Control+k');
  await expect(page.locator('#search')).toBeFocused();

  // Remembered on this PC.
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await page.locator('#shortcuts-button').click();
  await expect(page.locator('#shortcuts-list .shortcut-key')).toHaveText(['Ctrl+K', 'T', '없음', 'N', '?']);

  // Back to the first keys.
  await page.locator('#shortcuts-reset').click();
  await expect(page.locator('#shortcuts-list .shortcut-key')).toHaveText(['/', 'T', 'V', 'N', '?']);
  await expect(page.locator('#shortcuts-status')).toHaveText('처음 키로 되돌렸습니다.');
});

test('the window opens Chrome’s own shortcut settings', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#shortcuts-button').click();
  const opened = context.waitForEvent('page');
  await page.locator('#shortcuts-chrome').click();
  expect((await opened).url()).toContain('chrome://extensions/shortcuts');
});

test('shortcuts wait while a card field is edited', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const card = page.locator('#cards .card').first();
  // The window is wide enough for the dock: choose the card, then 이름 바꾸기 there.
  await card.locator('.card-link').click();
  await page.locator('.dock-action', { hasText: '이름 바꾸기' }).click();
  await expect(card.locator('.card-rename-input')).toBeFocused();
  await page.keyboard.press('v');
  await expect(card.locator('.card-rename-input')).toHaveValue(/v$/);
  await expect(page.locator('#view')).toHaveValue('medium');
});

test('with Korean input, a letter key still runs its shortcut', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#cards .card-link').first().focus();
  // The T key typing ㅅ, as with the Korean input on.
  await page.evaluate(() =>
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ㅅ', code: 'KeyT', bubbles: true, cancelable: true })),
  );
  await expect(page.locator('#palette')).toBeVisible();
});
