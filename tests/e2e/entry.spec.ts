// The toolbar button cannot be clicked from Playwright. These tests check that the click handler
// is registered and run the real openGallery in the service worker, without the `tabs` permission.
import type { Page, Worker } from '@playwright/test';
import { expect, installModule, test } from './fixtures';

declare const openGalleryModule: typeof import('../../src/background/open-gallery');

async function installOpenGallery(worker: Worker) {
  await installModule(worker, 'src/background/open-gallery.ts', 'openGalleryModule');
}

function galleryPages(pages: Page[], extensionId: string) {
  return pages.filter((page) => page.url().startsWith(`chrome-extension://${extensionId}/gallery/index.html`));
}

test('registers the toolbar click handler', async ({ serviceWorker }) => {
  expect(await serviceWorker.evaluate(() => chrome.action.onClicked.hasListeners())).toBe(true);
});

test('opens the gallery in a new tab when none is open', async ({ context, extensionId, serviceWorker }) => {
  await installOpenGallery(serviceWorker);
  await serviceWorker.evaluate(() => openGalleryModule.openGallery());

  const [page] = galleryPages(context.pages(), extensionId);
  expect(page).toBeDefined();
  expect(page!.url()).toBe(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page!).toHaveTitle('북마크 갤러리');
});

test('focuses the open gallery tab instead of opening another', async ({ context, extensionId, serviceWorker }) => {
  await installOpenGallery(serviceWorker);
  const gallery = await context.newPage();
  await gallery.goto(`chrome-extension://${extensionId}/gallery/index.html?tag=a#x`);
  const other = await context.newPage();
  await other.goto('about:blank');
  await other.bringToFront();

  const active = await serviceWorker.evaluate(async () => {
    await openGalleryModule.openGallery();
    const contexts = await chrome.runtime.getContexts({ contextTypes: [chrome.runtime.ContextType.TAB] });
    const tab = await chrome.tabs.get(contexts[0]!.tabId);
    return tab.active;
  });

  expect(active).toBe(true);
  expect(galleryPages(context.pages(), extensionId)).toHaveLength(1);
});

test('opens only one tab when two requests arrive at the same time', async ({ context, extensionId, serviceWorker }) => {
  await installOpenGallery(serviceWorker);
  await serviceWorker.evaluate(() => Promise.all([openGalleryModule.openGallery(), openGalleryModule.openGallery()]));
  expect(galleryPages(context.pages(), extensionId)).toHaveLength(1);
});
