// The folder shape (064): how every folder is drawn (its tile, the papers of folders inside another,
// the dock's picture of it and its window's icon), chosen in the settings and kept on this PC, as the
// theme and the backdrop are. The style sheet draws each shape (no OS icon, font or picture file, so it
// looks the same everywhere) by <html data-folder-shape>, which the head script sets before the page is
// drawn, so it never shows in another shape first.
import { t } from './i18n';

export type FolderShape = 'classic' | 'flat' | 'pocket' | 'box';

/** The shapes, in the order the settings list them. 기본 is the folder as it was drawn before 064. */
export const FOLDER_SHAPES: readonly { value: FolderShape; label: string }[] = [
  { value: 'classic', get label() { return t('shape.classic'); } },
  { value: 'flat', get label() { return t('shape.flat'); } },
  { value: 'pocket', get label() { return t('shape.pocket'); } },
  { value: 'box', get label() { return t('shape.box'); } },
];

/** The shape shown when none was chosen, or what is kept is not a shape. */
export const DEFAULT_FOLDER_SHAPE: FolderShape = 'classic';

/** Where this PC keeps the choice (localStorage of the gallery page). */
export const FOLDER_SHAPE_KEY = 'gallery.folderShape';

export function isFolderShape(value: unknown): value is FolderShape {
  return FOLDER_SHAPES.some((shape) => shape.value === value);
}

/**
 * The shape that shows: the one chosen on this page (kept on <html data-folder-shape-choice>, so it
 * lasts for the page even when it could not be saved), else the one this PC kept, else 기본.
 */
export function readFolderShape(): FolderShape {
  const chosen = document.documentElement.dataset.folderShapeChoice;
  if (isFolderShape(chosen)) return chosen;
  try {
    const saved = localStorage.getItem(FOLDER_SHAPE_KEY);
    return isFolderShape(saved) ? saved : DEFAULT_FOLDER_SHAPE;
  } catch {
    return DEFAULT_FOLDER_SHAPE;
  }
}

/** Keeps `shape` on this PC (for this page only, when storage is unavailable) and shows it. */
export function saveFolderShape(shape: FolderShape): void {
  if (!isFolderShape(shape)) return;
  document.documentElement.dataset.folderShapeChoice = shape;
  try {
    localStorage.setItem(FOLDER_SHAPE_KEY, shape);
  } catch {
    // Without storage, the choice lasts until the page closes (readFolderShape reads it from <html>).
  }
  applyFolderShape(shape);
}

/** Shows `shape` (the saved one by default) on the page: every folder takes it at once (gallery.css). */
export function applyFolderShape(shape: FolderShape = readFolderShape()): void {
  document.documentElement.dataset.folderShape = shape;
}

/** Shows the saved shape before the page is drawn, and again when another gallery tab changes it. */
export function startFolderShape(): void {
  applyFolderShape();
  window.addEventListener('storage', (event) => {
    // A null key: another tab cleared the storage. What another tab kept now wins.
    if (event.key !== FOLDER_SHAPE_KEY && event.key !== null) return;
    delete document.documentElement.dataset.folderShapeChoice;
    applyFolderShape();
  });
}
