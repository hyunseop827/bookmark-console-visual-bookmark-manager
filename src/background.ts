// Extension service worker.
import { openGallery } from './background/open-gallery';

chrome.action.onClicked.addListener(() => {
  void openGallery();
});
