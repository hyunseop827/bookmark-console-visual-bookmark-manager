import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../../src/gallery/i18n';
import { SETTINGS_KEYS, resetSettings } from '../../src/gallery/reset';
import { TAG_ORDERS, TAG_SORT_KEY, TAG_TIERS, TAG_TIE_LOCALE, isTagOrder, matchesTagQuery, sortGroups, tagGroups, tagTier } from '../../src/gallery/tag-index';

interface Item {
  id: string;
  parentId: string;
  tags: string[];
}

function item(id: string, parentId: string, ...tags: string[]): Item {
  return { id, parentId, tags };
}

function groupsOf(items: Item[]) {
  return tagGroups(items, (entry) => entry.tags);
}

describe('tagGroups (078)', () => {
  it('makes one tag of spellings that differ only in letter case, counting the bookmarks of both', () => {
    expect(groupsOf([item('1', 'f1', 'AI', '재즈'), item('2', 'f1', 'ai'), item('3', 'f2', 'AI'), item('4', 'f2', 'jazz')])).toEqual([
      { key: 'ai', name: 'AI', spellings: ['AI', 'ai'], count: 3, bookmarkIds: ['1', '2', '3'], folders: [{ id: 'f1', count: 2 }, { id: 'f2', count: 1 }] },
      { key: '재즈', name: '재즈', spellings: ['재즈'], count: 1, bookmarkIds: ['1'], folders: [{ id: 'f1', count: 1 }] },
      { key: 'jazz', name: 'jazz', spellings: ['jazz'], count: 1, bookmarkIds: ['4'], folders: [{ id: 'f2', count: 1 }] },
    ]);
  });

  it('names a tag by the spelling most bookmarks have, whatever its order or case', () => {
    const [group] = groupsOf([item('1', 'f', 'lofi'), item('2', 'f', 'LoFi'), item('3', 'f', 'LoFi'), item('4', 'f', 'LOFI')]);
    expect(group?.name).toBe('LoFi');
    expect(group?.spellings[0]).toBe('LoFi');
    expect(group?.count).toBe(4);
  });

  it('names a tag used as often in two spellings by the one first by name, as on every PC', () => {
    const first = ['ai', 'AI'].sort(new Intl.Collator(TAG_TIE_LOCALE).compare)[0];
    expect(groupsOf([item('1', 'f', 'AI'), item('2', 'f', 'ai')])[0]?.name).toBe(first);
    expect(groupsOf([item('1', 'f', 'ai'), item('2', 'f', 'AI')])[0]?.name).toBe(first);
  });

  it('counts each bookmark of a page whose tags it shares, as the rail does, and a bookmark once', () => {
    const shared = ['명곡'];
    const [group] = tagGroups([item('1', 'f1'), item('2', 'f2'), item('3', 'f2')], () => shared);
    expect(group).toMatchObject({ count: 3, bookmarkIds: ['1', '2', '3'], folders: [{ id: 'f2', count: 2 }, { id: 'f1', count: 1 }] });
    // Two spellings on one bookmark (no store keeps that) count it once.
    expect(groupsOf([item('1', 'f', 'AI', 'ai')])[0]).toMatchObject({ count: 1, spellings: ['AI'] });
  });

  it('lists the folders holding most of a tag’s bookmarks first, then in the order their first bookmark comes', () => {
    const [group] = groupsOf([
      item('1', 'bar', 'AI'),
      item('2', 'f1', 'AI'),
      item('3', 'f2', 'AI'),
      item('4', 'f2', 'AI'),
      item('5', 'f3', 'AI'),
      item('6', 'f3', 'AI'),
      item('7', 'f4', 'AI'),
    ]);
    expect(group?.folders).toEqual([
      { id: 'f2', count: 2 },
      { id: 'f3', count: 2 },
      { id: 'bar', count: 1 },
      { id: 'f1', count: 1 },
      { id: 'f4', count: 1 },
    ]);
  });

  it('lists no tags for bookmarks without any, and leaves out blank ones', () => {
    expect(groupsOf([])).toEqual([]);
    expect(groupsOf([item('1', 'f'), item('2', 'f', ' ', '​')])).toEqual([]);
  });

  it('groups 3,000 bookmarks of five or six tags each in one go', () => {
    const names = Array.from({ length: 300 }, (_, i) => (i % 2 ? `태그${i}` : `Tag${i}`));
    const items = Array.from({ length: 3000 }, (_, i) =>
      item(`${i}`, `f${i % 40}`, ...Array.from({ length: 5 + (i % 2) }, (__, j) => names[(i * 7 + j * 31) % 300]!)),
    );
    const groups = groupsOf(items);
    expect(groups.reduce((sum, group) => sum + group.count, 0)).toBe(items.reduce((sum, entry) => sum + entry.tags.length, 0));
    for (const group of groups) expect(group.folders.reduce((sum, folder) => sum + folder.count, 0)).toBe(group.count);
  });
});

describe('sortGroups (078)', () => {
  const groups = groupsOf([item('1', 'f', 'b', 'C', '가'), item('2', 'f', 'b', 'C', '가'), item('3', 'f', 'C', 'a')]);

  it('puts the most used first, by name Latin first among equals', () => {
    expect(sortGroups(groups, 'count').map((group) => group.name)).toEqual(['C', 'b', '가', 'a']);
  });

  it('orders by name, letter case aside, Latin first', () => {
    expect(sortGroups(groups, 'name').map((group) => group.name)).toEqual(['a', 'b', 'C', '가']);
  });

  it('gives a new list, leaving the one given as it was', () => {
    const order = groups.map((group) => group.key);
    expect(sortGroups(groups, 'name')).not.toBe(groups);
    expect(groups.map((group) => group.key)).toEqual(order);
  });
});

describe('tagTier (078)', () => {
  it('is 1 for every tag when all are used as often', () => {
    expect(tagTier(1, 1, 1)).toBe(1);
    expect(tagTier(7, 7, 7)).toBe(1);
  });

  it('goes from 1 for the least used to the top for the most used, on a log scale', () => {
    expect(tagTier(1, 1, 100)).toBe(1);
    expect(tagTier(3, 1, 100)).toBe(2);
    expect(tagTier(10, 1, 100)).toBe(3);
    expect(tagTier(50, 1, 100)).toBe(4);
    expect(tagTier(100, 1, 100)).toBe(TAG_TIERS);
    let last = 1;
    for (let count = 1; count <= 100; count += 1) {
      const tier = tagTier(count, 1, 100);
      expect(tier).toBeGreaterThanOrEqual(last);
      last = tier;
    }
  });

  it('shows only the few top tags big when a few are used a lot and most a little', () => {
    // 100 tags, the one at rank r used by 100 / r bookmarks.
    const tiers = Array.from({ length: 100 }, (_, rank) => tagTier(Math.round(100 / (rank + 1)), 1, 100));
    expect(tiers.filter((tier) => tier === TAG_TIERS)).toHaveLength(1);
    expect(tiers.filter((tier) => tier >= 4)).toHaveLength(5);
    expect(tiers.filter((tier) => tier <= 2).length).toBeGreaterThan(75);
  });

  it('has fewer tiers when the counts are close: 1 + ceil(log2(most / least)), 5 at most', () => {
    expect(tagTier(2, 1, 2)).toBe(2);
    expect(tagTier(6, 3, 6)).toBe(2);
    expect(tagTier(3, 1, 3)).toBe(3);
    expect(tagTier(4, 1, 4)).toBe(3);
    expect(tagTier(5, 1, 5)).toBe(4);
    expect(tagTier(16, 1, 16)).toBe(5);
    expect(tagTier(17, 1, 17)).toBe(5);
    expect(tagTier(3000, 1, 3000)).toBe(TAG_TIERS);
  });

  it('stays between 1 and the top tier', () => {
    expect(tagTier(0, 1, 10)).toBe(1);
    expect(tagTier(50, 1, 10)).toBe(tagTier(10, 1, 10));
    expect(tagTier(5, 0, 10)).toBe(1);
  });
});

describe('matchesTagQuery (078)', () => {
  const [lofi] = groupsOf([item('1', 'f', 'Lo-Fi'), item('2', 'f', 'lo-fi')]);

  it('matches every tag with no words typed', () => {
    expect(matchesTagQuery(lofi!, '')).toBe(true);
    expect(matchesTagQuery(lofi!, '  # , ')).toBe(true);
  });

  it('matches a tag whose name holds every word typed, letter case and "#" in front aside', () => {
    expect(matchesTagQuery(lofi!, 'lo')).toBe(true);
    expect(matchesTagQuery(lofi!, '#FI')).toBe(true);
    expect(matchesTagQuery(lofi!, 'O-F')).toBe(true);
    expect(matchesTagQuery(lofi!, '#lo #fi')).toBe(true);
    expect(matchesTagQuery(lofi!, 'jazz')).toBe(false);
    expect(matchesTagQuery(lofi!, 'lo jazz')).toBe(false);
    expect(matchesTagQuery(lofi!, 'fi#')).toBe(false);
  });
});

describe('the tag view’s order (078)', () => {
  afterEach(() => setLang('ko'));

  it('offers most used first, then by name, in the page’s language, and knows only those', () => {
    expect(TAG_ORDERS.map((order) => order.value)).toEqual(['count', 'name']);
    expect(TAG_ORDERS.map((order) => order.label)).toEqual(['많이 쓴 순', '이름순']);
    setLang('en');
    expect(TAG_ORDERS.map((order) => order.label)).toEqual(['Most used', 'By name']);
    for (const { value } of TAG_ORDERS) expect(isTagOrder(value)).toBe(true);
    for (const value of [null, undefined, '', 'Count', 'bookmark', 'recent', 1]) expect(isTagOrder(value)).toBe(false);
  });

  it('is kept on this PC with the display settings, which 화면 설정 puts back', () => {
    expect(TAG_SORT_KEY).toBe('gallery.tagSort');
    expect(SETTINGS_KEYS).toContain(TAG_SORT_KEY);
    const removed: string[] = [];
    resetSettings({ removeItem: (key) => removed.push(key) });
    expect(removed).toContain('gallery.tagSort');
  });
});
