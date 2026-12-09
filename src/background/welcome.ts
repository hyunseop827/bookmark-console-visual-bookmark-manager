// The welcome (068): on the first install, the gallery opens in a tab of its own with its welcome
// (gallery/welcome.ts, asked for by the end of its address). Not on an update.
import { GALLERY_PATH } from './open-gallery';

/** The welcome's address within the extension. */
export const WELCOME_PATH = `${GALLERY_PATH}#welcome`;

/** Opens the gallery on its welcome, in a new tab. */
export async function openWelcome(): Promise<void> {
  await chrome.tabs.create({ url: chrome.runtime.getURL(WELCOME_PATH) });
}

/** The extension was installed or updated (runtime.onInstalled): the welcome on a first install only. */
export function welcomeOnInstall(details: { reason: string }): void {
  if (details.reason !== 'install') return;
  void openWelcome().catch(() => {
    // Without a tab, the gallery opens from its button as always.
  });
}
