// The folder shape (064): how a folder is drawn (its tile, its paper inside another folder, the dock's
// picture of it and its window's icon). The settings choose it for every folder, kept on this PC as the
// theme and the backdrop are, shown as <html data-folder-shape> (the head script sets it before the page
// is drawn); a folder may have one of its own (067, chosen in its thumbnail editor and synced,
// FolderShapeStore). Each folder's picture carries the shape it shows as data-shape, which the style
// sheet draws it by (no OS icon, font or picture file, so it looks the same everywhere). 067 put 바인더
// and 겹친 카드 in place of 064's 평면 and 주머니: a choice kept from those shows as 기본.
import { t } from './i18n';

export type FolderShape = 'classic' | 'box' | 'binder' | 'stack';

/** The shapes, in the order the settings list them. 기본 is the folder as it was drawn before 064. */
export const FOLDER_SHAPES: readonly { value: FolderShape; label: string }[] = [
  { value: 'classic', get label() { return t('shape.classic'); } },
  { value: 'box', get label() { return t('shape.box'); } },
  { value: 'binder', get label() { return t('shape.binder'); } },
  { value: 'stack', get label() { return t('shape.stack'); } },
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

/**
 * A small folder drawn in `shape` (gallery.css, by its data-shape: its back, its tab, its front), as the
 * settings and the thumbnail editor (067) show each shape beside its name.
 */
export function folderShapeIcon(shape: FolderShape, doc: Document = document): HTMLElement {
  const icon = doc.createElement('span');
  icon.className = 'palette-shape-icon';
  icon.dataset.shape = shape;
  icon.setAttribute('aria-hidden', 'true');
  icon.append(doc.createElement('span'));
  return icon;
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
