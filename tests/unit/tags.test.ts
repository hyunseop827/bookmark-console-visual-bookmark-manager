import { describe, expect, it } from 'vitest';
import { formatTagInput, matchesTags, parseQuery, parseTagInput } from '../../src/gallery/tags';

describe('parseTagInput', () => {
  it('splits on commas and new lines, drops "#", and normalizes', () => {
    expect(parseTagInput('#힙합, lofi ,  ##재즈')).toEqual(['힙합', 'lofi', '재즈']);
    expect(parseTagInput('a，b、c\nd')).toEqual(['a', 'b', 'c', 'd']);
    expect(parseTagInput('Lo  Fi, lo fi, LO FI')).toEqual(['Lo Fi']);
  });

  it('keeps "#" inside a tag and spaces between words', () => {
    expect(parseTagInput('C#, k pop')).toEqual(['C#', 'k pop']);
  });

  it('returns no tags for empty or separator-only input', () => {
    expect(parseTagInput('')).toEqual([]);
    expect(parseTagInput(' , ,, # ,\n')).toEqual([]);
  });
});

describe('formatTagInput', () => {
  it('joins tags with ", " so they parse back the same', () => {
    const tags = ['힙합', 'lo fi', 'C#'];
    expect(formatTagInput(tags)).toBe('힙합, lo fi, C#');
    expect(parseTagInput(formatTagInput(tags))).toEqual(tags);
    expect(formatTagInput([])).toBe('');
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
