import { describe, expect, it } from 'vitest';
import { CATEGORIES, duplicatesOf, isCategory, startShowing, turnWheel, wheelWindow } from '../../src/gallery/rail';
import { percent } from '../../src/gallery/dock';

describe('categories', () => {
  it('are 전체, 폴더, 태그 없음, 중복 in that order (최근 추가 went in 050)', () => {
    expect(CATEGORIES.map((entry) => entry.label)).toEqual(['전체', '폴더', '태그 없음', '중복']);
    for (const value of ['all', 'folders', 'untagged', 'duplicates']) expect(isCategory(value)).toBe(true);
    expect(isCategory('recent')).toBe(false);
    // 040's 유튜브 is gone.
    for (const value of ['', 'tags', 'All', 'youtube', null, undefined]) expect(isCategory(value)).toBe(false);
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

describe('percent', () => {
  it('rounds down within 0 to 100%', () => {
    expect(percent(0.384)).toBe('38%');
    expect(percent(0.999)).toBe('99%');
    expect(percent(1)).toBe('100%');
    expect(percent(1.5)).toBe('100%');
    expect(percent(-0.2)).toBe('0%');
    expect(percent(Number.NaN)).toBe('0%');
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
