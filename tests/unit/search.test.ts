import { describe, expect, it } from 'vitest';
import { isTagQuery, parseSearch, ranked, searchScore, searchText, type Searchable } from '../../src/gallery/search';

const bookmark = (fields: Partial<Searchable> = {}): Searchable => ({
  title: 'Lo-fi 작업 음악',
  url: 'https://music.example/%EC%9E%AC%EC%A6%88?list=1',
  host: 'music.example',
  folders: ['음악'],
  tags: ['힙합', 'Lo Fi', '공부용'],
  ...fields,
});
const score = (target: Searchable, query: string) => searchScore(searchText(target), parseSearch(query));
const found = (target: Searchable, query: string) => score(target, query) > 0;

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

describe('searchScore with "#"', () => {
  const tags = bookmark({ title: '', url: 'https://x.example/', host: 'x.example', folders: [] });

  it('matches when every "#" term is part of some tag', () => {
    expect(found(tags, '#힙합')).toBe(true);
    expect(found(tags, '#힙')).toBe(true);
    expect(found(tags, '#lofi')).toBe(false);
    expect(found(tags, '#lo #fi')).toBe(true);
    expect(found(tags, '#힙합 #공부')).toBe(true);
    expect(found(tags, '#힙합 #재즈')).toBe(false);
  });

  it('does not look at the title, address or folders', () => {
    const titled = bookmark();
    for (const query of ['#작업', '#music', '#음악', '#재즈']) expect(found(titled, query)).toBe(false);
  });

  it('finds nothing in a bookmark without tags', () => {
    expect(found(bookmark({ tags: [] }), '#힙합')).toBe(false);
  });

  it('compares composed and decomposed Hangul the same', () => {
    const decomposed = '힙합'.normalize('NFD');
    expect(found(bookmark({ tags: ['힙합'] }), `#${decomposed}`)).toBe(true);
    expect(found(bookmark({ tags: [decomposed] }), '#힙합')).toBe(true);
  });
});

describe('searchScore: what is found', () => {
  it('finds a term in the title, the address (also decoded), the site, a folder or a tag', () => {
    const b = bookmark();
    for (const query of ['LO-FI', '작업', 'music.example', 'list=1', '재즈', '%EC%9E%AC', '음악', '힙합', 'lo fi']) {
      expect(found(b, query)).toBe(true);
    }
    expect(found(b, '없는말')).toBe(false);
  });

  it('needs every term, each anywhere', () => {
    expect(found(bookmark(), '작업 힙합')).toBe(true);
    expect(found(bookmark(), '작업 없는말')).toBe(false);
  });

  it('looks for a term typed with "#" in tags only', () => {
    expect(found(bookmark(), '#작업')).toBe(false);
    expect(found(bookmark(), '#힙합 작업')).toBe(true);
  });

  it('decodes reserved characters in the address too', () => {
    expect(found(bookmark({ url: 'https://x.example/%ED%95%9C%2F%EA%B8%80' }), '한/글')).toBe(true);
    expect(found(bookmark({ url: 'https://x.example/?q=a%26b' }), 'a&b')).toBe(true);
  });

  it('keeps a malformed address as written', () => {
    expect(found(bookmark({ url: 'https://bad.example/%E0%A4%A' }), '%e0%a4%a')).toBe(true);
  });
});

describe('isTagQuery', () => {
  it('is true for exactly the tag typed with "#" (each of its words)', () => {
    expect(isTagQuery('힙합', parseSearch('#힙합'))).toBe(true);
    expect(isTagQuery('힙합', parseSearch('힙합'))).toBe(false);
    expect(isTagQuery('힙합', parseSearch('#힙'))).toBe(false);
    expect(isTagQuery('lo fi', parseSearch('#lo #fi'))).toBe(true);
    expect(isTagQuery('lo fi', parseSearch('#lo fi'))).toBe(false);
    expect(isTagQuery('', parseSearch(''))).toBe(false);
  });
});

describe('searchScore: how well it matches', () => {
  const page = (title: string, more: Partial<Searchable> = {}): Searchable => ({ title, url: 'https://x.example/', host: 'x.example', folders: [], tags: [], ...more });

  it('ranks a title starting with the term, then holding it, then a tag, the site, the address or folder', () => {
    const starts = score(page('Jazz bar'), 'jazz');
    const holds = score(page('My jazz'), 'jazz');
    const tagged = score(page('A', { tags: ['jazz'] }), 'jazz');
    const tagPart = score(page('A', { tags: ['acid jazz'] }), 'jazz');
    const site = score(page('A', { host: 'jazz.example', url: 'https://jazz.example/' }), 'jazz');
    const folder = score(page('A', { folders: ['jazz'] }), 'jazz');
    expect([starts, holds, tagged, tagPart, site, folder]).toEqual([5, 4, 3, 2, 1.5, 1]);
  });

  it('adds each term, is 0 when it does not match, and counts only tags for "#" terms', () => {
    expect(score(page('Jazz piano', { tags: ['piano'] }), 'jazz piano')).toBe(9);
    expect(score(page('Rock'), 'jazz')).toBe(0);
    expect(score(page('Jazz', { tags: ['jazz'] }), '#jazz')).toBe(3);
    expect(score(page('Jazz', { tags: ['jazzy'] }), '#jazz')).toBe(2);
    expect(score(page('Jazz'), '')).toBe(0);
  });
});

describe('ranked', () => {
  const page = (title: string, at: number, tags: string[] = []) => ({
    title,
    at,
    text: searchText({ title, url: 'https://x.example/', host: 'x.example', folders: [], tags }),
  });
  const titles = (pages: ReturnType<typeof page>[], query: string) => ranked(pages, parseSearch(query)).map(({ title }) => title);

  it('gives what is found, the best matches first, by their place in the sort among equals', () => {
    const pages = [page('My jazz', 4), page('Rock', 0), page('Jazz bar', 3), page('Tagged', 1, ['jazz']), page('Jazz', 2), page('Old jazz', 1)];
    expect(titles(pages, 'jazz')).toEqual(['Jazz', 'Jazz bar', 'Old jazz', 'My jazz', 'Tagged']);
    expect(titles(pages, 'jazz bar')).toEqual(['Jazz bar']);
    expect(titles(pages, '#jazz')).toEqual(['Tagged']);
    expect(titles(pages, '없는말')).toEqual([]);
    // The list given stays as it was.
    expect(pages.map(({ title }) => title)).toEqual(['My jazz', 'Rock', 'Jazz bar', 'Tagged', 'Jazz', 'Old jazz']);
  });

  it('finds nothing without words (the gallery asks only while there are some)', () => {
    expect(titles([page('Jazz', 0)], ' # ')).toEqual([]);
  });
});
