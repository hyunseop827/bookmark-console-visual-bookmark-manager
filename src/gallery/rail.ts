// The rail under the header: categories of the gallery (전체, 폴더, 최근 추가, and two for tidying up:
// 태그 없음 and 중복), then the tags
// as a wheel that shows a few at a time and turns to show the others. The functions here only
// decide; the gallery draws the rail and the tiles of a category.

export type Category = 'all' | 'folders' | 'recent' | 'untagged' | 'duplicates';

/** The categories, in the order the rail lists them. */
export const CATEGORIES: readonly { value: Category; label: string; crumb: string; title: string; empty: string }[] = [
  { value: 'all', label: '전체', crumb: '라이브러리', title: '전체 북마크', empty: '북마크가 없습니다.' },
  { value: 'folders', label: '폴더', crumb: '라이브러리', title: '폴더', empty: '폴더가 없습니다.' },
  { value: 'recent', label: '최근 추가', crumb: '라이브러리', title: '최근 추가', empty: '북마크가 없습니다.' },
  { value: 'untagged', label: '태그 없음', crumb: '정리', title: '태그 없는 북마크', empty: '모든 북마크에 태그가 있습니다.' },
  { value: 'duplicates', label: '중복', crumb: '정리', title: '중복된 북마크', empty: '중복된 북마크가 없습니다.' },
];

/** How many tags the wheel shows at once. */
export const WHEEL_SIZE = 4;

/** How many bookmarks 최근 추가 shows, newest first. */
export const RECENT_COUNT = 30;

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.some((category) => category.value === value);
}

/**
 * The tags the wheel shows, as indexes into the `count` tags, from `start` on and round (the wheel
 * turns): every tag when there are no more than `size`.
 */
export function wheelWindow(count: number, start: number, size = WHEEL_SIZE): number[] {
  if (count <= size) return Array.from({ length: count }, (_, index) => index);
  const first = ((Math.trunc(start) % count) + count) % count;
  return Array.from({ length: size }, (_, offset) => (first + offset) % count);
}

/**
 * The wheel's start after turning it by `steps` (one tag per step, round). With no more than `size`
 * tags the wheel does not turn.
 */
export function turnWheel(count: number, start: number, steps: number, size = WHEEL_SIZE): number {
  if (count <= size) return 0;
  return (((Math.trunc(start) + Math.trunc(steps)) % count) + count) % count;
}

/**
 * The wheel's start that shows tag `index`: unchanged when it is shown, else turned the shorter way
 * so that it comes in at the near end.
 */
export function startShowing(count: number, start: number, index: number, size = WHEEL_SIZE): number {
  if (count <= size || index < 0 || index >= count) return turnWheel(count, start, 0, size);
  const shown = wheelWindow(count, start, size);
  if (shown.includes(index)) return turnWheel(count, start, 0, size);
  const first = shown[0]!;
  const forward = (index - (first + size - 1) + count) % count; // steps to bring it in at the end
  const backward = (first - index + count) % count; // steps to bring it in at the start
  return forward <= backward ? turnWheel(count, first, forward, size) : turnWheel(count, first, -backward, size);
}

/**
 * The entries whose key (the page, url-key.ts) another entry shares, each page's together in the
 * order its first one comes, and in their own order within it.
 */
export function duplicatesOf<T>(entries: readonly T[], keyOf: (entry: T) => string | undefined): T[] {
  const groups = new Map<string, T[]>();
  for (const entry of entries) {
    const key = keyOf(entry);
    if (key === undefined) continue;
    const group = groups.get(key);
    if (group) group.push(entry);
    else groups.set(key, [entry]);
  }
  return [...groups.values()].filter((group) => group.length > 1).flat();
}

/** The newest `limit` of `entries` by when they were added (newest first; equal times keep their order). */
export function newestFirst<T>(entries: readonly T[], addedOf: (entry: T) => number, limit = RECENT_COUNT): T[] {
  return entries
    .map((entry, index) => ({ entry, index, added: addedOf(entry) }))
    .sort((a, b) => b.added - a.added || a.index - b.index)
    .slice(0, Math.max(0, limit))
    .map(({ entry }) => entry);
}
