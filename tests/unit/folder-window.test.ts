import { describe, expect, it } from 'vitest';
import { CASCADE_STEP, EDGE, MIN_HEIGHT, MIN_WIDTH, cascadeRect, clampRect, defaultRect, maximizedRect, readSaved } from '../../src/gallery/folder-window';

describe('clampRect', () => {
  const screen = { width: 1280, height: 800 };

  it('keeps a rect that fits as it is', () => {
    expect(clampRect({ x: 100, y: 50, width: 600, height: 400 }, screen)).toEqual({ x: 100, y: 50, width: 600, height: 400 });
  });

  it('keeps all of it on the screen, its edges in from the screen edges', () => {
    expect(clampRect({ x: -500, y: -20, width: 600, height: 400 }, screen)).toEqual({ x: EDGE, y: EDGE, width: 600, height: 400 });
    expect(clampRect({ x: 5000, y: 5000, width: 600, height: 400 }, screen)).toEqual({ x: 1280 - EDGE - 600, y: 800 - EDGE - 400, width: 600, height: 400 });
  });

  it('is no smaller than the least size, and no larger than the screen', () => {
    expect(clampRect({ x: 10, y: 10, width: 0, height: -5 }, screen)).toEqual({ x: 10, y: 10, width: MIN_WIDTH, height: MIN_HEIGHT });
    expect(clampRect({ x: 0, y: 0, width: 9999, height: 9999 }, screen)).toEqual({ x: EDGE, y: EDGE, width: 1280 - 2 * EDGE, height: 800 - 2 * EDGE });
  });

  it('on a screen smaller than the least size, takes the screen less its edges', () => {
    expect(clampRect({ x: 0, y: 0, width: 500, height: 500 }, { width: 300, height: 200 })).toEqual({ x: EDGE, y: EDGE, width: 300 - 2 * EDGE, height: 200 - 2 * EDGE });
  });

  it('rounds to whole pixels', () => {
    expect(clampRect({ x: 10.4, y: 20.6, width: 400.5, height: 300.2 }, screen)).toEqual({ x: 10, y: 21, width: 401, height: 300 });
  });

  it('keeps it below the top bar, its edge in from the bar (061)', () => {
    const below = { ...screen, top: 80 };
    expect(clampRect({ x: 100, y: 200, width: 600, height: 400 }, below)).toEqual({ x: 100, y: 200, width: 600, height: 400 });
    expect(clampRect({ x: 100, y: 20, width: 600, height: 400 }, below)).toEqual({ x: 100, y: 80 + EDGE, width: 600, height: 400 });
    expect(clampRect({ x: 100, y: -500, width: 600, height: 400 }, below)).toEqual({ x: 100, y: 80 + EDGE, width: 600, height: 400 });
    expect(clampRect({ x: 100, y: 5000, width: 600, height: 400 }, below)).toEqual({ x: 100, y: 800 - EDGE - 400, width: 600, height: 400 });
    // No taller than the room below the bar.
    expect(clampRect({ x: 0, y: 0, width: 9999, height: 9999 }, below)).toEqual({ x: EDGE, y: 80 + EDGE, width: 1280 - 2 * EDGE, height: 800 - 80 - 2 * EDGE });
    // A screen shorter than the bar: no room, and still below the bar.
    expect(clampRect({ x: 100, y: 0, width: 600, height: 400 }, { width: 700, height: 120, top: 125 })).toEqual({ x: 700 - EDGE - 600, y: 125 + EDGE, width: 600, height: 0 });
  });
});

describe('defaultRect and maximizedRect', () => {
  it('opens 800 × 600 at most in the middle of the room, a little above the middle of the screen', () => {
    expect(defaultRect({ x: 0, width: 892 }, 800)).toEqual({ x: 46, y: 80, width: 800, height: 600 });
    expect(defaultRect({ x: 0, width: 700 }, 500)).toEqual({ x: 24, y: 40, width: 652, height: 380 });
  });

  it('made large, fills the room 16px in, above the key guide along the bottom, or 16px above the bottom without it (055)', () => {
    expect(maximizedRect({ x: 0, width: 892 }, 800)).toEqual({ x: 16, y: 16, width: 860, height: 720 });
    expect(maximizedRect({ x: 0, width: 892 }, 800, 64)).toEqual({ x: 16, y: 16, width: 860, height: 720 });
    expect(maximizedRect({ x: 0, width: 892 }, 800, 16)).toEqual({ x: 16, y: 16, width: 860, height: 768 });
  });

  it('opens and is made large below the top bar, in the room under it (061)', () => {
    // The room under an 80px bar is 720px high: 600px in its middle, a little above.
    expect(defaultRect({ x: 0, width: 892, top: 80 }, 800)).toEqual({ x: 46, y: 80 + 40, width: 800, height: 600 });
    expect(defaultRect({ x: 0, width: 700, top: 80 }, 500)).toEqual({ x: 24, y: 80 + 40, width: 652, height: 300 });
    expect(defaultRect({ x: 0, width: 892, top: 0 }, 800)).toEqual(defaultRect({ x: 0, width: 892 }, 800));
    expect(maximizedRect({ x: 0, width: 892, top: 80 }, 800, 16)).toEqual({ x: 16, y: 96, width: 860, height: 800 - 80 - 16 - 16 });
    expect(maximizedRect({ x: 0, width: 892, top: 80 }, 800)).toEqual({ x: 16, y: 96, width: 860, height: 800 - 80 - 16 - 64 });
  });
});

describe('readSaved', () => {
  it('reads a kept place', () => {
    expect(readSaved('{"x":1,"y":2,"width":300,"height":400,"maximized":true}')).toEqual({ rect: { x: 1, y: 2, width: 300, height: 400 }, maximized: true });
    expect(readSaved('{"x":1,"y":2,"width":300,"height":400}')).toEqual({ rect: { x: 1, y: 2, width: 300, height: 400 }, maximized: false });
  });

  it('reads a large window that has no place of its own yet', () => {
    expect(readSaved('{"maximized":true}')).toEqual({ maximized: true });
    expect(readSaved('{"x":1,"y":2,"width":0,"height":400,"maximized":true}')).toEqual({ maximized: true });
  });

  it('reads nothing from what is not a place, or a size of 0 or less', () => {
    for (const text of [null, '', 'not json', 'null', '[]', '7', '{"maximized":"true"}', '{"x":1,"y":2,"width":"300","height":400}', '{"x":1,"y":2,"width":1e999,"height":400}', '{"x":1,"y":2,"width":0,"height":400}', '{"x":1,"y":2,"width":300,"height":-1}']) {
      expect(readSaved(text)).toBeUndefined();
    }
  });
});

describe('cascadeRect (056)', () => {
  const screen = { width: 1000, height: 800 };
  it('opens a new window a step down and right of the one in front, the same size', () => {
    expect(CASCADE_STEP).toBe(32);
    expect(cascadeRect({ x: 100, y: 80, width: 500, height: 400 }, screen)).toEqual({ x: 132, y: 112, width: 500, height: 400 });
  });

  it('starts again near the top left when the step would leave the room', () => {
    expect(cascadeRect({ x: 480, y: 80, width: 500, height: 400 }, screen)).toEqual({ x: EDGE + 32, y: EDGE + 32, width: 500, height: 400 });
    expect(cascadeRect({ x: 100, y: 380, width: 500, height: 400 }, screen)).toEqual({ x: EDGE + 32, y: EDGE + 32, width: 500, height: 400 });
  });

  it('keeps a window as large as the room on it', () => {
    expect(cascadeRect({ x: 8, y: 8, width: 984, height: 784 }, screen)).toEqual({ x: 8, y: 8, width: 984, height: 784 });
  });

  it('starts again near the top left of the room below the top bar (061)', () => {
    const below = { ...screen, top: 80 };
    expect(cascadeRect({ x: 100, y: 120, width: 500, height: 400 }, below)).toEqual({ x: 132, y: 152, width: 500, height: 400 });
    expect(cascadeRect({ x: 480, y: 120, width: 500, height: 400 }, below)).toEqual({ x: EDGE + 32, y: 80 + EDGE + 32, width: 500, height: 400 });
    expect(cascadeRect({ x: 100, y: 380, width: 500, height: 400 }, below)).toEqual({ x: EDGE + 32, y: 80 + EDGE + 32, width: 500, height: 400 });
    // A window as tall as the room below the bar stays on it, under the bar.
    expect(cascadeRect({ x: 8, y: 88, width: 984, height: 704 }, below)).toEqual({ x: 8, y: 88, width: 984, height: 704 });
  });
});
