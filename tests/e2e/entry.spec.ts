// The toolbar button cannot be clicked from Playwright, so these tests check that the click
// handler is registered and that the APIs openGallery relies on work without the `tabs` permission.
import { expect, test } from './fixtures';

test('registers the toolbar click handler', async ({ serviceWorker }) => {
  expect(await serviceWorker.evaluate(() => chrome.action.onClicked.hasListeners())).toBe(true);
});

test('finds an open gallery tab and focuses it without the tabs permission', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const gallery = await context.newPage();
  await gallery.goto(`chrome-extension://${extensionId}/gallery/index.html#x`);
  const other = await context.newPage();
  await other.goto('about:blank');

  const result = await serviceWorker.evaluate(async () => {
    const galleryUrl = chrome.runtime.getURL('gallery/index.html');
    const contexts = await chrome.runtime.getContexts({ contextTypes: [chrome.runtime.ContextType.TAB] });
    const found = contexts.find((c) => c.documentUrl?.startsWith(galleryUrl));
    if (!found) return { found: false };
    const tab = await chrome.tabs.update(found.tabId, { active: true });
    await chrome.windows.update(found.windowId, { focused: true });
    return { found: true, active: tab?.active };
  });

  expect(result).toEqual({ found: true, active: true });
});

test('opens the gallery page in a new tab', async ({ context, extensionId, serviceWorker }) => {
  const opened = context.waitForEvent('page');
  await serviceWorker.evaluate(() => chrome.tabs.create({ url: chrome.runtime.getURL('gallery/index.html') }));
  const page = await opened;
  await page.waitForLoadState();
  expect(page.url()).toBe(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page).toHaveTitle('북마크 갤러리');
});
