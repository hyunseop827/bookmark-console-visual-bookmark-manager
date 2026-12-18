import { describe, expect, it } from 'vitest';
import { EDGE_ZONE, edgeStep, gapPlacement, nearestInRows, placementAt } from '../../src/gallery/drag';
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

describe('sortEntries', () => {
  it('keeps Chrome’s order for bookmark order', () => {
    expect(ids(sortEntries(entries, (e) => e, 'bookmark'))).toEqual(['f1', 'b10', 'f2', 'b2', 'b1']);
  });

  it('puts folders first, then sorts each group by name in Korean order (Hangul before Latin), numbers by value', () => {
    expect(ids(sortEntries(entries, (e) => e, 'name'))).toEqual(['f2', 'f1', 'b2', 'b10', 'b1']);
  });

  it('sorts names without regard to case', () => {
    const named = ['b', 'A', 'a', 'B'].map((name, i) => ({ id: String(i), folder: false, name, added: 0 }));
    expect(sortEntries(named, (e) => e, 'name').map((e) => e.name)).toEqual(['A', 'a', 'b', 'B']);
  });

  it('puts folders first, then the newest first; ties keep Chrome’s order', () => {
    expect(ids(sortEntries(entries, (e) => e, 'recent'))).toEqual(['f1', 'f2', 'b10', 'b1', 'b2']);
  });


  it('does not change the list it was given, and takes an empty one', () => {
    const copy = [...entries];
    sortEntries(entries, (e) => e, 'name');
    expect(entries).toEqual(copy);
    expect(sortEntries([], (e: SortKey) => e, 'recent')).toEqual([]);
  });
});

describe('sort orders', () => {
  it('offers bookmark order, name and recent (섞기 went in 051), and knows only those', () => {
    expect(SORT_ORDERS.map((order) => order.label)).toEqual(['북마크 순서', '이름', '최근 추가']);
    for (const { value } of SORT_ORDERS) expect(isSortOrder(value)).toBe(true);
    for (const value of [null, undefined, '', 'Name', 'random', 'shuffle', 1]) expect(isSortOrder(value)).toBe(false);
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

describe('nearestInRows', () => {
  // Two tiles in a row with a 20px gap, and one in the next row.
  const rects = [
    { left: 0, top: 0, width: 100, height: 100 },
    { left: 120, top: 0, width: 100, height: 100 },
    { left: 0, top: 120, width: 100, height: 100 },
  ];
  const nearest = (x: number, y: number) => nearestInRows(rects.length, (index) => rects[index]!, x, y);

  it('is the tile under the point', () => {
    expect(nearest(50, 50)).toBe(0);
    expect(nearest(150, 50)).toBe(1);
    expect(nearest(50, 150)).toBe(2);
  });

  it('is the closest tile for a point in a gap or beside the tiles', () => {
    expect(nearest(105, 50)).toBe(0);
    expect(nearest(116, 50)).toBe(1);
    expect(nearest(50, 115)).toBe(2);
    expect(nearest(400, 40)).toBe(1);
    expect(nearest(-30, 200)).toBe(2);
  });

  it('takes the first of equally near tiles, and is -1 below the last row and without tiles', () => {
    expect(nearest(110, 50)).toBe(0);
    expect(nearest(50, 230)).toBe(-1);
    expect(nearestInRows(0, () => rects[0]!, 0, 0)).toBe(-1);
  });

  // A narrow window and the widest (079): what is measured grows with the tiles in a row, not with the rows.
  // Small tiles as a folder window draws them (their size there): they keep one width, so right of the
  // last column a room up to a tile and a gap wide is left, then the list's padding. Far in it, the nearest
  // tile is far, and the most rows are measured.
  it.each([
    [7, 50],
    [28, 160],
  ])('finds the same tile among thousands as a look at every one, measuring only the rows around the point (%i to a row: fewer than %i)', (perRow, most) => {
    const [width, height, gap] = [150, 140, 12];
    const [pitchX, pitchY] = [width + gap, height + gap];
    // 3,000 tiles; each row as tall as its tallest, as the grid draws them.
    const tiles = Array.from({ length: 3000 }, (_, index) => ({ left: (index % perRow) * pitchX, top: Math.floor(index / perRow) * pitchY, width, height }));
    const rows = Math.ceil(tiles.length / perRow);
    // The list's right edge: the last column, the widest room left and the padding.
    const right = perRow * pitchX - gap + (pitchX - 1) + 14;
    const lifted = Math.floor(rows / 4) * perRow + 5;
    const toNextRow = Math.floor(rows / 2) * perRow + perRow - 1;
    const toRowAbove = Math.floor((rows * 3) / 4) * perRow;
    tiles[lifted]!.top -= 4; // the chosen tile, lifted
    // Tiles still sliding to their new places (079): the last of a row half way to the start of the row
    // below, the first of a row half way to the end of the row above.
    const half = ((perRow - 1) / 2) * pitchX;
    Object.assign(tiles[toNextRow]!, { left: tiles[toNextRow]!.left - half, top: tiles[toNextRow]!.top + pitchY / 2 });
    Object.assign(tiles[toRowAbove]!, { left: tiles[toRowAbove]!.left + half, top: tiles[toRowAbove]!.top - pitchY / 2 });
    // Over the tiles, between them and beside them, down to the end of the last row (below it: -1, above).
    const points: (readonly [number, number])[] = Array.from({ length: 300 }, (_, step) => [(step * 397) % (right + 100) - 100, (step * 7919) % ((rows - 1) * pitchY + height + 60) - 60] as const);
    // At the far end of the room, down two rows: where the most are measured (five rows and one at each end).
    const middle = Math.floor(rows / 2) * pitchY;
    for (let y = middle - pitchY; y < middle + pitchY; y += 1) points.push([right, y]);
    // And around the tiles out of their rows.
    for (const index of [lifted, toNextRow, toRowAbove]) {
      const { left, top, width, height } = tiles[index]!;
      for (let dx = -60; dx <= width + 60; dx += 40) for (let dy = -60; dy <= height + 60; dy += 40) points.push([left + dx, top + dy]);
    }
    for (const [x, y] of points) {
      const distances = tiles.map(({ left, top, width, height }) => Math.hypot(Math.max(left - x, 0, x - left - width), Math.max(top - y, 0, y - top - height)));
      let measured = 0;
      const found = nearestInRows(tiles.length, (index) => ((measured += 1), tiles[index]!), x, y);
      expect(found).toBe(distances.indexOf(Math.min(...distances)));
      expect(measured).toBeLessThan(most);
    }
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
