import { afterEach, describe, expect, it } from 'vitest';
import { itemBytes } from '../../src/storage/codec';
import { setLang } from '../../src/gallery/i18n';
import { countKeys, keysInWords, kilobytes, leftOver, syncUse } from '../../src/gallery/storage-space';

describe('저장 공간 (080)', () => {
  afterEach(() => setLang('ko'));

  it('adds up what storage.sync holds by kind, as Chrome counts it; an item it does not know only in all', () => {
    const items = {
      m: { v: 1, r: 'a', n: 1 },
      c0: { r: 'a', s: '한글' },
      c12: '',
      'th.AAAAAAAA': 'https://a.example/a.png',
      fc: { aaaaaaaa: 'red' },
      fs: { aaaaaaaa: 'grid' },
      'fl.aaaaaaaa': { t: '노래' },
      later: 1,
    };
    const size = (...keys: (keyof typeof items)[]) => keys.reduce((sum, key) => sum + itemBytes(key, items[key]), 0);
    expect(syncUse(items)).toEqual({
      all: { bytes: size('m', 'c0', 'c12', 'th.AAAAAAAA', 'fc', 'fs', 'fl.aaaaaaaa', 'later'), items: 8 },
      tags: { bytes: size('m', 'c0', 'c12'), items: 3 },
      thumbnails: { bytes: size('th.AAAAAAAA'), items: 1 },
      folders: { bytes: size('fc', 'fs', 'fl.aaaaaaaa'), items: 3 },
    });
    expect(syncUse({}).all).toEqual({ bytes: 0, items: 0 });
  });

  it('finds what belongs to no bookmark and no folder there is, each once', () => {
    const kept = { tags: ['a', 'b'], thumbnails: ['b', 'c'], photos: ['a'], folders: ['f1', 'f2', 'f2', 'f1'] };
    const left = leftOver(kept, new Set(['a']), new Set(['f1']));
    expect(left).toEqual({ tags: ['b'], thumbnails: ['b', 'c'], photos: [], folders: ['f2'] });
    expect(countKeys(left)).toBe(4);
    expect(keysInWords(left)).toBe('북마크 1개의 태그 · 썸네일 2개 · 폴더 1개의 꾸미기');
    setLang('en');
    expect(keysInWords(left)).toBe('tags of 1 bookmark · 2 thumbnails · styles of 1 folder');
    expect(countKeys(leftOver(kept, new Set(['a', 'b', 'c']), new Set(['f1', 'f2'])))).toBe(0);
  });

  it('tells sizes in KB to a tenth, 0 only for nothing', () => {
    expect([0, 1, 1024, 42_189, 102_400].map(kilobytes)).toEqual(['0', '0.1', '1', '41.2', '100']);
  });
});
