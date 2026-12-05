// Captures the page shown in a tab as the thumbnail of its bookmark (037): from the page's right-click
// menu or a keyboard shortcut (set in chrome://extensions/shortcuts). Either one grants the
// activeTab permission for that tab, which lets the extension capture what it shows; no install
// warning, no request to any site. The image is kept on this PC like an uploaded photo (photo-store.ts).
import { flattenBookmarks } from '../gallery/bookmarks';
import { preparePhoto, storePhoto } from '../gallery/photo-store';
import { urlKey } from '../storage/url-key';

export const CAPTURE_MENU_ID = 'capture-thumbnail';
export const CAPTURE_COMMAND = 'capture-thumbnail';
export const CAPTURE_TITLE = '이 화면을 북마크 썸네일로 쓰기';

/** What the toolbar badge shows after a capture, and for how long. */
export const BADGE_DONE = '✓';
export const BADGE_FAILED = '!';
export const BADGE_MS = 4000;
/** The toolbar button's own tooltip (manifest default_title), shown again after a capture's. */
export const ACTION_TITLE = '북마크 갤러리 열기';

/** Message the gallery listens for: the photos of `keys` changed. */
export interface PhotosChanged {
  type: 'photos-changed';
  keys: string[];
}

/** Why a capture did not happen, said in the toolbar button's tooltip. */
export type CaptureResult = { ok: true; key: string } | { ok: false; reason: string };

/** Only web pages are captured (the menu shows only there, and Chrome does not capture its own pages). */
export function isCapturable(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

/** True when some bookmark's URL shares `key` (url-key.ts), so the capture shows on its card. */
export async function isBookmarked(key: string): Promise<boolean> {
  const items = flattenBookmarks(await chrome.bookmarks.getTree());
  for (const item of items) {
    if ((await urlKey(item.url)) === key) return true;
  }
  return false;
}

/** Captures the visible part of a window as an image (Chrome's capture, by default). */
export type CaptureVisible = (windowId: number) => Promise<string>;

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
      result = { ok: false, reason: '웹 페이지만 썸네일로 쓸 수 있습니다.' };
    } else {
      const key = await urlKey(tab.url);
      if (!(await isBookmarked(key))) {
        result = { ok: false, reason: '북마크한 페이지가 아닙니다. 먼저 북마크해 주세요.' };
      } else {
        const image = await (await fetch(await capture(tab.windowId))).blob();
        await storePhoto(key, await preparePhoto(image));
        const message: PhotosChanged = { type: 'photos-changed', keys: [key] };
        // No gallery open: nobody listens, which is fine.
        await chrome.runtime.sendMessage(message).catch(() => {});
        result = { ok: true, key };
      }
    }
  } catch (error) {
    result = { ok: false, reason: `썸네일을 만들지 못했습니다: ${error instanceof Error ? error.message : String(error)}` };
  }
  await showResult(tab.id, result);
  return result;
}

/** The pending reset of each tab's badge: a new result replaces it, so each result shows its full time. */
const badgeResets = new Map<number, ReturnType<typeof setTimeout>>();

/** Shows the result on the toolbar button of that tab for a while: ✓, or ! with the reason as its tooltip. */
async function showResult(tabId: number | undefined, result: CaptureResult): Promise<void> {
  if (tabId === undefined) return;
  clearTimeout(badgeResets.get(tabId));
  badgeResets.delete(tabId);
  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: result.ok ? '#2f6fe4' : '#cf3159' });
    await chrome.action.setBadgeText({ tabId, text: result.ok ? BADGE_DONE : BADGE_FAILED });
    await chrome.action.setTitle({ tabId, title: result.ok ? '북마크 썸네일로 저장했습니다.' : result.reason });
    const reset = setTimeout(() => {
      badgeResets.delete(tabId);
      // The tab may be gone by then.
      void chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {});
      void chrome.action.setTitle({ tabId, title: ACTION_TITLE }).catch(() => {});
    }, BADGE_MS);
    badgeResets.set(tabId, reset);
  } catch {
    // The tab closed meanwhile.
  }
}

/** Adds the page's right-click menu item (again, on install and update). */
export function registerCaptureMenu(): void {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: CAPTURE_MENU_ID,
      title: CAPTURE_TITLE,
      contexts: ['page'],
      documentUrlPatterns: ['http://*/*', 'https://*/*'],
    });
  });
}
