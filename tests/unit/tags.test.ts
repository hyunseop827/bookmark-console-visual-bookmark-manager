import { describe, expect, it } from 'vitest';
import { matchesTags, parseQuery, parseTagInput, splitTypedTags } from '../../src/gallery/tags';

describe('parseTagInput', () => {
  it('splits on whitespace and commas, drops "#", and normalizes', () => {
    expect(parseTagInput('#힙합, lofi   ##재즈')).toEqual(['힙합', 'lofi', '재즈']);
    expect(parseTagInput('a，b、c\nd\te\u3000f')).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(parseTagInput('LoFi lofi LOFI')).toEqual(['LoFi']);
  });

  it('keeps "#" inside a tag, and words joined by - or _', () => {
    expect(parseTagInput('C# lo-fi k_pop')).toEqual(['C#', 'lo-fi', 'k_pop']);
  });

  it('turns words with a space between them into separate tags', () => {
    expect(parseTagInput('lo fi')).toEqual(['lo', 'fi']);
  });

  it('returns no tags for empty or separator-only input', () => {
    expect(parseTagInput('')).toEqual([]);
    expect(parseTagInput(' , ,, # ,\n')).toEqual([]);
  });

  it('cuts tags to 50 characters', () => {
    expect(parseTagInput('가'.repeat(60))).toEqual(['가'.repeat(50)]);
  });
});

describe('splitTypedTags', () => {
  it('finishes the tags before the last separator and keeps the rest typed', () => {
    expect(splitTypedTags('힙합 lo')).toEqual({ tags: ['힙합'], rest: 'lo' });
    expect(splitTypedTags('힙합,')).toEqual({ tags: ['힙합'], rest: '' });
    expect(splitTypedTags('#a, b c')).toEqual({ tags: ['a', 'b'], rest: 'c' });
  });

  it('leaves text without a separator as it is', () => {
    expect(splitTypedTags('힙합')).toEqual({ tags: [], rest: '힙합' });
    expect(splitTypedTags('')).toEqual({ tags: [], rest: '' });
  });

  it('finishes nothing when only separators come before the rest', () => {
    expect(splitTypedTags('  ,x')).toEqual({ tags: [], rest: 'x' });
  });
});

describe('parseQuery / matchesTags', () => {
  it('splits a query into case-insensitive terms without "#"', () => {
    expect(parseQuery('  #HipHop  lofi,재즈 ')).toEqual(['hiphop', 'lofi', '재즈']);
    expect(parseQuery('')).toEqual([]);
    expect(parseQuery(' # , ')).toEqual([]);
  });

  it('matches when every term is part of some tag', () => {
    const tags = ['힙합', 'Lo Fi', '공부용'];
    expect(matchesTags(tags, parseQuery('힙합'))).toBe(true);
    expect(matchesTags(tags, parseQuery('#힙'))).toBe(true);
    expect(matchesTags(tags, parseQuery('lofi'))).toBe(false);
    expect(matchesTags(tags, parseQuery('lo fi'))).toBe(true);
    expect(matchesTags(tags, parseQuery('힙합 공부'))).toBe(true);
    expect(matchesTags(tags, parseQuery('힙합 재즈'))).toBe(false);
  });

  it('matches everything with an empty query and nothing without tags', () => {
    expect(matchesTags([], [])).toBe(true);
    expect(matchesTags([], parseQuery('힙합'))).toBe(false);
  });

  it('compares composed and decomposed Hangul the same', () => {
    const decomposed = '힙합'.normalize('NFD');
    expect(matchesTags(['힙합'], parseQuery(decomposed))).toBe(true);
    expect(matchesTags([decomposed], parseQuery('힙합'))).toBe(true);
  });
});
