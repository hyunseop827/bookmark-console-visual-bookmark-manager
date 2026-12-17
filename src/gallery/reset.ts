// Putting things back as they were at first (066: 초기화, from the settings): the tags, the thumbnails
// (bookmarks' and folders', folder colors among them) and this PC's display settings, each on its own,
// or everything this extension keeps (모두 초기화). The bookmarks themselves (names, addresses, folders
// and their order) are Chrome's and stay as they are. The page opens again once it is done, so all
// of it starts as now kept, and says it was done.
import { BACKDROP_KEY } from './backdrop';
import { FOLDER_SHAPE_KEY } from './folder-shape';
import { FOLDER_WINDOW_KEY } from './folder-window';
import { SHORTCUTS_KEY } from './shortcuts';
import { SORT_KEY } from './sort';
import { TAG_SORT_KEY } from './tag-index';
import { THEME_KEY } from './theme';
import { FOLDER_VIEWS_KEY, VIEW_KEY } from './view';

export type ResetPart = 'tags' | 'thumbnails' | 'settings';

export function isResetPart(value: unknown): value is ResetPart {
  return value === 'tags' || value === 'thumbnails' || value === 'settings';
}

/**
 * This PC's display settings that 화면 설정 puts back: the views (the home's and each folder's), the
 * order, the tag view's order (078), the theme, the backdrop, the folder shape, the folder window's
 * place and size and the shortcuts. Not the language (모두 초기화 does), nor what the page keeps for itself.
 */
export const SETTINGS_KEYS: readonly string[] = [
  VIEW_KEY,
  FOLDER_VIEWS_KEY,
  SORT_KEY,
  TAG_SORT_KEY,
  THEME_KEY,
  BACKDROP_KEY,
  FOLDER_SHAPE_KEY,
  FOLDER_WINDOW_KEY,
  SHORTCUTS_KEY,
];

/** Removes this PC's display settings from `storage` (the page's localStorage). */
export function resetSettings(storage: Pick<Storage, 'removeItem'> = localStorage): void {
  for (const key of SETTINGS_KEYS) storage.removeItem(key);
}

/** Where the page notes, just before opening again, that a reset was done (sessionStorage). */
export const RESET_DONE_KEY = 'gallery.resetDone';
