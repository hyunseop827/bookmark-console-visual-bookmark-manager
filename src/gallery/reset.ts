// Putting things back as they were at first (066: 초기화, from the settings): the tags, the thumbnails
// (bookmarks' and folders', folder colors among them) and this PC's display settings, each on its own,
// or everything this extension keeps (모두 초기화). The bookmarks themselves (names, addresses, folders
// and their order) are Chrome's and stay as they are. The page opens again once it is done, so all
// of it starts as now kept, and says it was done.
import { OTHER_KEYS, SETTINGS } from './settings';

export type ResetPart = 'tags' | 'thumbnails' | 'settings';

export function isResetPart(value: unknown): value is ResetPart {
  return value === 'tags' || value === 'thumbnails' || value === 'settings';
}

/**
 * The keys of this PC's display settings that 화면 설정 puts back (079: settings.ts says which). Not the
 * language (모두 초기화 does), nor what the page keeps for itself.
 */
export const SETTINGS_KEYS: readonly string[] = [...Object.values(SETTINGS), ...OTHER_KEYS].filter(({ reset }) => reset).map(({ key }) => key);

/** Removes this PC's display settings from `storage` (the page's localStorage). */
export function resetSettings(storage: Pick<Storage, 'removeItem'> = localStorage): void {
  for (const key of SETTINGS_KEYS) storage.removeItem(key);
}

/** Where the page notes, just before opening again, that a reset was done (sessionStorage). */
export const RESET_DONE_KEY = 'gallery.resetDone';
