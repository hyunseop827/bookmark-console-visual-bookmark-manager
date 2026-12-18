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
  const [width, height, gap] = [150, 140, 12];
  const [pitchX, pitchY] = [width + gap, height + gap];
  /** Where the tile in grid cell `at` (of `perRow` to a row) stands at rest. */
  const cellOf = (at: number, perRow: number) => ({ left: (at % perRow) * pitchX, top: Math.floor(at / perRow) * pitchY, width, height });
  /** The list's right edge: the last column, the widest room left and the padding. */
  const rightOf = (perRow: number) => perRow * pitchX - gap + (pitchX - 1) + 14;
  const distanceFrom = (x: number, y: number) => ({ left, top, width, height }: { left: number; top: number; width: number; height: number }) =>
    Math.hypot(Math.max(left - x, 0, x - left - width), Math.max(top - y, 0, y - top - height));

  it.each([
    [7, 50],
    [28, 160],
  ])('finds the same tile among thousands as a look at every one, measuring only the rows around the point (%i to a row, at rest: fewer than %i)', (perRow, most) => {
    // 3,000 tiles; each row as tall as its tallest, as the grid draws them.
    const tiles = Array.from({ length: 3000 }, (_, index) => cellOf(index, perRow));
    const rows = Math.ceil(tiles.length / perRow);
    const right = rightOf(perRow);
    const lifted = Math.floor(rows / 4) * perRow + 5;
    tiles[lifted]!.top -= 4; // the chosen tile, lifted
    // Over the tiles, between them and beside them, down to the end of the last row (below it: -1, above).
    const points: (readonly [number, number])[] = Array.from({ length: 300 }, (_, step) => [(step * 397) % (right + 100) - 100, (step * 7919) % ((rows - 1) * pitchY + height + 60) - 60] as const);
    // At the far end of the room, down two rows: where the most are measured (five rows and one at each end).
    const middle = Math.floor(rows / 2) * pitchY;
    for (let y = middle - pitchY; y < middle + pitchY; y += 1) points.push([right, y]);
    // And around the lifted tile.
    for (let dx = -60; dx <= width + 60; dx += 40) for (let dy = -60; dy <= height + 60; dy += 40) points.push([tiles[lifted]!.left + dx, tiles[lifted]!.top + dy]);
    for (const [x, y] of points) {
      const distances = tiles.map(distanceFrom(x, y));
      let measured = 0;
      const found = nearestInRows(tiles.length, (index) => ((measured += 1), tiles[index]!), x, y);
      expect(found).toBe(distances.indexOf(Math.min(...distances)));
      expect(measured).toBeLessThan(most);
    }
  });

  // While the tiles slide to their new places after the slot moved (drag.ts slide, 0.3 s): each tile between
  // the slot's old and new cells is drawn on its way from the cell it was in to the next one, so a row's end
  // can look empty by up to a cell and the last tile of a row goes slantwise. More rows are measured then,
  // still only those around the point (079).
  it.each([
    [7, 70],
    [28, 220],
  ])('finds a tile as near as the nearest while the tiles slide, measuring only the rows around the point (%i to a row: fewer than %i)', (perRow, most) => {
    const count = 3000;
    const right = rightOf(perRow);
    const middle = Math.floor(count / perRow / 2) * perRow;
    // The slot (one of the count + 1 cells): from a row's start to the end of the row four on, from a row's end
    // back to the start of the row six before, and to the next row.
    const moves = [
      [middle, middle + 5 * perRow - 1],
      [middle + perRow - 1, middle - 6 * perRow],
      [middle, middle + perRow],
    ] as const;
    for (const [from, to] of moves) {
      for (const left of [0.8, 0.4, 0.2]) {
        const tiles = Array.from({ length: count }, (_, index) => {
          const now = cellOf(index < to ? index : index + 1, perRow);
          const was = cellOf(index < from ? index : index + 1, perRow);
          return { ...now, left: now.left + left * (was.left - now.left), top: now.top + left * (was.top - now.top) };
        });
        // The rows the slot crossed and two on each side: across them, and at the far end of the room.
        const top = (Math.floor(Math.min(from, to) / perRow) - 2) * pitchY;
        const bottom = (Math.floor(Math.max(from, to) / perRow) + 3) * pitchY;
        const points: (readonly [number, number])[] = Array.from({ length: 200 }, (_, step) => [(step * 397) % (right + 100) - 100, top + ((step * 7919) % (bottom - top))] as const);
        for (let y = top; y < bottom; y += 3) points.push([right, y]);
        for (const [x, y] of points) {
          const distances = tiles.map(distanceFrom(x, y));
          let measured = 0;
          const found = nearestInRows(count, (index) => ((measured += 1), tiles[index]!), x, y);
          // As near as the nearest: the same tile, or one as near.
          expect(distances[found]! - Math.min(...distances)).toBeLessThan(1e-9);
          expect(measured).toBeLessThan(most);
        }
      }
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
