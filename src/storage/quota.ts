// Whether an item fits in what is left of chrome.storage.sync (079: one check for the stores that keep an
// item of their own there: thumbnail-store.ts, folder-look-store.ts, folder-color-store.ts). The tag
// document (metadata-store.ts) and an import (backup.ts) write many items at once, and check the whole of them.
import { MAX_ITEMS, QUOTA_BYTES, QUOTA_BYTES_PER_ITEM, itemBytes } from './codec';

/**
 * Items of storage.sync kept free for the tag document (codec.ts: the manifest and up to 13
 * chunks fill the 100 KB quota), so what else is kept there never takes the items tags need.
 */
export const TAG_ITEMS_RESERVED = 16;

/** From this share of its bytes or its items on, storage.sync is said to be nearly full. */
export const NEAR_LIMIT_RATIO = 0.9;

/**
 * How full storage.sync is with `bytes` and `items` in it, as shares of what it takes (080: of the items,
 * those besides the ones kept free for the tags, past which nothing new of the others' fits).
 */
export function fullness({ bytes, items }: { bytes: number; items: number }): { bytes: number; items: number } {
  return { bytes: bytes / QUOTA_BYTES, items: items / (MAX_ITEMS - TAG_ITEMS_RESERVED) };
}

/** The parts of chrome.storage.sync the check asks (a fake implements them in unit tests). */
interface MeasuredArea {
  get(keys: null): Promise<Record<string, unknown>>;
  getBytesInUse(keys?: string | string[] | null): Promise<number>;
}

/**
 * Whether `value` fits as `item`, in place of what the item holds now: in an item's own limit and in the
 * bytes left, and (`isNew`: there is no such item yet) with TAG_ITEMS_RESERVED items still free for the tags.
 */
export async function fitsInSync(area: MeasuredArea, item: string, value: unknown, isNew: boolean): Promise<boolean> {
  const otherBytes = (await area.getBytesInUse(null)) - (await area.getBytesInUse(item));
  const bytes = itemBytes(item, value);
  if (bytes > QUOTA_BYTES_PER_ITEM || otherBytes + bytes > QUOTA_BYTES) return false;
  return !isNew || Object.keys(await area.get(null)).length + 1 <= MAX_ITEMS - TAG_ITEMS_RESERVED;
}
