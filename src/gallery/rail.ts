// The rail under the header: categories of the gallery (전체, 폴더, 유튜브, 최근 추가), then the tags
// as a wheel that shows a few at a time and turns to show the others. The functions here only
// decide; the gallery draws the rail and the tiles of a category.

export type Category = 'all' | 'folders' | 'youtube' | 'recent';

/** The categories, in the order the rail lists them. */
export const CATEGORIES: readonly { value: Category; label: string; crumb: string; title: string }[] = [
  { value: 'all', label: '전체', crumb: '라이브러리', title: '전체 북마크' },
  { value: 'folders', label: '폴더', crumb: '라이브러리', title: '폴더' },
  { value: 'youtube', label: '유튜브', crumb: '라이브러리', title: '유튜브' },
  { value: 'recent', label: '최근 추가', crumb: '라이브러리', title: '최근 추가' },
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

/** The newest `limit` of `entries` by when they were added (newest first; equal times keep their order). */
export function newestFirst<T>(entries: readonly T[], addedOf: (entry: T) => number, limit = RECENT_COUNT): T[] {
  return entries
    .map((entry, index) => ({ entry, index, added: addedOf(entry) }))
    .sort((a, b) => b.added - a.added || a.index - b.index)
    .slice(0, Math.max(0, limit))
    .map(({ entry }) => entry);
}
