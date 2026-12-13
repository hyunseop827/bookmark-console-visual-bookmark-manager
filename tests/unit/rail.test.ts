import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../../src/gallery/i18n';
import {
  BOOKMARK_FILTERS,
  CATEGORIES,
  SHOW_CHOICES,
  duplicateGroups,
  duplicatesOf,
  isCategory,
  keepOne,
  pageLabel,
  shownChoice,
  startShowing,
  turnWheel,
  wheelWindow,
} from '../../src/gallery/rail';

describe('categories', () => {
  it('are 전체, 북마크, 폴더, 태그, 태그 없음, 중복 (최근 추가 went in 050; 북마크 and 태그 came in 078)', () => {
    expect(CATEGORIES.map((entry) => entry.label)).toEqual(['전체', '북마크', '폴더', '태그', '태그 없음', '중복']);
    expect(CATEGORIES.map((entry) => entry.title)).toEqual(['전체 북마크', '북마크', '폴더', '태그', '태그 없는 북마크', '중복된 북마크']);
    for (const value of ['all', 'bookmarks', 'folders', 'tags', 'untagged', 'duplicates']) expect(isCategory(value)).toBe(true);
    expect(isCategory('recent')).toBe(false);
    // 040's 유튜브 is gone.
    for (const value of ['', 'All', 'bookmark', 'youtube', null, undefined]) expect(isCategory(value)).toBe(false);
  });

  it('show 전체, 북마크, 폴더 and 태그 in 보여 줄 것, and 북마크’s filter 모두, 태그 없음 and 중복 (078)', () => {
    expect(SHOW_CHOICES).toEqual(['all', 'bookmarks', 'folders', 'tags']);
    expect(BOOKMARK_FILTERS.map((filter) => [filter.value, filter.label])).toEqual([
      ['bookmarks', '모두'],
      ['untagged', '태그 없음'],
      ['duplicates', '중복'],
    ]);
    // Every view is a scope, and 보여 줄 것 shows 북마크 for its filter's.
    for (const value of [...SHOW_CHOICES, ...BOOKMARK_FILTERS.map((filter) => filter.value)]) expect(isCategory(value)).toBe(true);
    expect(CATEGORIES.map((entry) => shownChoice(entry.value))).toEqual(['all', 'bookmarks', 'folders', 'tags', 'bookmarks', 'bookmarks']);
  });
});

describe('the tag wheel', () => {
  it('shows every tag when there are four or fewer, and does not turn', () => {
    expect(wheelWindow(3, 0)).toEqual([0, 1, 2]);
    expect(wheelWindow(4, 2)).toEqual([0, 1, 2, 3]);
    expect(wheelWindow(0, 0)).toEqual([]);
    expect(turnWheel(4, 0, 1)).toBe(0);
  });

  it('shows four at a time from its start, round', () => {
    expect(wheelWindow(6, 0)).toEqual([0, 1, 2, 3]);
    expect(wheelWindow(6, 4)).toEqual([4, 5, 0, 1]);
    expect(wheelWindow(6, -1)).toEqual([5, 0, 1, 2]);
    expect(wheelWindow(6, 13)).toEqual([1, 2, 3, 4]);
  });

  it('turns one tag per step, either way, round', () => {
    expect(turnWheel(6, 0, 1)).toBe(1);
    expect(turnWheel(6, 0, -1)).toBe(5);
    expect(turnWheel(6, 5, 2)).toBe(1);
  });

  it('turns the shorter way to show a tag, and not at all when it is shown', () => {
    expect(startShowing(10, 0, 2)).toBe(0);
    // Just past the end: one step on.
    expect(startShowing(10, 0, 4)).toBe(1);
    // Just before the start: one step back.
    expect(startShowing(10, 0, 9)).toBe(9);
    expect(startShowing(10, 3, 0)).toBe(0);
    // Out of range or few tags: unchanged.
    expect(startShowing(10, 3, 12)).toBe(3);
    expect(startShowing(3, 0, 2)).toBe(0);
  });
});

describe('duplicatesOf', () => {
  it('keeps the entries whose page another entry shares, each page together, in order', () => {
    const entries = [
      { id: 'a1', key: 'A' },
      { id: 'b', key: 'B' },
      { id: 'c1', key: 'C' },
      { id: 'a2', key: 'A' },
      { id: 'x', key: undefined },
      { id: 'c2', key: 'C' },
      { id: 'a3', key: 'A' },
    ];
    expect(duplicatesOf(entries, (entry) => entry.key).map((entry) => entry.id)).toEqual(['a1', 'a2', 'a3', 'c1', 'c2']);
    expect(duplicatesOf([{ key: 'A' }], (entry) => entry.key)).toEqual([]);
    expect(duplicatesOf([], () => 'A')).toEqual([]);
  });
});

describe('duplicateGroups (062)', () => {
  it('gives each page more than one entry has, in the order of its first, its entries in their order', () => {
    const entries = [
      { id: 'a1', key: 'A' },
      { id: 'b', key: 'B' },
      { id: 'c1', key: 'C' },
      { id: 'a2', key: 'A' },
      { id: 'x', key: undefined },
      { id: 'c2', key: 'C' },
      { id: 'a3', key: 'A' },
    ];
    expect(duplicateGroups(entries, (entry) => entry.key).map(({ key, entries: group }) => [key, group.map((entry) => entry.id)])).toEqual([
      ['A', ['a1', 'a2', 'a3']],
      ['C', ['c1', 'c2']],
    ]);
    expect(duplicateGroups([{ key: 'A' }, { key: 'B' }], (entry) => entry.key)).toEqual([]);
    expect(duplicateGroups([], () => 'A')).toEqual([]);
  });
});

describe('keepOne (062)', () => {
  const entry = (id: string, editable = true) => ({ id, editable });
  const ids = ({ keep, remove }: { keep: { id: string } | undefined; remove: { id: string }[] }) => [keep?.id, remove.map((item) => item.id)];

  it('keeps the first (Chrome’s order) and deletes the others', () => {
    expect(ids(keepOne([entry('a'), entry('b'), entry('c')]))).toEqual(['a', ['b', 'c']]);
    expect(ids(keepOne([entry('a'), entry('b')]))).toEqual(['a', ['b']]);
  });

  it('keeps a managed one (it cannot be deleted) and never deletes one', () => {
    expect(ids(keepOne([entry('a'), entry('m', false), entry('c')]))).toEqual(['m', ['a', 'c']]);
    // Two managed: the first is kept, the other stays as well.
    expect(ids(keepOne([entry('a'), entry('m1', false), entry('m2', false)]))).toEqual(['m1', ['a']]);
    // All managed: nothing to delete.
    expect(ids(keepOne([entry('m1', false), entry('m2', false)]))).toEqual(['m1', []]);
    expect(ids(keepOne([]))).toEqual([undefined, []]);
  });
});

describe('pageLabel (062)', () => {
  afterEach(() => setLang('ko'));

  it('names a page by the address compared, without https://', () => {
    expect(pageLabel('https://www.a.example/?utm_source=x')).toBe('a.example');
    expect(pageLabel('https://a.example/path/?b=2&a=1#top')).toBe('a.example/path/?a=1&b=2');
    // http is told apart from https, so it shows.
    expect(pageLabel('http://a.example/')).toBe('http://a.example');
    expect(pageLabel('chrome://settings')).toBe('chrome://settings');
  });

  it('shows an international host and escaped letters as they are written, other escapes as they are', () => {
    // As the tiles show the host (hostToUnicode), and Hangul in the path as Hangul.
    expect(pageLabel('https://www.한국.example/')).toBe('한국.example');
    expect(pageLabel('https://namu.wiki/w/%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD')).toBe('namu.wiki/w/대한민국');
    expect(pageLabel('https://namu.wiki/w/대한민국#개요')).toBe('namu.wiki/w/대한민국');
    expect(pageLabel('https://a.example/검색?q=%ED%95%9C+%EA%B8%80')).toBe('a.example/검색?q=한+글');
    // A space, a "/" or a bidi control stays escaped; so does an escape that is not UTF-8.
    expect(pageLabel('https://a.example/%EB%8C%80%20%ED%95%9C')).toBe('a.example/대%20한');
    expect(pageLabel('https://a.example/a%2Fb')).toBe('a.example/a%2Fb');
    expect(pageLabel('https://a.example/%E2%80%AEtxt')).toBe('a.example/%E2%80%AEtxt');
    expect(pageLabel('https://a.example/%FF')).toBe('a.example/%FF');
    // A look-alike host stays in Punycode (hostToUnicode); user info and the port stay.
    expect(pageLabel('https://xn--pple-43d.example/')).toBe('xn--pple-43d.example');
    expect(pageLabel('http://me@한국.example:8080/')).toBe('http://me@한국.example:8080');
  });

  it('names a YouTube video by its id, in the page’s language', () => {
    expect(pageLabel('https://www.youtube.com/watch?v=aaaaaaaaaaa&t=10')).toBe('YouTube 영상 · aaaaaaaaaaa');
    expect(pageLabel('https://youtu.be/aaaaaaaaaaa')).toBe('YouTube 영상 · aaaaaaaaaaa');
    setLang('en');
    expect(pageLabel('https://youtu.be/aaaaaaaaaaa')).toBe('YouTube video · aaaaaaaaaaa');
  });
});
