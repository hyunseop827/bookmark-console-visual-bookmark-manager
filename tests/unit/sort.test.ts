import { describe, expect, it } from 'vitest';
import { EDGE_ZONE, edgeStep, gapPlacement, nearestIndex, placementAt } from '../../src/gallery/drag';
import { SORT_ORDERS, isSortOrder, sortEntries, type SortKey } from '../../src/gallery/sort';

/** Chrome's order: folder 나, bookmark b10, folder 가, bookmark b2, bookmark B1. */
const entries: SortKey[] = [
  { id: 'f1', folder: true, name: '나', added: 300 },
  { id: 'b10', folder: false, name: '항목 10', added: 500 },
  { id: 'f2', folder: true, name: '가', added: 100 },
  { id: 'b2', folder: false, name: '항목 2', added: 100 },
  { id: 'b1', folder: false, name: 'apple', added: 500 },
];
const ids = (list: SortKey[]) => list.map((entry) => entry.id);
const noShuffle = () => 0;

describe('sortEntries', () => {
  it('keeps Chrome’s order for bookmark order', () => {
    expect(ids(sortEntries(entries, (e) => e, 'bookmark', noShuffle))).toEqual(['f1', 'b10', 'f2', 'b2', 'b1']);
  });

  it('puts folders first, then sorts each group by name in Korean order (Hangul before Latin), numbers by value', () => {
    expect(ids(sortEntries(entries, (e) => e, 'name', noShuffle))).toEqual(['f2', 'f1', 'b2', 'b10', 'b1']);
  });

  it('sorts names without regard to case', () => {
    const named = ['b', 'A', 'a', 'B'].map((name, i) => ({ id: String(i), folder: false, name, added: 0 }));
    expect(sortEntries(named, (e) => e, 'name', noShuffle).map((e) => e.name)).toEqual(['A', 'a', 'b', 'B']);
  });

  it('puts folders first, then the newest first; ties keep Chrome’s order', () => {
    expect(ids(sortEntries(entries, (e) => e, 'recent', noShuffle))).toEqual(['f1', 'f2', 'b10', 'b1', 'b2']);
  });

  it('shuffles by the given ranks, folders first', () => {
    const ranks: Record<string, number> = { f1: 0.9, f2: 0.1, b10: 0.5, b2: 0.2, b1: 0.7 };
    expect(ids(sortEntries(entries, (e) => e, 'shuffle', (id) => ranks[id]!))).toEqual(['f2', 'f1', 'b2', 'b10', 'b1']);
  });

  it('does not change the list it was given, and takes an empty one', () => {
    const copy = [...entries];
    sortEntries(entries, (e) => e, 'name', noShuffle);
    expect(entries).toEqual(copy);
    expect(sortEntries([], (e: SortKey) => e, 'recent', noShuffle)).toEqual([]);
  });
});

describe('sort orders', () => {
  it('offers bookmark order, name, recent and shuffle, and knows only those', () => {
    expect(SORT_ORDERS.map((order) => order.label)).toEqual(['북마크 순서', '이름', '최근 추가', '섞기']);
    for (const { value } of SORT_ORDERS) expect(isSortOrder(value)).toBe(true);
    for (const value of [null, undefined, '', 'Name', 'random', 1]) expect(isSortOrder(value)).toBe(false);
  });
});

describe('placementAt', () => {
  const rect = { left: 100, width: 200 };

  it('splits a bookmark tile in halves', () => {
    expect(placementAt(100, rect, false, true)).toBe('before');
    expect(placementAt(199, rect, false, true)).toBe('before');
    expect(placementAt(200, rect, false, true)).toBe('after');
    expect(placementAt(300, rect, false, true)).toBe('after');
  });

  it('takes a drop into a folder tile in its middle half, before or after it on the outer quarters', () => {
    expect(placementAt(100, rect, true, true)).toBe('before');
    expect(placementAt(149, rect, true, true)).toBe('before');
    expect(placementAt(150, rect, true, true)).toBe('into');
    expect(placementAt(250, rect, true, true)).toBe('into');
    expect(placementAt(251, rect, true, true)).toBe('after');
  });

  it('without reordering, only a folder takes the drop, anywhere on it', () => {
    expect(placementAt(101, rect, true, false)).toBe('into');
    expect(placementAt(299, rect, true, false)).toBe('into');
    expect(placementAt(150, rect, false, false)).toBeUndefined();
  });
});

describe('gapPlacement', () => {
  const rect = { left: 100, width: 200 };

  it('is before left of the middle and after from the middle on, also outside the tile', () => {
    expect(gapPlacement(80, rect)).toBe('before');
    expect(gapPlacement(199, rect)).toBe('before');
    expect(gapPlacement(200, rect)).toBe('after');
    expect(gapPlacement(320, rect)).toBe('after');
  });
});

describe('nearestIndex', () => {
  // Two tiles in a row with a 20px gap, and one in the next row.
  const rects = [
    { left: 0, top: 0, width: 100, height: 100 },
    { left: 120, top: 0, width: 100, height: 100 },
    { left: 0, top: 120, width: 100, height: 100 },
  ];

  it('is the tile under the point', () => {
    expect(nearestIndex(rects, 50, 50)).toBe(0);
    expect(nearestIndex(rects, 150, 50)).toBe(1);
    expect(nearestIndex(rects, 50, 150)).toBe(2);
  });

  it('is the closest tile for a point in a gap or beyond the tiles', () => {
    expect(nearestIndex(rects, 105, 50)).toBe(0);
    expect(nearestIndex(rects, 116, 50)).toBe(1);
    expect(nearestIndex(rects, 50, 115)).toBe(2);
    expect(nearestIndex(rects, 400, 40)).toBe(1);
    expect(nearestIndex(rects, -30, 300)).toBe(2);
  });

  it('takes the first of equally near tiles, and is -1 without tiles', () => {
    expect(nearestIndex(rects, 110, 50)).toBe(0);
    expect(nearestIndex([], 0, 0)).toBe(-1);
  });
});

describe('edgeStep', () => {
  it('scrolls nothing outside the edge zone, and faster closer to the edge', () => {
    expect(edgeStep(EDGE_ZONE)).toBe(0);
    expect(edgeStep(500)).toBe(0);
    expect(edgeStep(EDGE_ZONE - 1)).toBe(1);
    expect(edgeStep(30)).toBe(12);
    expect(edgeStep(0)).toBe(24);
    expect(edgeStep(-10)).toBe(24);
  });
});
