// How tiles are laid out, chosen in the gallery's header and kept on this PC: tiles in a grid,
// small, medium or large, or a list of rows. The choice shows as <body data-view> and on each list
// (data-view), which the style sheet lays it out by. A folder may have a view of its own (065), chosen
// in its folder window's header and kept on this PC too; its windows show it, the others the home view.
import { t } from './i18n';

export type View = 'small' | 'medium' | 'large' | 'list';

/** The choices, in the order the menu lists them. */
export const VIEWS: readonly { value: View; label: string }[] = [
  { value: 'small', get label() { return t('view.small'); } },
  { value: 'medium', get label() { return t('view.medium'); } },
  { value: 'large', get label() { return t('view.large'); } },
  { value: 'list', get label() { return t('view.list'); } },
];

/** Where this PC keeps the choice (localStorage of the gallery page). */
export const VIEW_KEY = 'gallery.view';

export function isView(value: unknown): value is View {
  return VIEWS.some((view) => view.value === value);
}

/** The view this PC chose last (보통 타일 when none, when what is kept is not a view, or without storage). */
export function readView(): View {
  try {
    const saved = localStorage.getItem(VIEW_KEY);
    return isView(saved) ? saved : 'medium';
  } catch {
    return 'medium';
  }
}

/** Keeps `view` on this PC (for this page only, when storage is unavailable). */
export function saveView(view: View): void {
  try {
    localStorage.setItem(VIEW_KEY, view);
  } catch {
    // Without storage, the choice lasts until the page closes.
  }
}

/** Where this PC keeps the folders' own views (065): an object of folder id → view. */
export const FOLDER_VIEWS_KEY = 'gallery.folderViews';

/** The folders' own views as kept (`text`), by folder id: what is not a view is left out. */
export function parseFolderViews(text: string | null): Map<string, View> {
  try {
    const saved: unknown = JSON.parse(text ?? '{}');
    if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return new Map();
    return new Map(Object.entries(saved).filter((entry): entry is [string, View] => isView(entry[1])));
  } catch {
    return new Map();
  }
}

/** The folders' own views this PC kept (065; none without storage). */
export function readFolderViews(): Map<string, View> {
  try {
    return parseFolderViews(localStorage.getItem(FOLDER_VIEWS_KEY));
  } catch {
    return new Map();
  }
}

/** Keeps the folders' own views on this PC (for this page only, when storage is unavailable). */
export function saveFolderViews(views: ReadonlyMap<string, View>): void {
  try {
    if (views.size === 0) localStorage.removeItem(FOLDER_VIEWS_KEY);
    else localStorage.setItem(FOLDER_VIEWS_KEY, JSON.stringify(Object.fromEntries(views)));
  } catch {
    // Without storage, the choice lasts until the page closes.
  }
}

/**
 * Where a pointer is along a tile, for deciding before or after it: across a tile in the grid (its
 * left and right), down a row in the list (its top and bottom).
 */
export function alongTile(view: View, point: { x: number; y: number }, rect: { left: number; top: number; width: number; height: number }) {
  return view === 'list' ? { at: point.y, rect: { left: rect.top, width: rect.height } } : { at: point.x, rect };
}
