// Opens the gallery tab, or focuses it when one is already open.
// Existing tabs are found with runtime.getContexts, so the `tabs` permission is not needed.

export const GALLERY_PATH = 'gallery/index.html';

/** How long a new gallery tab may take to load before the next open request runs anyway. */
export const LOAD_WAIT_MS = 3000;

/** True when `url` is the gallery page, ignoring its query string and hash. */
export function isGalleryUrl(url: string | undefined, galleryUrl: string): boolean {
  if (!url) return false;
  try {
    const page = new URL(url);
    const gallery = new URL(galleryUrl);
    // Compare protocol and host rather than origin: origin is "null" for chrome-extension: URLs
    // in some URL implementations.
    return (
      page.protocol === gallery.protocol &&
      page.host === gallery.host &&
      page.pathname === gallery.pathname
    );
  } catch {
    return false;
  }
}

let queue: Promise<void> = Promise.resolve();

/**
 * Requests run one after another. A new tab only shows up in getContexts once its page has
 * loaded, so a request that opens a tab holds the queue until then; clicks that arrive
 * meanwhile focus that tab instead of opening another.
 */
export function openGallery(): Promise<void> {
  const run = queue.then(openOrFocusGallery);
  queue = run.catch(() => undefined);
  return run;
}

async function openOrFocusGallery(): Promise<void> {
  const galleryUrl = chrome.runtime.getURL(GALLERY_PATH);
  const contexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.TAB],
  });
  const existing = contexts.find(
    (context) => context.tabId >= 0 && isGalleryUrl(context.documentUrl, galleryUrl),
  );

  if (existing) {
    try {
      await chrome.tabs.update(existing.tabId, { active: true });
      await chrome.windows.update(existing.windowId, { focused: true });
      return;
    } catch {
      // The tab was closed between the lookup and the update; open a new one instead.
    }
  }

  const tab = await chrome.tabs.create({ url: galleryUrl });
  if (tab.id !== undefined) await waitForTabLoad(tab.id, LOAD_WAIT_MS);
}

/** Resolves when the tab finishes loading, is closed, or `timeoutMs` passes. */
function waitForTabLoad(tabId: number, timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      resolve();
    };
    const onUpdated = (id: number, change: chrome.tabs.OnUpdatedInfo) => {
      if (id === tabId && change.status === 'complete') finish();
    };
    const onRemoved = (id: number) => {
      if (id === tabId) finish();
    };
    const timer = setTimeout(finish, timeoutMs);
    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onRemoved.addListener(onRemoved);

    // The tab may have finished loading before the listeners were added.
    chrome.tabs.get(tabId).then(
      (tab) => {
        if (tab.status === 'complete') finish();
      },
      finish,
    );
  });
}
