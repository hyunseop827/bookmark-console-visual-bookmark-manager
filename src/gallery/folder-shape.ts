// The folder shape (064; 067: each folder's own; 069: only each folder's own, chosen in its 폴더 설정).
// How a folder is drawn: its tile, its paper inside another folder, the dock's picture of it and its
// window's icon. A folder without one of its own is drawn in 기본 (the settings no longer choose one
// for every folder; 초기화 of the thumbnails takes every folder's own away). Each folder's picture
// carries the shape it is drawn in as data-shape, which the style sheet draws it by (no OS icon, font
// or picture file, so it looks the same everywhere).
// 069 kept 기본 and 카드 (067's 겹친 카드, now one bookmark's picture on each card) and put five shapes
// of their own in place of 상자 and 바인더; 074 kept 기본, 카드, 격자 and 캡슐 of them. A shape kept
// from before (RETIRED_FOLDER_SHAPES) shows as 기본.
import { t } from './i18n';

export type FolderShape = 'classic' | 'stack' | 'grid' | 'bubble';

/** The shapes, in the order 폴더 설정 lists them. 기본 is the folder as it was drawn before 064. */
export const FOLDER_SHAPES: readonly { value: FolderShape; label: string }[] = [
  { value: 'classic', get label() { return t('shape.classic'); } },
  { value: 'stack', get label() { return t('shape.stack'); } },
  { value: 'grid', get label() { return t('shape.grid'); } },
  { value: 'bubble', get label() { return t('shape.bubble'); } },
];

/**
 * The shapes this extension no longer has: 067's 상자 and 바인더 (gone in 069), 069's 필름, 클립보드
 * and 서랍 (gone in 074). A folder kept in one is drawn in 기본 (its value is not read, and goes when
 * the folder shapes are next written), and a backup's folder in one (073) is read as one in 기본.
 */
export const RETIRED_FOLDER_SHAPES: readonly string[] = ['box', 'binder', 'film', 'clipboard', 'drawer'];

/** The shape of a folder without one of its own. */
export const DEFAULT_FOLDER_SHAPE: FolderShape = 'classic';

/**
 * Where 064 to 068 kept the shape chosen for every folder on this PC (localStorage): no longer read,
 * and taken away by 초기화 of the display settings (reset.ts).
 */
export const FOLDER_SHAPE_KEY = 'gallery.folderShape';

export function isFolderShape(value: unknown): value is FolderShape {
  return FOLDER_SHAPES.some((shape) => shape.value === value);
}

/** Whether `value` is a shape this extension no longer has (RETIRED_FOLDER_SHAPES): drawn in 기본. */
export function isRetiredFolderShape(value: unknown): boolean {
  return typeof value === 'string' && RETIRED_FOLDER_SHAPES.includes(value);
}

/**
 * How many of a folder's first items its picture shows in `shape` (render.ts), and whether the rest of
 * its places are filled with empty ones in its color (069: 카드's cards, 격자's cells, 캡슐's circles),
 * so a folder with fewer items keeps its shape.
 */
export function shapeSlots(shape: FolderShape | undefined): { count: number; fill: boolean } {
  switch (shape) {
    case 'grid':
      return { count: 4, fill: true };
    case 'stack':
    case 'bubble':
      return { count: 3, fill: true };
    default:
      return { count: 3, fill: false };
  }
}

/**
 * A small folder drawn in `shape` (styles/icons.css, by its data-shape), as 폴더 설정 shows each shape
 * beside its name.
 */
export function folderShapeIcon(shape: FolderShape, doc: Document = document): HTMLElement {
  const icon = doc.createElement('span');
  icon.className = 'folder-shape-icon';
  icon.dataset.shape = shape;
  icon.setAttribute('aria-hidden', 'true');
  icon.append(doc.createElement('span'));
  return icon;
}
