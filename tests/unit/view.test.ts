import { describe, expect, it } from 'vitest';
import { alongTile, isView, parseFolderViews } from '../../src/gallery/view';

describe('isView', () => {
  it('knows the four views only', () => {
    for (const value of ['small', 'medium', 'large', 'list']) expect(isView(value)).toBe(true);
    for (const value of ['', 'grid', 'Large', null, undefined, 2]) expect(isView(value)).toBe(false);
  });
});

describe('parseFolderViews', () => {
  it('reads the folders\' own views, leaving out what is not a view', () => {
    expect(parseFolderViews('{"12":"list","30":"small","7":"grid","8":3}')).toEqual(new Map([['12', 'list'], ['30', 'small']]));
  });

  it('reads none from nothing, broken text or another shape', () => {
    for (const text of [null, '', '{', '[]', '"list"', 'null', '3']) expect(parseFolderViews(text)).toEqual(new Map());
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
