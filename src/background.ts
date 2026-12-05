// Extension service worker.
import { CAPTURE_COMMAND, CAPTURE_MENU_ID, captureThumbnail, registerCaptureMenu } from './background/capture';
import { openGallery } from './background/open-gallery';

chrome.action.onClicked.addListener(() => {
  void openGallery();
});

// The page's right-click menu and the shortcut both capture the page as its bookmark's thumbnail.
chrome.runtime.onInstalled.addListener(registerCaptureMenu);
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === CAPTURE_MENU_ID && tab) void captureThumbnail(tab);
});
chrome.commands.onCommand.addListener((command, tab) => {
  if (command === CAPTURE_COMMAND && tab) void captureThumbnail(tab);
});
