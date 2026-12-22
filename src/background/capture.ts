// Captures the page shown in a tab as the thumbnail of its bookmark (037): from the page's right-click
// menu (its keyboard shortcut went in 049; under the extension's own item since 078, menus.ts). The
// menu grants the activeTab permission for that tab, which lets the extension capture what it shows; no
// install warning, no request to any site. The image is kept on this PC like an uploaded photo
// (photo-store.ts).
import { flattenBookmarks, readBookmarkTree } from '../gallery/bookmarks';
import { preparePhoto, storePhoto } from '../gallery/photo-store';
import { normalizeUrl, urlKey } from '../storage/url-key';
import { showBadge } from './badge';
// The words follow Chrome's language (i18n.ts: no choice is kept where the worker runs).
import { t } from '../gallery/i18n';

export const CAPTURE_MENU_ID = 'capture-thumbnail';

/** Message the gallery listens for: the photos of `keys` changed. */
export interface PhotosChanged {
  type: 'photos-changed';
  keys: string[];
}

/** Why a capture did not happen, said in the toolbar button's tooltip. */
type CaptureResult = { ok: true; key: string } | { ok: false; reason: string };

/**
 * Only web pages are captured (the menu shows only there, and Chrome does not capture its own pages),
 * and bookmarked by a quick add (078).
 */
export function isCapturable(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

/** A bookmark found for a page (findPageBookmark). */
interface PageBookmark {
  id: string;
  title: string;
  url: string;
}

/**
 * The first of `bookmarks` that is the page at `url`: its address normalized (url-key.ts normalizeUrl,
 * what tags and thumbnails are kept by) is the same; none when there is none.
 */
export function pageBookmark<T extends { url: string }>(bookmarks: Iterable<T>, url: string): T | undefined {
  const page = normalizeUrl(url);
  for (const bookmark of bookmarks) if (normalizeUrl(bookmark.url) === page) return bookmark;
  return undefined;
}

/**
 * The bookmark of the page at `url` (078: quick add, and the capture): one with that very address
 * (bookmarks.search, quick), else the first that is the same page (pageBookmark), the tree read once
 * and compared without hashing every address; none when the page is not bookmarked. Of a page in both the
 * account's bookmarks and this device's (080), the account's, unless only this device's has that very address.
 */
export async function findPageBookmark(url: string): Promise<PageBookmark | undefined> {
  const found = await chrome.bookmarks.search({ url }).catch((): chrome.bookmarks.BookmarkTreeNode[] => []);
  const same = found.filter((node) => node.url !== undefined);
  const exact = same.find((node) => node.syncing) ?? same[0];
  if (exact) return { id: exact.id, title: exact.title, url: exact.url! };
  const page = pageBookmark(flattenBookmarks(await readBookmarkTree()), url);
  return page && { id: page.id, title: page.title, url: page.url };
}

/** Captures the visible part of a window as an image (Chrome's capture, by default). */
type CaptureVisible = (windowId: number) => Promise<string>;

const captureVisible: CaptureVisible = (windowId) => chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality: 90 });

/**
 * Captures `tab` and keeps it as the thumbnail photo of its page's bookmark, then tells open gallery
 * pages. A page that is not bookmarked, or not a web page, is not captured.
 */
export async function captureThumbnail(
  tab: { id?: number; windowId: number; url?: string },
  capture: CaptureVisible = captureVisible,
): Promise<CaptureResult> {
  let result: CaptureResult;
  try {
    if (!isCapturable(tab.url)) {
      result = { ok: false, reason: t('capture.notWeb') };
    } else if (!(await findPageBookmark(tab.url))) {
      result = { ok: false, reason: t('capture.notBookmarked') };
    } else {
      const key = await urlKey(tab.url);
      const image = await (await fetch(await capture(tab.windowId))).blob();
      await storePhoto(key, await preparePhoto(image));
      const message: PhotosChanged = { type: 'photos-changed', keys: [key] };
      // No gallery open: nobody listens, which is fine.
      await chrome.runtime.sendMessage(message).catch(() => {});
      result = { ok: true, key };
    }
  } catch (error) {
    result = { ok: false, reason: t('capture.failed', { error: error instanceof Error ? error.message : String(error) }) };
  }
  await showBadge(tab.id, result.ok, result.ok ? t('capture.saved') : result.reason);
  return result;
}
