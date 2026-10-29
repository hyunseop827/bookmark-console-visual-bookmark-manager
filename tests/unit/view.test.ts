import { describe, expect, it } from 'vitest';
import { alongTile, isView } from '../../src/gallery/view';

describe('isView', () => {
  it('knows the four views only', () => {
    for (const value of ['small', 'medium', 'large', 'list']) expect(isView(value)).toBe(true);
    for (const value of ['', 'grid', 'Large', null, undefined, 2]) expect(isView(value)).toBe(false);
  });
});

describe('alongTile', () => {
  const rect = { left: 100, top: 40, width: 200, height: 80 };

  it('measures across a tile in the grid views', () => {
    for (const view of ['small', 'medium', 'large'] as const) {
      expect(alongTile(view, { x: 150, y: 50 }, rect)).toEqual({ at: 150, rect });
    }
  });

  it('measures down a row in the list', () => {
    expect(alongTile('list', { x: 150, y: 50 }, rect)).toEqual({ at: 50, rect: { left: 40, width: 80 } });
  });
});
