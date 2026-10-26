// The order tiles are shown in. Sorting only changes the view: Chrome's bookmark order stays as it is.

export type SortOrder = 'bookmark' | 'name' | 'recent' | 'shuffle';

export const SORT_ORDERS: readonly { value: SortOrder; label: string }[] = [
  { value: 'bookmark', label: '북마크 순서' },
  { value: 'name', label: '이름' },
  { value: 'recent', label: '최근 추가' },
  { value: 'shuffle', label: '섞기' },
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
 * integer value, so 1.5 comes before 1.10), newest first, or by each id's random rank
 * (`shuffleRank`, kept by the caller so a redraw does not reshuffle). Ties keep Chrome's order.
 */
export function sortEntries<T>(
  entries: readonly T[],
  keyOf: (entry: T) => SortKey,
  order: SortOrder,
  shuffleRank: (id: string) => number,
): T[] {
  if (order === 'bookmark') return [...entries];
  const keyed = entries.map((entry, index) => ({ entry, index, key: keyOf(entry) }));
  const compare = {
    name: (a: SortKey, b: SortKey) => collator.compare(a.name, b.name),
    recent: (a: SortKey, b: SortKey) => b.added - a.added,
    shuffle: (a: SortKey, b: SortKey) => shuffleRank(a.id) - shuffleRank(b.id),
  }[order];
  keyed.sort((a, b) => Number(b.key.folder) - Number(a.key.folder) || compare(a.key, b.key) || a.index - b.index);
  return keyed.map(({ entry }) => entry);
}
