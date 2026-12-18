// Extension service worker.
import { onMenuClicked, registerMenus } from './background/menus';
import { openGallery } from './background/open-gallery';
import { QUICK_ADD_COMMAND, keepChosenFolder, quickAdd } from './background/quick-add';
import { welcomeOnInstall } from './background/welcome';

chrome.action.onClicked.addListener(() => {
  void openGallery();
});

// The right-click menus (menus.ts): on a web page, 북마크 추가… and the capture of the page as its
// bookmark's thumbnail (037; its shortcut went in 049); on the toolbar button, 이 페이지 북마크 추가… (078).
// A first install opens the welcome (068). The menus are made again at each start of Chrome too (079):
// they keep the words of Chrome's language when they were made.
chrome.runtime.onInstalled.addListener((details) => {
  registerMenus();
  welcomeOnInstall(details);
});
chrome.runtime.onStartup.addListener(registerMenus);
chrome.contextMenus.onClicked.addListener(onMenuClicked);
// Chrome's shortcut for a quick add (078), on the tab in front when Chrome does not say which (without
// the activeTab grant then: quick-add.ts says the address could not be read).
chrome.commands.onCommand.addListener((command, tab) => {
  if (command !== QUICK_ADD_COMMAND) return;
  const target = tab ? Promise.resolve(tab) : chrome.tabs.query({ active: true, lastFocusedWindow: true }).then(([active]) => active);
  void target.then((found) => (found ? quickAdd(found) : undefined));
});
// A folder chosen in the small window is where the next quick add puts a page, once the bookmark is
// there (079): told here, as the window may be closed by then.
chrome.bookmarks.onMoved.addListener((movedId, { parentId }) => {
  void keepChosenFolder(movedId, parentId).catch(() => {});
});
