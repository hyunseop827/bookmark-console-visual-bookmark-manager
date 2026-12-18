// The extension's right-click menus (078). On a web page: the extension's own item, named as the app
// (북마크 콘솔), with 북마크 추가… (quick-add.ts) and the capture of 037 under it; with text chosen or on
// a picture, a video or a sound, with 북마크 추가… only (ADD_CONTEXTS). Chrome puts the items of
// an extension that has more than one under its full name; made here, the item is the short name, as
// the user asked: the app's name, then 북마크 추가. On the toolbar button: 이 페이지 북마크 추가…. The
// tab strip has no menu extensions can add to.
// The words follow Chrome's language (i18n.ts: the worker cannot read the gallery's choice). Chrome
// keeps the items with the words they were made in, and its language changes only with a restart, so
// they are made again on install, on update and at each start of Chrome (079).
import { t } from '../gallery/i18n';
import { CAPTURE_MENU_ID, captureThumbnail } from './capture';
import { quickAdd, type QuickAddTab } from './quick-add';

export const CONSOLE_MENU_ID = 'console';
export const QUICK_ADD_MENU_ID = 'quick-add';
export const QUICK_ADD_ACTION_MENU_ID = 'quick-add-action';

/** Web pages only: Chrome's own pages can be neither bookmarked here nor captured. */
const WEB_PAGES = ['http://*/*', 'https://*/*'];

/**
 * Where 북마크 추가… shows on a web page: the page itself, but also with text chosen or on a picture, a
 * video or a sound (Chrome shows `page` items only where nothing else is under the pointer). No `link`
 * or `editable`: on a link's words it would read as the link's bookmark. Chrome goes by the picture or
 * the chosen text first, so on a linked picture, or with text chosen in a link or a field, it shows
 * too, and bookmarks the page, not the link.
 */
const ADD_CONTEXTS = ['page', 'selection', 'image', 'video', 'audio'] as [chrome.contextMenus.ContextType, ...chrome.contextMenus.ContextType[]];

/**
 * Makes the item, or makes over the one of that id Chrome has already (079): it refuses to make it again.
 * So when the items it kept come back after the old ones were taken away, or the items are made twice in
 * one start (an update of Chrome is a start too), they still end up as made here.
 */
function make(item: chrome.contextMenus.CreateProperties & { id: string }): void {
  chrome.contextMenus.create(item, () => {
    if (!chrome.runtime.lastError) return;
    const { id, ...rest } = item;
    // Read, so that an item that went meanwhile is no error in the worker's console.
    chrome.contextMenus.update(id, rest, () => void chrome.runtime.lastError);
  });
}

/** Makes the items again (on install, update and each start of Chrome): what was made before goes first. */
export function registerMenus(): void {
  chrome.contextMenus.removeAll(() => {
    const onPage = { contexts: ADD_CONTEXTS, documentUrlPatterns: WEB_PAGES };
    make({ id: CONSOLE_MENU_ID, title: t('app.title'), ...onPage });
    make({ id: QUICK_ADD_MENU_ID, parentId: CONSOLE_MENU_ID, title: t('menu.quickAdd'), ...onPage });
    // The view as the bookmark's thumbnail (037): on the page itself, as before.
    make({
      id: CAPTURE_MENU_ID,
      parentId: CONSOLE_MENU_ID,
      title: t('capture.menu'),
      contexts: ['page'] as [chrome.contextMenus.ContextType],
      documentUrlPatterns: WEB_PAGES,
    });
    make({ id: QUICK_ADD_ACTION_MENU_ID, title: t('menu.quickAddAction'), contexts: ['action'] });
  });
}

/** Item `menuItemId` was chosen on `tab`. */
export function onMenuClicked(info: { menuItemId: string | number }, tab: (QuickAddTab & { windowId: number }) | undefined): void {
  if (!tab) return;
  if (info.menuItemId === CAPTURE_MENU_ID) void captureThumbnail(tab);
  else if (info.menuItemId === QUICK_ADD_MENU_ID || info.menuItemId === QUICK_ADD_ACTION_MENU_ID) void quickAdd(tab);
}
