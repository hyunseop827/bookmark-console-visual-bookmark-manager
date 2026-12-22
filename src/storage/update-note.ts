// What an update leaves for the gallery to say (080): the service worker keeps the version the extension was
// updated to, and the next gallery opened says so once, with a way to what changed. In storage.local, as
// each PC is updated on its own.

/** Where the version waits until it is said. */
const UPDATED_KEY = 'updatedTo';

type LocalArea = Pick<chrome.storage.StorageArea, 'get' | 'set' | 'remove'>;

/** The extension was just updated to `version`. */
export async function keepUpdate(version: string, area: LocalArea = chrome.storage.local): Promise<void> {
  await area.set({ [UPDATED_KEY]: version });
}

/** The version the extension was updated to since this was last asked, which is forgotten; undefined without one. */
export async function takeUpdate(area: LocalArea = chrome.storage.local): Promise<string | undefined> {
  const version: unknown = (await area.get(UPDATED_KEY))[UPDATED_KEY];
  if (version === undefined) return undefined;
  await area.remove(UPDATED_KEY);
  return typeof version === 'string' ? version : undefined;
}
