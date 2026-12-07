// The rail under the header: categories of the gallery (전체, 폴더, and two for tidying up: 태그 없음
// and 중복; 최근 추가 went in 050, the sort menu orders by it), then the tags
// as a wheel that shows a few at a time and turns to show the others. The functions here only
// decide; the gallery draws the rail and the tiles of a category.
import { t } from './i18n';

export type Category = 'all' | 'folders' | 'untagged' | 'duplicates';

/** The categories, in the order the rail lists them. */
export const CATEGORIES: readonly { value: Category; label: string; crumb: string; title: string; empty: string }[] = [
  { value: 'all', get label() { return t('category.all'); }, get crumb() { return t('section.library'); }, get title() { return t('category.allTitle'); }, get empty() { return t('empty.none'); } },
  { value: 'folders', get label() { return t('category.folders'); }, get crumb() { return t('section.library'); }, get title() { return t('category.folders'); }, get empty() { return t('category.foldersEmpty'); } },
  { value: 'untagged', get label() { return t('category.untagged'); }, get crumb() { return t('section.tidy'); }, get title() { return t('category.untaggedTitle'); }, get empty() { return t('category.untaggedEmpty'); } },
  { value: 'duplicates', get label() { return t('category.duplicates'); }, get crumb() { return t('section.tidy'); }, get title() { return t('category.duplicatesTitle'); }, get empty() { return t('category.duplicatesEmpty'); } },
];

/** How many tags the wheel shows at once. */
export const WHEEL_SIZE = 4;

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
