// The tags of the bookmarks as the gallery lists them (078): spellings that differ only in letter case
// (AI, ai) are one tag (metadata-store.ts tagKey), named by the spelling used most and counted by
// bookmark. The rail, the tag editor's suggestions and the tag view take them from here, with how big
// a tag shows (tagTier), their orders (sortGroups, and the tag view's kept on this PC: TAG_SORT_KEY)
// and which ones a search shows (matchesTagQuery).
// Tags are grouped on screen only: each key keeps its spelling as stored until the tag is renamed
// (metadata-store.ts renameTag).
import { tagKey } from '../storage/metadata-store';
import type { BookmarkItem } from './bookmarks';
import { t } from './i18n';
import { parseSearch } from './search';

/** Tags used as often, and tags in the name order, go by name Latin first, whatever the page's or browser's language (053). */
export const TAG_TIE_LOCALE = 'en';
const collator = new Intl.Collator(TAG_TIE_LOCALE);

/** Most sizes tags show in, in the tag view (tagTier). */
export const TAG_TIERS = 5;

/** A folder that holds bookmarks with a tag, and how many of them. */
export interface TagFolder {
  id: string;
  count: number;
}

/** One tag of the bookmarks: all its spellings together. */
export interface TagGroup {
  /** tagKey of the tag, which its spellings share. */
  key: string;
  /** The spelling shown: the one most bookmarks have (on a tie, the first by name, TAG_TIE_LOCALE). */
  name: string;
  /** Every spelling the bookmarks have, as `name` is chosen: the most used first. */
  spellings: string[];
  /** The bookmarks with the tag, in any spelling: bookmarks of the same page each count, as on the rail. */
  count: number;
  /** Their ids, in the order of the bookmarks given. */
  bookmarkIds: string[];
  /**
   * The folders they are in, each with how many of them: the one holding most first (the tag view shows
   * the first few at once), on a tie in the order their first bookmark comes.
   */
  folders: TagFolder[];
}

/** Orders of tags (sortGroups): most used first, or by name. */
export type TagOrder = 'count' | 'name';

/** Where this PC keeps the order the tag view lists the tags in (078, localStorage of the gallery page). */
export const TAG_SORT_KEY = 'gallery.tagSort';

/** The tag view's orders, as its menu lists them: most used first (the first, kept when none is chosen) or by name. */
export const TAG_ORDERS: readonly { value: TagOrder; label: string }[] = [
  { value: 'count', get label() { return t('tagSort.count'); } },
  { value: 'name', get label() { return t('tagSort.name'); } },
];

export function isTagOrder(value: unknown): value is TagOrder {
  return TAG_ORDERS.some((order) => order.value === value);
}

/** Names in TAG_TIE_LOCALE's order; ones it sees as equal by their code units, so every PC orders them the same. */
function compareNames(a: string, b: string): number {
  return collator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);
}

/**
 * The tags of `items` (tagsOf gives each one's tags), one group for all the spellings of a tag
 * (tagKey), in the order each tag first comes; sortGroups orders them. One pass over the bookmarks.
 */
export function tagGroups<T extends Pick<BookmarkItem, 'id' | 'parentId'>>(items: readonly T[], tagsOf: (item: T) => readonly string[]): TagGroup[] {
  interface Gathered {
    key: string;
    /** Bookmarks per spelling. */
    uses: Map<string, number>;
    ids: string[];
    /** Bookmarks per folder. */
    folders: Map<string, number>;
    /** The last bookmark counted, so that a bookmark counts once, whatever spellings it has. */
    last: T | undefined;
  }
  // tagKey cleans its tag: worked out once for each spelling, not for every bookmark that has it.
  const keys = new Map<string, string>();
  const gathered = new Map<string, Gathered>();
  for (const item of items) {
    for (const tag of tagsOf(item)) {
      let key = keys.get(tag);
      if (key === undefined) {
        key = tagKey(tag);
        keys.set(tag, key);
      }
      if (key === '') continue;
      let group = gathered.get(key);
      if (!group) {
        group = { key, uses: new Map(), ids: [], folders: new Map(), last: undefined };
        gathered.set(key, group);
      }
      if (group.last === item) continue;
      group.last = item;
      group.uses.set(tag, (group.uses.get(tag) ?? 0) + 1);
      group.ids.push(item.id);
      group.folders.set(item.parentId, (group.folders.get(item.parentId) ?? 0) + 1);
    }
  }
  return [...gathered.values()].map(({ key, uses, ids, folders }) => {
    const spellings = [...uses].sort(([a, m], [b, n]) => n - m || compareNames(a, b)).map(([spelling]) => spelling);
    return {
      key,
      name: spellings[0]!,
      spellings,
      count: ids.length,
      bookmarkIds: ids,
      // Stable: folders holding as many keep the order their first bookmark comes in.
      folders: [...folders].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count),
    };
  });
}

/** `groups` in `order`: most used first (by name among equals), or by name; a new list. */
export function sortGroups(groups: readonly TagGroup[], order: TagOrder): TagGroup[] {
  const byName = (a: TagGroup, b: TagGroup) => compareNames(a.name, b.name);
  return [...groups].sort(order === 'count' ? (a, b) => b.count - a.count || byName(a, b) : byName);
}

/**
 * How big a tag used by `count` bookmarks shows in the tag view (078), from 1 to TAG_TIERS at most,
 * among tags used by `least` to `most` bookmarks (every tag's, whatever a search shows). On a log
 * scale, as a few tags are used a lot and most a little; with fewer tiers when the counts are close
 * (1 + ceil(log2(most / least))), so that only the few top tags show big. All 1 when the counts are
 * all the same.
 */
export function tagTier(count: number, least: number, most: number): number {
  if (!(least > 0) || !(most > least)) return 1;
  const tiers = Math.min(TAG_TIERS, 1 + Math.ceil(Math.log2(most / least)));
  const at = Math.log(count / least) / Math.log(most / least);
  return Math.min(tiers, Math.max(1, 1 + Math.round(at * (tiers - 1))));
}

/**
 * True when every word of `query` is part of the tag's name (078: the tag view's search), as search
 * reads words (search.ts parseSearch): letter case and "#" in front do not matter. An empty query
 * matches every tag.
 */
export function matchesTagQuery(group: Pick<TagGroup, 'key'>, query: string): boolean {
  return parseSearch(query).every((term) => group.key.includes(term.text));
}
