// The welcome (068): on the first install, the gallery opens in a tab of its own with its welcome
// (gallery/welcome.ts, asked for by the end of its address). An update opens nothing: it leaves a note for
// the next gallery opened (080).
import { keepUpdate } from '../storage/update-note';
import { GALLERY_PATH } from './open-gallery';

/** The welcome's address within the extension. */
const WELCOME_PATH = `${GALLERY_PATH}#welcome`;

/** Opens the gallery on its welcome, in a new tab. */
export async function openWelcome(): Promise<void> {
  await chrome.tabs.create({ url: chrome.runtime.getURL(WELCOME_PATH) });
}

/**
 * The extension was installed or updated (runtime.onInstalled): the welcome on a first install; the note
 * for a new version (080), not for the same one loaded again (a developer's reload says "update" too).
 */
export function welcomeOnInstall(details: { reason: string; previousVersion?: string }): void {
  if (details.reason === 'install') {
    void openWelcome().catch(() => {
      // Without a tab, the gallery opens from its button as always.
    });
  } else if (details.reason === 'update') {
    const { version } = chrome.runtime.getManifest();
    if (details.previousVersion !== version) void keepUpdate(version).catch(() => {});
  }
}
