// Extension service worker.
import { CAPTURE_MENU_ID, captureThumbnail, registerCaptureMenu } from './background/capture';
import { openGallery } from './background/open-gallery';

chrome.action.onClicked.addListener(() => {
  void openGallery();
});

// The page's right-click menu captures the page as its bookmark's thumbnail (its keyboard shortcut
// went in 049: the shortcuts are for opening the gallery).
chrome.runtime.onInstalled.addListener(registerCaptureMenu);
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === CAPTURE_MENU_ID && tab) void captureThumbnail(tab);
});
