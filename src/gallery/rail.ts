// What the outer list shows and the rail above it. The scopes are chosen in 보여 줄 것 (078), the switch
// right of the search pill: 전체 is the bookmark bar (every bookmark while searching), 북마크 every
// bookmark on its own however deep in folders, 폴더 every folder, 태그 the tags. 북마크 has a filter
// with two views for tidying up: 태그 없음 and 중복 (the duplicate check, 062: each page's bookmarks
// under a header that names the page, with one kept and the others deleted on request). They were the
// rail's categories until 059, then the search pill's menu until 078; the views other than 전체 list
// tiles from all over, searched within. The rail is the tags, as a wheel that shows a few at a time and
// turns to show the others. The functions here only decide; the gallery draws the switch, the rail and
// the tiles.
import { normalizeUrl } from '../storage/url-key';
import { t } from './i18n';
import { hostToUnicode } from './punycode';

export type Category = 'all' | 'bookmarks' | 'folders' | 'tags' | 'untagged' | 'duplicates';

/** Every scope: its name (in the switch, and before the words searched), its heading, and what it says with nothing to show. */
export const CATEGORIES: readonly { value: Category; label: string; title: string; empty: string }[] = [
  { value: 'all', get label() { return t('category.all'); }, get title() { return t('category.allTitle'); }, get empty() { return t('empty.none'); } },
  { value: 'bookmarks', get label() { return t('category.bookmarks'); }, get title() { return t('category.bookmarks'); }, get empty() { return t('empty.none'); } },
  { value: 'folders', get label() { return t('category.folders'); }, get title() { return t('category.folders'); }, get empty() { return t('category.foldersEmpty'); } },
  { value: 'tags', get label() { return t('category.tags'); }, get title() { return t('category.tags'); }, get empty() { return t('category.tagsEmpty'); } },
  { value: 'untagged', get label() { return t('category.untagged'); }, get title() { return t('category.untaggedTitle'); }, get empty() { return t('category.untaggedEmpty'); } },
  { value: 'duplicates', get label() { return t('category.duplicates'); }, get title() { return t('category.duplicatesTitle'); }, get empty() { return t('category.duplicatesEmpty'); } },
];

/** The choices of 보여 줄 것 (078), in its order. */
export const SHOW_CHOICES: readonly Category[] = ['all', 'bookmarks', 'folders', 'tags'];

/** 북마크's filter (078): every bookmark, those without tags, the copies; each with its name there. */
export const BOOKMARK_FILTERS: readonly { value: Category; label: string }[] = [
  { value: 'bookmarks', get label() { return t('filter.all'); } },
  { value: 'untagged', get label() { return t('category.untagged'); } },
  { value: 'duplicates', get label() { return t('category.duplicates'); } },
];

/** The choice of 보여 줄 것 that shows as pressed for `scope`: 북마크 for its filter's views (078). */
export function shownChoice(scope: Category): Category {
  return BOOKMARK_FILTERS.some((filter) => filter.value === scope) ? 'bookmarks' : scope;
}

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

/** The entries of one page (url-key.ts) that another entry shares (062): the page's key, and its entries. */
export interface DuplicateGroup<T> {
  key: string;
  entries: T[];
}

/**
 * The pages more than one entry has (062: 중복 shows each under a header of its own), in the order
 * each page's first entry comes, each with its entries in their own order. Entries without a key are
 * left out.
 */
export function duplicateGroups<T>(entries: readonly T[], keyOf: (entry: T) => string | undefined): DuplicateGroup<T>[] {
  const groups = new Map<string, T[]>();
  for (const entry of entries) {
    const key = keyOf(entry);
    if (key === undefined) continue;
    const group = groups.get(key);
    if (group) group.push(entry);
    else groups.set(key, [entry]);
  }
  return [...groups].filter(([, group]) => group.length > 1).map(([key, group]) => ({ key, entries: group }));
}

/**
 * The entries whose key (the page, url-key.ts) another entry shares, each page's together in the
 * order its first one comes, and in their own order within it.
 */
export function duplicatesOf<T>(entries: readonly T[], keyOf: (entry: T) => string | undefined): T[] {
  return duplicateGroups(entries, keyOf).flatMap((group) => group.entries);
}

/**
 * What 하나만 남기기 does to the bookmarks of one page (062), given in Chrome's order (the bookmark bar
 * first): it keeps the first one that cannot be changed (managed by an administrator, which cannot be
 * deleted anyway), else the first one, and deletes the others that can be changed.
 */
export function keepOne<T extends { editable: boolean }>(entries: readonly T[]): { keep: T | undefined; remove: T[] } {
  const keep = entries.find((entry) => !entry.editable) ?? entries[0];
  return { keep, remove: entries.filter((entry) => entry !== keep && entry.editable) };
}

/** What normalizeUrl gives a YouTube video: "youtube:" and its id. */
const YOUTUBE_PAGE = 'youtube:';

/** An http(s) address as normalizeUrl gives it: its scheme, its user info and host (and port), the rest. */
const WEB_PAGE = /^(https?:\/\/)([^/?]*)(.*)$/;

/** A run of percent-escapes. */
const ESCAPES = /(?:%[0-9A-Fa-f]{2})+/g;

/** A character an escape is shown as: a letter, mark or digit that shows (Hangul in a path, …). */
const SHOWN_AS_IS = /^[\p{L}\p{M}\p{N}]$/u;
const INVISIBLE = /\p{Default_Ignorable_Code_Point}/u;

/**
 * `text` with the percent-escapes of letters shown as the letters ("/w/%EB%8C%80" → "/w/대"). Spaces,
 * "/", "?", "&" and the like stay escaped, so the address still reads as it is; escapes that are not
 * UTF-8 stay as they are.
 */
function showLetters(text: string): string {
  return text.replace(ESCAPES, (run) => {
    let decoded: string;
    try {
      decoded = decodeURIComponent(run);
    } catch {
      return run;
    }
    return [...decoded].map((char) => (SHOWN_AS_IS.test(char) && !INVISIBLE.test(char) ? char : encodeURIComponent(char))).join('');
  });
}

/**
 * The page bookmarks of 중복 share (062), as their header names it: the address they were compared by
 * (normalizeUrl), without "https://" (an "http://" one keeps it, as http and https are told apart),
 * written to be read: an international host in its own letters (hostToUnicode, as the tiles show it)
 * and escaped letters in the path and query as the letters. A YouTube video is "YouTube 영상 · <id>".
 */
export function pageLabel(url: string): string {
  const page = normalizeUrl(url);
  if (page.startsWith(YOUTUBE_PAGE)) return t('dup.youtube', { id: page.slice(YOUTUBE_PAGE.length) });
  const web = WEB_PAGE.exec(page);
  if (!web) return page;
  const [, scheme = '', authority = '', rest = ''] = web;
  const at = authority.lastIndexOf('@') + 1;
  const address = `${authority.slice(0, at)}${hostToUnicode(authority.slice(at))}${showLetters(rest)}`;
  return scheme === 'https://' ? address : `${scheme}${address}`;
}
