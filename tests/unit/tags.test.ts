import { describe, expect, it } from 'vitest';
import { matchesTags, parseQuery, parseTagInput, splitTypedTags, tagOfWord, tagWords } from '../../src/gallery/tags';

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

  it('drops tags longer than 25 characters and keeps the first 10', () => {
    expect(parseTagInput(`${'가'.repeat(26)} ${'나'.repeat(25)}`)).toEqual(['나'.repeat(25)]);
    expect(parseTagInput(Array.from({ length: 12 }, (_, i) => `t${i}`).join(' '))).toHaveLength(10);
  });
});

describe('splitTypedTags', () => {
  it('finishes the words before the last separator, as typed, and keeps the rest typed', () => {
    expect(splitTypedTags('힙합 lo')).toEqual({ words: ['힙합'], rest: 'lo' });
    expect(splitTypedTags('힙합,')).toEqual({ words: ['힙합'], rest: '' });
    expect(splitTypedTags('#a, b c')).toEqual({ words: ['#a', 'b'], rest: 'c' });
  });

  it('leaves text without a separator as it is', () => {
    expect(splitTypedTags('힙합')).toEqual({ words: [], rest: '힙합' });
    expect(splitTypedTags('')).toEqual({ words: [], rest: '' });
  });

  it('finishes nothing when only separators or bare "#" come before the rest', () => {
    expect(splitTypedTags('  , # ,x')).toEqual({ words: [], rest: 'x' });
  });
});

describe('tagWords / tagOfWord', () => {
  it('keeps words as typed, long ones too, and drops empty ones', () => {
    const long = 'x'.repeat(30);
    expect(tagWords(`#a ${long}, ## ,b`)).toEqual(['#a', long, 'b']);
  });

  it('drops leading "#" and cleans the word', () => {
    expect(tagOfWord('##힙합')).toBe('힙합');
    expect(tagOfWord('e\u0301')).toBe('\u00e9');
    expect(tagOfWord('#')).toBe('');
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
