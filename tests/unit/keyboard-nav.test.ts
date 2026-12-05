import { describe, expect, it } from 'vitest';
import { categoryTarget, tileTarget, type TileBox } from '../../src/gallery/keyboard-nav';

/** A grid of `count` tiles, `columns` wide, 100 px apart. */
function grid(count: number, columns: number): TileBox[] {
  return Array.from({ length: count }, (_, index) => ({ left: (index % columns) * 100, top: Math.floor(index / columns) * 100, width: 90 }));
}

describe('tileTarget', () => {
  const boxes = grid(7, 3); // rows: 0 1 2 / 3 4 5 / 6

  it('goes to the previous or next tile with left and right, across rows, not past the ends', () => {
    expect(tileTarget(boxes, 1, 'ArrowRight')).toBe(2);
    expect(tileTarget(boxes, 2, 'ArrowRight')).toBe(3);
    expect(tileTarget(boxes, 3, 'ArrowLeft')).toBe(2);
    expect(tileTarget(boxes, 0, 'ArrowLeft')).toBeUndefined();
    expect(tileTarget(boxes, 6, 'ArrowRight')).toBeUndefined();
  });

  it('goes to the tile below or above in the same column', () => {
    expect(tileTarget(boxes, 1, 'ArrowDown')).toBe(4);
    expect(tileTarget(boxes, 4, 'ArrowUp')).toBe(1);
    expect(tileTarget(boxes, 3, 'ArrowDown')).toBe(6);
  });

  it('goes to the nearest tile of a shorter last row, and stays on the last row', () => {
    expect(tileTarget(boxes, 5, 'ArrowDown')).toBe(6);
    expect(tileTarget(boxes, 6, 'ArrowDown')).toBeUndefined();
  });

  it('says above for up on the first row', () => {
    expect(tileTarget(boxes, 2, 'ArrowUp')).toBe('above');
  });

  it('goes to the first or last tile with Home and End', () => {
    expect(tileTarget(boxes, 4, 'Home')).toBe(0);
    expect(tileTarget(boxes, 4, 'End')).toBe(6);
    expect(tileTarget(boxes, 0, 'Home')).toBeUndefined();
    expect(tileTarget(boxes, 6, 'End')).toBeUndefined();
  });

  it('moves row by row in the list', () => {
    const list = grid(3, 1);
    expect(tileTarget(list, 0, 'ArrowDown')).toBe(1);
    expect(tileTarget(list, 2, 'ArrowUp')).toBe(1);
    expect(tileTarget(list, 0, 'ArrowUp')).toBe('above');
    expect(tileTarget(list, 2, 'ArrowDown')).toBeUndefined();
  });

  it('treats tiles a few pixels apart in height as one row', () => {
    const uneven = [
      { left: 0, top: 0, width: 90 },
      { left: 100, top: 3, width: 90 },
      { left: 0, top: 100, width: 90 },
    ];
    expect(tileTarget(uneven, 1, 'ArrowUp')).toBe('above');
    expect(tileTarget(uneven, 1, 'ArrowDown')).toBe(2);
  });

  it('ignores other keys, a missing tile, and no tiles', () => {
    expect(tileTarget(boxes, 1, 'Enter')).toBeUndefined();
    expect(tileTarget(boxes, 1, 'a')).toBeUndefined();
    expect(tileTarget(boxes, 9, 'ArrowRight')).toBeUndefined();
    expect(tileTarget(boxes, -1, 'ArrowRight')).toBeUndefined();
    expect(tileTarget([], 0, 'ArrowDown')).toBeUndefined();
  });

  it('stays put with a single tile, except up, which leaves for the categories', () => {
    const one = grid(1, 3);
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Home', 'End']) expect(tileTarget(one, 0, key)).toBeUndefined();
    expect(tileTarget(one, 0, 'ArrowUp')).toBe('above');
  });
});

describe('categoryTarget', () => {
  it('moves along the categories, not past the ends', () => {
    expect(categoryTarget(4, 1, 'ArrowRight')).toBe(2);
    expect(categoryTarget(4, 1, 'ArrowLeft')).toBe(0);
    expect(categoryTarget(4, 0, 'ArrowLeft')).toBeUndefined();
    expect(categoryTarget(4, 3, 'ArrowRight')).toBeUndefined();
    expect(categoryTarget(4, 2, 'Home')).toBe(0);
    expect(categoryTarget(4, 2, 'End')).toBe(3);
    expect(categoryTarget(4, 0, 'Home')).toBeUndefined();
    expect(categoryTarget(4, 3, 'End')).toBeUndefined();
  });

  it('goes below with down, and ignores up and other keys', () => {
    expect(categoryTarget(4, 2, 'ArrowDown')).toBe('below');
    expect(categoryTarget(4, 2, 'ArrowUp')).toBeUndefined();
    expect(categoryTarget(4, 2, 'Enter')).toBeUndefined();
  });
});
