// Folder colors (057): a folder tile (and its window's icon) can take one of a few colors instead of
// the one its name gives. Folders have no address to key them by, and their ids differ from PC to
// PC, so a color is kept by the folder's place: its top-level folder (the bookmark bar, other
// bookmarks...) and the names below it, hashed (folderKey). When a folder is renamed or moved, its
// color follows it (colorMoves: by the ids this PC saw it under before), and so do its text and image
// (064, kept under the same key in folder-look-store.ts).
import { topPlace } from './bookmarks';
import { t } from './i18n';

type BookmarkNode = chrome.bookmarks.BookmarkTreeNode;

export type FolderColor = 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'pink';

/** The colors, in the order the picker shows them (after 기본, the folder's own), with their hue. */
export const FOLDER_COLORS: readonly { value: FolderColor; hue: number; label: string }[] = [
  { value: 'red', hue: 2, get label() { return t('color.red'); } },
  { value: 'orange', hue: 26, get label() { return t('color.orange'); } },
  { value: 'yellow', hue: 46, get label() { return t('color.yellow'); } },
  { value: 'green', hue: 140, get label() { return t('color.green'); } },
  { value: 'teal', hue: 180, get label() { return t('color.teal'); } },
  { value: 'blue', hue: 214, get label() { return t('color.blue'); } },
  { value: 'purple', hue: 268, get label() { return t('color.purple'); } },
  { value: 'pink', hue: 322, get label() { return t('color.pink'); } },
];

export function isFolderColor(value: unknown): value is FolderColor {
  return FOLDER_COLORS.some((color) => color.value === value);
}

/** The hue of `color`. */
export function hueOf(color: FolderColor): number {
  return FOLDER_COLORS.find((entry) => entry.value === color)!.hue;
}

/** A short fixed-length name for `text` (FNV-1a, 32 bits, as 8 hex digits). */
export function hashText(text: string): string {
  let hash = 0x811c9dc5;
  for (const unit of new TextEncoder().encode(text)) {
    hash ^= unit;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/**
 * The place of folder `id` from the top: where its top-level folder stands (topPlace, the same on every
 * PC, whatever its name in its language), then the names of the folders below it down to it. Undefined
 * for the root, a bookmark, or a folder not found.
 */
export function folderPlace(nodesById: ReadonlyMap<string, BookmarkNode>, id: string): string[] | undefined {
  const names: string[] = [];
  let node = nodesById.get(id);
  if (!node || node.url !== undefined || node.parentId === undefined) return undefined;
  for (;;) {
    const parent = nodesById.get(node.parentId!);
    if (!parent) return undefined;
    if (parent.parentId === undefined) {
      const top = parent.children?.find((child) => child.id === node!.id);
      return top && [topPlace(parent.children!, top), ...names];
    }
    names.unshift(node.title);
    node = parent;
  }
}

/** A folder's key (folderKey): 8 hex digits. */
export const FOLDER_KEY = /^[0-9a-f]{8}$/;

/** The key a folder's color is kept under (its place, hashed), or undefined (see folderPlace). */
export function folderKey(nodesById: ReadonlyMap<string, BookmarkNode>, id: string): string | undefined {
  const place = folderPlace(nodesById, id);
  return place === undefined ? undefined : hashText(JSON.stringify(place));
}

/** What a folder has goes from the key it was under to the one it has now; `keep`: it stays under the old one as well (colorMoves). */
export interface FolderMove {
  from: string;
  to: string;
  keep?: boolean;
}

/** Whether folders `id` and `other` are of different sets of bookmarks (080): the account's, and this device's. */
export type InOtherSet = (id: string, other: string) => boolean;

/**
 * The colors to carry over since this PC last saw its colored folders (`seen`: folder id → the key
 * its color was under): for each of them still here under another key, from the old key to the new
 * one. A color kept under the new key already stays only when another folder here has that key (a
 * folder of the same name in the same place); one left by a folder deleted since gives way. Since 064
 * the same for looks (text, image): `seen` and `hasColor` are then those of the looks' store. `keep`
 * (080): another folder of the same name in the same place is under the old key still, so the color stays
 * under it as well: one seen there before, or one of the other set of bookmarks (`inOtherSet`), which may
 * have come while the gallery was closed. One of the same set made there since takes nothing over. Come
 * back to such a folder, with the same color as is there (`same`), there is nothing to keep apart: it goes.
 */
export function colorMoves(
  seen: Readonly<Record<string, string>>,
  keysById: ReadonlyMap<string, string>,
  hasColor: (key: string) => boolean,
  same: (key: string, other: string) => boolean = () => false,
  inOtherSet: InOtherSet = () => false,
): FolderMove[] {
  const moves: FolderMove[] = [];
  const taken = new Set<string>();
  const holders = new Map<string, number>();
  for (const key of keysById.values()) holders.set(key, (holders.get(key) ?? 0) + 1);
  const stays = (id: string, key: string) => [...keysById].some(([other, now]) => now === key && (seen[other] === key || inOtherSet(id, other)));
  for (const [id, from] of Object.entries(seen)) {
    const to = keysById.get(id);
    if (to === undefined || to === from || !hasColor(from) || taken.has(to)) continue;
    if (hasColor(to) && (holders.get(to) ?? 0) > 1 && !same(from, to)) continue;
    taken.add(to);
    moves.push({ from, to, ...(stays(id, from) && { keep: true }) });
  }
  return moves;
}
