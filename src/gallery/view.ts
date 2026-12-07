// How tiles are laid out, chosen in the gallery's header and kept on this PC: tiles in a grid,
// small, medium or large, or a list of rows. The choice shows as <body data-view>, which the style
// sheet lays the outer list and the folder panel out by.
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

/**
 * Where a pointer is along a tile, for deciding before or after it: across a tile in the grid (its
 * left and right), down a row in the list (its top and bottom).
 */
export function alongTile(view: View, point: { x: number; y: number }, rect: { left: number; top: number; width: number; height: number }) {
  return view === 'list' ? { at: point.y, rect: { left: rect.top, width: rect.height } } : { at: point.x, rect };
}
