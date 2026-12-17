// The extension's right-click menus (078). On a web page: the extension's own item, named as the app
// (북마크 콘솔), with 북마크 추가… (quick-add.ts) and the capture of 037 under it; with text chosen or on
// a picture, a video or a sound, with 북마크 추가… only (ADD_CONTEXTS). Chrome puts the items of
// an extension that has more than one under its full name; made here, the item is the short name, as
// the user asked: the app's name, then 북마크 추가. On the toolbar button: 이 페이지 북마크 추가…. The
// tab strip has no menu extensions can add to.
// The words follow Chrome's language as when the items were made, on install and update (i18n.ts:
// the worker cannot read the gallery's choice).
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

/** Makes the items again (on install and update): what an older version made goes first. */
export function registerMenus(): void {
  chrome.contextMenus.removeAll(() => {
    const onPage = { contexts: ADD_CONTEXTS, documentUrlPatterns: WEB_PAGES };
    chrome.contextMenus.create({ id: CONSOLE_MENU_ID, title: t('app.title'), ...onPage });
    chrome.contextMenus.create({ id: QUICK_ADD_MENU_ID, parentId: CONSOLE_MENU_ID, title: t('menu.quickAdd'), ...onPage });
    // The view as the bookmark's thumbnail (037): on the page itself, as before.
    chrome.contextMenus.create({
      id: CAPTURE_MENU_ID,
      parentId: CONSOLE_MENU_ID,
      title: t('capture.menu'),
      contexts: ['page'] as [chrome.contextMenus.ContextType],
      documentUrlPatterns: WEB_PAGES,
    });
    chrome.contextMenus.create({ id: QUICK_ADD_ACTION_MENU_ID, title: t('menu.quickAddAction'), contexts: ['action'] });
  });
}

/** Item `menuItemId` was chosen on `tab`. */
export function onMenuClicked(info: { menuItemId: string | number }, tab: (QuickAddTab & { windowId: number }) | undefined): void {
  if (!tab) return;
  if (info.menuItemId === CAPTURE_MENU_ID) void captureThumbnail(tab);
  else if (info.menuItemId === QUICK_ADD_MENU_ID || info.menuItemId === QUICK_ADD_ACTION_MENU_ID) void quickAdd(tab);
}
