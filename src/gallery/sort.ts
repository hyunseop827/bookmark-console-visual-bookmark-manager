// The order tiles are shown in. Sorting only changes the view: Chrome's bookmark order stays as it is.
import { t } from './i18n';

export type SortOrder = 'bookmark' | 'name' | 'recent';

/** Where this PC keeps the order chosen (localStorage of the gallery page). */
export const SORT_KEY = 'gallery.sort';

export const SORT_ORDERS: readonly { value: SortOrder; label: string }[] = [
  { value: 'bookmark', get label() { return t('sort.bookmark'); } },
  { value: 'name', get label() { return t('sort.name'); } },
  { value: 'recent', get label() { return t('sort.recent'); } },
];

export function isSortOrder(value: unknown): value is SortOrder {
  return SORT_ORDERS.some((order) => order.value === value);
}

/** What a tile is sorted by. */
export interface SortKey {
  id: string;
  folder: boolean;
  /** The name shown on the tile. */
  name: string;
  /** When it was added to Chrome (ms since 1970), 0 when unknown. */
  added: number;
}

const collator = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' });

/**
 * `entries` in `order`. Chrome's order (`bookmark`) leaves them as they are. The other orders put
 * folders before bookmarks and sort each group: by name (Korean collation; runs of digits by their
 * integer value, so 1.5 comes before 1.10) or newest first. Ties keep Chrome's order. (섞기 went
 * in 051.)
 */
export function sortEntries<T>(entries: readonly T[], keyOf: (entry: T) => SortKey, order: SortOrder): T[] {
  if (order === 'bookmark') return [...entries];
  const keyed = entries.map((entry, index) => ({ entry, index, key: keyOf(entry) }));
  const compare = {
    name: (a: SortKey, b: SortKey) => collator.compare(a.name, b.name),
    recent: (a: SortKey, b: SortKey) => b.added - a.added,
  }[order];
  keyed.sort((a, b) => Number(b.key.folder) - Number(a.key.folder) || compare(a.key, b.key) || a.index - b.index);
  return keyed.map(({ entry }) => entry);
}
