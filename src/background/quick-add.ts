// Quick add (078): the page shown in a tab is bookmarked at once from the page's right-click menu
// (북마크 콘솔 → 북마크 추가…), the toolbar button's (이 페이지 북마크 추가…) or Chrome's shortcut
// `quick-add`, and a small window opens to put it in one of the user's folders and give it tags
// (gallery/quick-add.html). The menu and the shortcut grant the activeTab permission for that tab,
// which lets the extension read its address and title: no new permission. Where Chrome's shortcut
// gives no tab (its scope set to global, a window without one), the tab in front stands in, without that
// grant: its address is not given (unless previews' sites were allowed), and the button says so.
// The small window is the toolbar button's popup where Chrome can open it from here (action.openPopup,
// Chrome 127), else a small window of its own (minimum_chrome_version is 116).
import { topLevel, trimBlank } from '../gallery/bookmarks';
// The words follow Chrome's language (i18n.ts: no choice is kept where the worker runs).
import { t } from '../gallery/i18n';
import { QUICK_ADD_CHOICE_KEY, QUICK_ADD_FOLDER_KEY } from '../gallery/move-picker';
import { showBadge } from './badge';
import { findPageBookmark, isCapturable } from './capture';
import { isGalleryUrl } from './open-gallery';

/** Chrome's shortcut for a quick add (manifest commands). */
export const QUICK_ADD_COMMAND = 'quick-add';

/** The small window's page within the extension. */
const QUICK_ADD_PATH = 'gallery/quick-add.html';

/** The size of the small window when it opens as a window of its own, not as the toolbar's popup. */
export const WINDOW_WIDTH = 380;
export const WINDOW_HEIGHT = 560;
/** Where it opens in the window it is asked from: this far from its right edge, and from its top (under its toolbar). */
const WINDOW_RIGHT = 16;
const WINDOW_TOP = 80;

/** The tab a quick add is asked for: Chrome gives its address and title with the activeTab grant. */
export interface QuickAddTab {
  id?: number;
  windowId: number;
  url?: string;
  title?: string;
}

/**
 * What a quick add did: the bookmark (`created` now, or the page's already), and how the small window
 * showed (none when it could not open), or why nothing was bookmarked.
 */
type QuickAddResult =
  | { ok: true; id: string; created: boolean; shown: 'popup' | 'window' | 'none' }
  | { ok: false; reason: string };

/** Opens the toolbar button's popup in window `windowId`; fails where Chrome cannot (before 127). */
type OpenPopup = (windowId: number) => Promise<void>;

const openPopup: OpenPopup = async (windowId) => {
  if (typeof chrome.action.openPopup !== 'function') throw new Error('action.openPopup is not available');
  await chrome.action.openPopup({ windowId });
};

/** The name of a new bookmark: the tab's title, else its address. */
export function bookmarkTitle(title: string | undefined, url: string): string {
  return trimBlank(title ?? '') || url;
}

/**
 * The folder new bookmarks go in (078): the one chosen last in the small window (`kept`, from
 * storage.local) while it is a folder still, else the bookmark bar.
 */
export function defaultFolder(tree: chrome.bookmarks.BookmarkTreeNode[], kept: unknown): string | undefined {
  const bar = topLevel(tree).bar?.id;
  if (typeof kept !== 'string' || kept === '') return bar;
  const rootId = tree[0]?.id;
  const isFolder = (node: chrome.bookmarks.BookmarkTreeNode): boolean =>
    node.id === kept ? node.url === undefined && node.id !== rootId : (node.children ?? []).some(isFolder);
  return tree.some(isFolder) ? kept : bar;
}

/** How long after a choice in the small window a move of its bookmark there is taken for it (079). */
const CHOICE_MS = 60_000;

/**
 * Keeps folder `parentId` for the next quick add when bookmark `movedId` went there as the small window
 * last asked, within a minute (onMoved, 079): so too when the window closed before Chrome answered it,
 * and never for a move that failed, as Chrome tells nothing then. A move made elsewhere later (the
 * gallery, Chrome's bookmark manager, another PC) is not a choice: once the window chose again, or a
 * minute on, it changes nothing.
 */
export async function keepChosenFolder(movedId: string, parentId: string, now = Date.now()): Promise<void> {
  const { [QUICK_ADD_CHOICE_KEY]: choice } = await chrome.storage.local.get(QUICK_ADD_CHOICE_KEY);
  const { id, folderId, at } = (choice ?? {}) as { id?: unknown; folderId?: unknown; at?: unknown };
  if (id !== movedId || folderId !== parentId || typeof at !== 'number' || now - at >= CHOICE_MS) return;
  await chrome.storage.local.set({ [QUICK_ADD_FOLDER_KEY]: parentId });
}

/** The small window's page for bookmark `id` (`created`: by this quick add; `inWindow`: a window of its own), within the extension. */
export function quickAddPage(id: string, created: boolean, inWindow = false): string {
  return `${QUICK_ADD_PATH}?id=${encodeURIComponent(id)}${created ? '&new=1' : ''}${inWindow ? '&window=1' : ''}`;
}

/**
 * Where the small window opens as a window of its own: at the top right of the window it is asked from,
 * under its toolbar, as Chrome's own bookmark bubble, never left of that window (a screen left of the
 * main one has places below 0: the window stays on its screen); nothing (Chrome's choice) when that is
 * not known.
 */
export function windowPlace(from: { left?: number; top?: number; width?: number }): { left: number; top: number } | undefined {
  if (from.left === undefined || from.top === undefined || from.width === undefined) return undefined;
  return { left: Math.max(from.left, from.left + from.width - WINDOW_WIDTH - WINDOW_RIGHT), top: from.top + WINDOW_TOP };
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Bookmarks the page of `tab` and opens the small window for it. One at a time (as open-gallery.ts):
 * a second press while one is under way waits for it, so a page is not bookmarked twice. A page
 * bookmarked already (the same page, normalizeUrl) is not bookmarked again: the window shows that
 * bookmark. The toolbar button says what happened on that tab (badge.ts): ✓, or ! and why.
 */
export function quickAdd(tab: QuickAddTab, open: OpenPopup = openPopup): Promise<QuickAddResult> {
  const run = queue.then(() => addPage(tab, open));
  queue = run.catch(() => undefined);
  return run;
}

async function addPage(tab: QuickAddTab, open: OpenPopup): Promise<QuickAddResult> {
  if (!isCapturable(tab.url)) {
    // No address: the tab came without the activeTab grant (Chrome's shortcut gave no tab, its tab in
    // front standing in, background.ts), not a page that is not a web page; the menu gives the grant.
    const reason = t(tab.url === undefined ? 'quickAdd.noAddress' : 'quickAdd.notWeb');
    await showBadge(tab.id, false, reason);
    return { ok: false, reason };
  }
  const url = tab.url;
  let id: string;
  let created: boolean;
  try {
    const found = await findPageBookmark(url);
    if (found) {
      id = found.id;
      created = false;
    } else {
      const kept = (await chrome.storage.local.get(QUICK_ADD_FOLDER_KEY).catch((): Record<string, unknown> => ({})))[QUICK_ADD_FOLDER_KEY];
      const parentId = defaultFolder(await chrome.bookmarks.getTree(), kept);
      const made = await chrome.bookmarks.create({ ...(parentId !== undefined && { parentId }), title: bookmarkTitle(tab.title, url), url });
      id = made.id;
      created = true;
    }
  } catch (error) {
    const reason = t('quickAdd.failed', { error: error instanceof Error ? error.message : String(error) });
    await showBadge(tab.id, false, reason);
    return { ok: false, reason };
  }
  await showBadge(tab.id, true, t(created ? 'quickAdd.added' : 'quickAdd.already'));
  const shown = await showWindow(tab, id, created, open).catch(() => 'none' as const);
  return { ok: true, id, created, shown };
}

/**
 * Shows the small window for bookmark `id`: the one open as a window of its own, if any, now for this
 * bookmark and in front; else the toolbar button's popup, its page set for this tab while it opens
 * (the button opens the gallery again after); else a new window of its own at the top right.
 */
async function showWindow(tab: QuickAddTab, id: string, created: boolean, open: OpenPopup): Promise<'popup' | 'window'> {
  const inWindow = chrome.runtime.getURL(quickAddPage(id, created, true));
  if (await showInOpenWindow(inWindow)) return 'window';
  if (tab.id !== undefined) {
    const tabId = tab.id;
    try {
      await chrome.action.setPopup({ tabId, popup: quickAddPage(id, created) });
      try {
        await open(tab.windowId);
        return 'popup';
      } finally {
        await chrome.action.setPopup({ tabId, popup: '' }).catch(() => {});
      }
    } catch {
      // No popup here (Chrome before 127, or no window it can open in): a window of its own.
    }
  }
  const from = await chrome.windows.get(tab.windowId).catch(() => undefined);
  const place = from && windowPlace(from);
  const create = (at?: { left: number; top: number }) =>
    chrome.windows.create({ url: inWindow, type: 'popup', focused: true, width: WINDOW_WIDTH, height: WINDOW_HEIGHT, ...at });
  // Where that is mostly off the screen (a window past its edge), Chrome refuses it: then where Chrome puts it.
  await create(place).catch((error: unknown) => {
    if (!place) throw error;
    return create();
  });
  return 'window';
}

/** Shows `url` in the small window open as a window of its own (found with runtime.getContexts, no `tabs` permission), in front; false when there is none. */
async function showInOpenWindow(url: string): Promise<boolean> {
  const page = chrome.runtime.getURL(QUICK_ADD_PATH);
  const contexts = await chrome.runtime.getContexts({ contextTypes: [chrome.runtime.ContextType.TAB] });
  // The same page of the extension, whatever its query (isGalleryUrl compares pages so).
  const open = contexts.find((context) => context.tabId >= 0 && isGalleryUrl(context.documentUrl, page));
  if (!open) return false;
  try {
    await chrome.tabs.update(open.tabId, { url });
    await chrome.windows.update(open.windowId, { focused: true });
    return true;
  } catch {
    // Closed between the lookup and the update: a new one opens instead.
    return false;
  }
}
