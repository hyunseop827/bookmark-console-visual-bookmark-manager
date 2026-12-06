import { describe, expect, it } from 'vitest';
import { isSearchMode, isTagQuery, matchesSearch, parseSearch, searchScore, type Searchable } from '../../src/gallery/search';

const bookmark = (fields: Partial<Searchable> = {}): Searchable => ({
  title: 'Lo-fi 작업 음악',
  url: 'https://music.example/%EC%9E%AC%EC%A6%88?list=1',
  host: 'music.example',
  folders: ['북마크바', '음악'],
  tags: ['힙합', 'Lo Fi', '공부용'],
  ...fields,
});

describe('parseSearch', () => {
  it('splits a query into case-insensitive terms, marking those typed with "#"', () => {
    expect(parseSearch('  #HipHop  lofi,재즈 ')).toEqual([
      { text: 'hiphop', tag: true },
      { text: 'lofi', tag: false },
      { text: '재즈', tag: false },
    ]);
    expect(parseSearch('')).toEqual([]);
    expect(parseSearch(' # , ## ')).toEqual([]);
  });
});

describe('matchesSearch in tags', () => {
  const tags = bookmark({ title: '', url: 'https://x.example/', host: 'x.example', folders: [] });

  it('matches when every term is part of some tag', () => {
    expect(matchesSearch(tags, parseSearch('힙합'), 'tags')).toBe(true);
    expect(matchesSearch(tags, parseSearch('#힙'), 'tags')).toBe(true);
    expect(matchesSearch(tags, parseSearch('lofi'), 'tags')).toBe(false);
    expect(matchesSearch(tags, parseSearch('lo fi'), 'tags')).toBe(true);
    expect(matchesSearch(tags, parseSearch('힙합 공부'), 'tags')).toBe(true);
    expect(matchesSearch(tags, parseSearch('힙합 재즈'), 'tags')).toBe(false);
  });

  it('does not look at the title, address or folders', () => {
    const titled = bookmark();
    for (const query of ['작업', 'music', '음악', '재즈']) expect(matchesSearch(titled, parseSearch(query), 'tags')).toBe(false);
  });

  it('matches everything with an empty query and nothing without tags', () => {
    expect(matchesSearch(bookmark({ tags: [] }), [], 'tags')).toBe(true);
    expect(matchesSearch(bookmark({ tags: [] }), parseSearch('힙합'), 'tags')).toBe(false);
  });

  it('compares composed and decomposed Hangul the same', () => {
    const decomposed = '힙합'.normalize('NFD');
    expect(matchesSearch(bookmark({ tags: ['힙합'] }), parseSearch(decomposed), 'tags')).toBe(true);
    expect(matchesSearch(bookmark({ tags: [decomposed] }), parseSearch('힙합'), 'tags')).toBe(true);
  });
});

describe('matchesSearch in all', () => {
  it('finds a term in the title, the address (also decoded), the site, a folder or a tag', () => {
    const b = bookmark();
    for (const query of ['LO-FI', '작업', 'music.example', 'list=1', '재즈', '%EC%9E%AC', '북마크바', '음악', '힙합', 'lo fi']) {
      expect(matchesSearch(b, parseSearch(query), 'all')).toBe(true);
    }
    expect(matchesSearch(b, parseSearch('없는말'), 'all')).toBe(false);
  });

  it('needs every term, each anywhere', () => {
    expect(matchesSearch(bookmark(), parseSearch('작업 힙합'), 'all')).toBe(true);
    expect(matchesSearch(bookmark(), parseSearch('작업 없는말'), 'all')).toBe(false);
  });

  it('looks for a term typed with "#" in tags only', () => {
    expect(matchesSearch(bookmark(), parseSearch('#작업'), 'all')).toBe(false);
    expect(matchesSearch(bookmark(), parseSearch('#힙합 작업'), 'all')).toBe(true);
  });

  it('decodes reserved characters in the address too', () => {
    expect(matchesSearch(bookmark({ url: 'https://x.example/%ED%95%9C%2F%EA%B8%80' }), parseSearch('한/글'), 'all')).toBe(true);
    expect(matchesSearch(bookmark({ url: 'https://x.example/?q=a%26b' }), parseSearch('a&b'), 'all')).toBe(true);
  });

  it('keeps a malformed address as written', () => {
    expect(matchesSearch(bookmark({ url: 'https://bad.example/%E0%A4%A' }), parseSearch('%e0%a4%a'), 'all')).toBe(true);
  });
});

describe('isTagQuery', () => {
  it('is true for exactly the tag, in tags, or typed with "#" in all', () => {
    expect(isTagQuery('힙합', parseSearch('힙합'), 'tags')).toBe(true);
    expect(isTagQuery('힙합', parseSearch('#힙합'), 'all')).toBe(true);
    expect(isTagQuery('힙합', parseSearch('힙합'), 'all')).toBe(false);
    expect(isTagQuery('힙합', parseSearch('힙'), 'tags')).toBe(false);
    expect(isTagQuery('lo fi', parseSearch('lo fi'), 'tags')).toBe(true);
    expect(isTagQuery('', parseSearch(''), 'tags')).toBe(false);
  });
});

describe('isSearchMode', () => {
  it('knows the two scopes only', () => {
    expect(isSearchMode('all')).toBe(true);
    expect(isSearchMode('tags')).toBe(true);
    for (const value of ['', 'title', null, undefined, 1]) expect(isSearchMode(value)).toBe(false);
  });
});

describe('searchScore', () => {
  const page = (title: string, more: Partial<Searchable> = {}): Searchable => ({ title, url: 'https://x.example/', host: 'x.example', folders: [], tags: [], ...more });
  const score = (target: Searchable, query: string, mode: 'all' | 'tags' = 'all') => searchScore(target, parseSearch(query), mode);

  it('ranks a title starting with the term, then holding it, then a tag, the site, the address or folder', () => {
    const starts = score(page('Jazz bar'), 'jazz');
    const holds = score(page('My jazz'), 'jazz');
    const tagged = score(page('A', { tags: ['jazz'] }), 'jazz');
    const tagPart = score(page('A', { tags: ['acid jazz'] }), 'jazz');
    const site = score(page('A', { host: 'jazz.example', url: 'https://jazz.example/' }), 'jazz');
    const folder = score(page('A', { folders: ['jazz'] }), 'jazz');
    expect([starts, holds, tagged, tagPart, site, folder]).toEqual([5, 4, 3, 2, 1.5, 1]);
  });

  it('adds each term, is 0 when it does not match, and counts only tags for "#" terms and in 태그', () => {
    expect(score(page('Jazz piano', { tags: ['piano'] }), 'jazz piano')).toBe(9);
    expect(score(page('Rock'), 'jazz')).toBe(0);
    expect(score(page('Jazz', { tags: ['jazz'] }), '#jazz')).toBe(3);
    expect(score(page('Jazz', { tags: ['jazzy'] }), 'jazz', 'tags')).toBe(2);
    expect(score(page('Jazz'), '')).toBe(0);
  });
});
