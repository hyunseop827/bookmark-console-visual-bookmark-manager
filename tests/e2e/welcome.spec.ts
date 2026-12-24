// The welcome after the first install (068): thanks and what to know (source available, made with Claude,
// no server), then the first settings (language, theme, shortcut, toolbar, previews); shown once. After an
// update, a toast instead (080).
import type { BrowserContext, Page, Worker } from '@playwright/test';
import { expect, fakePermissions, installModule, keepTabs, test } from './fixtures';

/** Opens the welcome as a first install does (the service worker's openWelcome): its new tab. */
async function openWelcome(context: BrowserContext, worker: Worker): Promise<Page> {
  await installModule(worker, 'src/background/welcome.ts', 'welcomeModule');
  const opened = context.waitForEvent('page');
  await worker.evaluate(() => (globalThis as unknown as { welcomeModule: typeof import('../../src/background/welcome') }).welcomeModule.openWelcome());
  const page = await opened;
  await page.setViewportSize({ width: 1280, height: 860 });
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  return page;
}

/**
 * How far a step's dots are from the middle of its row of buttons, and its main button (다음,
 * 시작하기) from the row's right end (072: both 0 on both steps, the first having no button at the left).
 */
async function actionsOffsets(page: Page, step: 1 | 2): Promise<{ dots: number; main: number }> {
  return page.locator(`#welcome [data-step="${step}"] .welcome-actions`).evaluate((row) => {
    const box = row.getBoundingClientRect();
    const dots = row.querySelector('.welcome-dots')!.getBoundingClientRect();
    const main = row.querySelector('.welcome-primary')!.getBoundingClientRect();
    return { dots: Math.abs(dots.left + dots.width / 2 - (box.left + box.width / 2)), main: Math.abs(box.right - main.right) };
  });
}

/** Expects `step` to have its dots in the middle and its main button at the right end. */
async function expectActionsInPlace(page: Page, step: 1 | 2) {
  const { dots, main } = await actionsOffsets(page, step);
  expect(dots).toBeLessThan(1);
  expect(main).toBeLessThan(1);
}

test.describe('first install', () => {
  test.use({ keepWelcome: true });

  test('the install itself opens the gallery on its welcome, in a tab of its own', async ({ context, extensionId }) => {
    const opened = context.pages().filter((page) => page.url().startsWith(`chrome-extension://${extensionId}/gallery/index.html`));
    expect(opened).toHaveLength(1);
    await expect(opened[0]!.locator('#welcome')).toBeVisible();
  });
});

test('the welcome: thanks and what to know, then the first settings, shown once', async ({ context, serviceWorker }) => {
  await fakePermissions(context);
  const page = await openWelcome(context, serviceWorker);
  const welcome = page.locator('#welcome');
  await expect(welcome).toBeVisible();
  // The address no longer asks for it: opened again, the page shows the gallery.
  expect(page.url()).not.toContain('#welcome');
  // The app's icon over the thanks (071): its drawing, filling a 72px box.
  const icon = welcome.locator('.welcome-hero > .welcome-icon');
  await expect(icon).toHaveAttribute('src', '../icons/icon.svg');
  await expect.poll(() => icon.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(120);
  const iconBox = (await icon.boundingBox())!;
  expect([iconBox.width, iconBox.height]).toEqual([72, 72]);
  await expect(welcome.locator('.welcome-kicker')).toHaveText('설치해 주셔서 감사합니다');
  await expect(welcome.locator('#welcome-title')).toHaveText('북마크 콘솔에 오신 것을 환영합니다');
  await expect(welcome.locator('.welcome-note-name')).toHaveText(['소스 공개', 'Claude와 함께 만들었습니다', '개발자는 아무 데이터도 받지 않습니다']);
  await expect(welcome.locator('.welcome-source')).toHaveAttribute('href', 'https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager');
  await expect(welcome.locator('.welcome-source')).toHaveAttribute('target', '_blank');
  await expect(welcome.locator('.welcome-next')).toBeFocused();
  // No 건너뛰기 (072): the first step only goes on, its dots in the middle as on the second.
  await expect(welcome.locator('[data-step="1"] .welcome-actions button')).toHaveText(['다음']);
  await expect(welcome.locator('.welcome-skip')).toHaveCount(0);
  await expectActionsInPlace(page, 1);
  // Page shortcuts wait while it is open.
  await page.keyboard.press('/');
  await expect(page.locator('#search')).not.toBeFocused();

  await welcome.locator('.welcome-next').click();
  await expect(welcome.locator('#welcome-settings-title')).toHaveText('처음 설정');
  await expect(welcome.locator('.welcome-language')).toBeFocused();
  await expect(welcome.locator('.welcome-row-name')).toHaveText(['언어', '테마', '단축키', '툴바 단추', '미리보기']);
  await expect(welcome.locator('[data-step="2"] .welcome-actions button')).toHaveText(['이전', '시작하기']);
  await expectActionsInPlace(page, 2);
  // The theme at once (by the arrow keys too).
  await expect(welcome.locator('.welcome-theme[aria-checked="true"]')).toHaveAttribute('data-choice', 'dark');
  await welcome.locator('.welcome-theme[data-choice="light"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // The shortcut as Chrome has it, and its window over the welcome.
  await expect(welcome.locator('.welcome-key')).toHaveText(/갤러리를 엽니다|단축키가 아직 없습니다/);
  await welcome.locator('.welcome-set-key').click();
  await expect(page.locator('#shortcuts-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#shortcuts-dialog')).toBeHidden();
  await expect(welcome).toBeVisible();
  // The button on Chrome's toolbar (080): how to pin it, as nothing but the user can; pinned meanwhile (told
  // here, as no test can press Chrome's own menu), it says so once back.
  const toolbar = welcome.locator('.welcome-toolbar');
  await expect(toolbar).toContainText('퍼즐 조각(확장 프로그램)을 누르고 ‘북마크 콘솔’(영어 화면은 Bookmark Console) 옆의 핀을 누르면');
  await page.evaluate(() => {
    chrome.action.getUserSettings = (async () => ({ isOnToolbar: true })) as typeof chrome.action.getUserSettings;
    window.dispatchEvent(new Event('focus'));
  });
  await expect(toolbar).toHaveText('크롬 툴바에 고정돼 있습니다. 누르면 갤러리가 열립니다.');
  // Previews, asked for in the press: refused, the welcome says so (the status line is under it).
  await page.evaluate(() => ((window as unknown as { permissionState: { answer: boolean } }).permissionState.answer = false));
  await welcome.locator('.welcome-previews').click();
  await expect(welcome.locator('.welcome-row-about[role="status"]')).toHaveText('미리보기 권한을 받지 못했습니다.');
  await page.evaluate(() => ((window as unknown as { permissionState: { answer: boolean } }).permissionState.answer = true));
  await welcome.locator('.welcome-previews').click();
  await expect(welcome.locator('.welcome-previews')).toHaveText('켜져 있음');
  await expect(welcome.locator('.welcome-previews')).toBeDisabled();
  await expect(page.locator('.tool-previews')).toHaveAttribute('aria-pressed', 'true');
  // 이전 and 다음, then 시작하기.
  await welcome.locator('.welcome-back').click();
  await expect(welcome.locator('#welcome-title')).toBeVisible();
  await welcome.locator('.welcome-next').click();
  await welcome.locator('.welcome-start').click();
  await expect(welcome).toBeHidden();
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(welcome).toBeHidden();
  // The shortcut is not offered again on the status line: the welcome showed it.
  expect(await page.evaluate(() => localStorage.getItem('gallery.shortcutHint'))).toBe('shown');
});

test('the welcome in another language opens again on its settings; Escape closes it', async ({ context, serviceWorker }) => {
  const page = await openWelcome(context, serviceWorker);
  const welcome = page.locator('#welcome');
  await welcome.locator('.welcome-next').click();
  await welcome.locator('.welcome-language').selectOption('en');
  await expect(page.locator('#welcome-settings-title')).toHaveText('First settings');
  await expect(page.locator('#welcome .welcome-row-name')).toHaveText(['Language', 'Theme', 'Shortcut', 'Toolbar', 'Previews']);
  await expect(page.locator('#welcome .welcome-language')).toHaveValue('en');
  await page.locator('#welcome .welcome-back').click();
  await expect(page.locator('#welcome .welcome-note-name')).toHaveText(['Source available', 'Made with Claude', 'The developer receives none of your data']);
  await expect(page.locator('#welcome [data-step="1"] .welcome-actions button')).toHaveText(['Next']);
  await page.keyboard.press('Escape');
  await expect(page.locator('#welcome')).toBeHidden();

  // Closed by Escape before its settings: the shortcut is still offered later (049).
  await page.evaluate(() => localStorage.removeItem('gallery.shortcutHint'));
  const again = await openWelcome(context, serviceWorker);
  await expect(again.locator('#welcome .welcome-next')).toBeFocused();
  await again.keyboard.press('Escape');
  await expect(again.locator('#welcome')).toBeHidden();
  expect(await again.evaluate(() => localStorage.getItem('gallery.shortcutHint'))).toBeNull();
  // A narrow window: nothing scrolls sideways, and the dots and the main button keep their places (072).
  const narrow = await openWelcome(context, serviceWorker);
  await narrow.setViewportSize({ width: 380, height: 700 });
  await expectActionsInPlace(narrow, 1);
  await narrow.locator('#welcome .welcome-next').click();
  await expect(narrow.locator('#welcome [data-step="2"] .welcome-actions button')).toHaveText(['Back', 'Get started']);
  await expectActionsInPlace(narrow, 2);
  expect(await narrow.evaluate(() => document.querySelector('#welcome')!.scrollWidth <= document.querySelector('#welcome')!.clientWidth)).toBe(true);
});

test('after an update, the next gallery says so once, with a way to what changed; the same version loaded again says nothing (080)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await installModule(serviceWorker, 'src/background/welcome.ts', 'welcomeModule');
  const updated = (previousVersion: string) =>
    serviceWorker.evaluate(
      (previousVersion) =>
        (globalThis as unknown as { welcomeModule: typeof import('../../src/background/welcome') }).welcomeModule.welcomeOnInstall({ reason: 'update', previousVersion }),
      previousVersion,
    );
  const kept = () => serviceWorker.evaluate(() => chrome.storage.local.get('updatedTo'));
  const version = await serviceWorker.evaluate(() => chrome.runtime.getManifest().version);
  const page = await context.newPage();
  const open = async () => {
    await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
    await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  };
  await updated(version);
  await open();
  await page.waitForTimeout(300);
  await expect(page.locator('#status')).toHaveText('');

  await updated('0.0.1');
  await expect.poll(kept).toEqual({ updatedTo: version });
  // No tab opens for it: it waits for the gallery.
  expect(context.pages().filter((each) => each.url().includes('/gallery/'))).toHaveLength(1);
  // One loaded behind the tab in front (here only as far as the page is told) says it once it is seen.
  const behind = await context.newPage();
  await behind.addInitScript(() => Object.defineProperty(document, 'hidden', { get: () => !('seen' in window) }));
  await behind.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(behind.locator('body[data-ready="true"]')).toBeVisible();
  await behind.waitForTimeout(300);
  await expect(behind.locator('#status')).toHaveText('');
  expect(await kept()).toEqual({ updatedTo: version });
  await behind.evaluate(() => {
    Object.assign(window, { seen: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(behind.locator('#status')).toContainText(`새 버전(${version})으로 업데이트됐습니다.`);
  expect(await kept()).toEqual({});
  await behind.close();

  await updated('0.0.1');
  await open();
  await expect(page.locator('#status')).toContainText(`새 버전(${version})으로 업데이트됐습니다.`);
  const tabs = await keepTabs(page);
  await page.locator('#search').focus();
  await page.locator('#status').getByRole('button', { name: '바뀐 점' }).click();
  // Focus goes back where it was, for when the page is come back to.
  await expect(page.locator('#search')).toBeFocused();
  expect(await tabs()).toEqual([{ url: 'https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager/blob/main/CHANGELOG.md' }]);
  expect(await kept()).toEqual({});
  await open();
  await page.waitForTimeout(300);
  await expect(page.locator('#status')).toHaveText('');
});
