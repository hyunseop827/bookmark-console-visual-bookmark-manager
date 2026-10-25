// Opens the gallery tab, or focuses it when one is already open.
// Existing tabs are found with runtime.getContexts, so the `tabs` permission is not needed.

export const GALLERY_PATH = 'gallery/index.html';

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

export async function openGallery(): Promise<void> {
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

  await chrome.tabs.create({ url: galleryUrl });
}
