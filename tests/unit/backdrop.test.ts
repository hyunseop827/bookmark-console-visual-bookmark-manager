import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BACKDROPS,
  BACKDROP_GROUPS,
  BACKDROP_KEY,
  DEFAULT_BACKDROP,
  backdropMenu,
  isBackdropId,
  paintOf,
  readBackdrop,
  type Backdrop,
} from '../../src/gallery/backdrop';

describe('BACKDROPS', () => {
  it('have unique ids, known groups, and a paint for each theme', () => {
    expect(new Set(BACKDROPS.map((backdrop) => backdrop.id)).size).toBe(BACKDROPS.length);
    const groups = new Set(BACKDROP_GROUPS.map((entry) => entry.group));
    for (const backdrop of BACKDROPS) {
      expect(groups.has(backdrop.group)).toBe(true);
      for (const theme of ['light', 'dark'] as const) {
        expect(backdrop.paint[theme].color).not.toBe('');
        expect(['picture', 'none']).toContain(backdrop.paint[theme].layer);
        // A picture has its image; nothing else has one.
        expect(backdrop.paint[theme].image !== undefined).toBe(backdrop.paint[theme].layer === 'picture');
      }
    }
  });

  it('start with five pictures, 오로라 the default, each a file in src/gallery/backdrops', () => {
    expect(BACKDROPS[0]?.id).toBe(DEFAULT_BACKDROP);
    expect(DEFAULT_BACKDROP).toBe('picture-aurora');
    const pictures = BACKDROPS.filter((backdrop) => backdrop.group === 'default');
    expect(pictures.map((backdrop) => backdrop.label)).toEqual(['오로라', '밤바다', '노을', '성운', '안개 숲']);
    for (const backdrop of pictures) {
      expect(backdrop.paint.light).toEqual(backdrop.paint.dark);
      expect(backdrop.paint.dark.layer).toBe('picture');
      expect(existsSync(new URL(`../../src/gallery/${backdrop.paint.dark.image}`, import.meta.url))).toBe(true);
    }
    expect(paintOf(DEFAULT_BACKDROP, 'dark')).toEqual({ color: 'var(--bg)', layer: 'picture', image: 'backdrops/aurora.svg' });
  });

  it('include plain colors that draw nothing over them, pale in light and deep in dark', () => {
    const solids = BACKDROPS.filter((backdrop) => backdrop.group === 'solid');
    expect(solids.length).toBeGreaterThan(1);
    const lightness = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
      return (Math.max(r!, g!, b!) + Math.min(r!, g!, b!)) / 2 / 255;
    };
    for (const backdrop of solids) {
      expect(backdrop.paint.light.layer).toBe('none');
      expect(backdrop.paint.dark.layer).toBe('none');
      if (backdrop.paint.light.color.startsWith('#')) {
        expect(lightness(backdrop.paint.light.color)).toBeGreaterThan(0.85);
        expect(lightness(backdrop.paint.dark.color)).toBeLessThan(0.15);
      }
    }
  });
});

describe('isBackdropId and paintOf', () => {
  it('know the listed ids only', () => {
    for (const backdrop of BACKDROPS) expect(isBackdropId(backdrop.id)).toBe(true);
    // `default` was 034's light ribbons, gone in 041.
    for (const value of ['', 'default', 'Default', 'solid', 'ribbon', 'picture-', null, undefined, 3]) expect(isBackdropId(value)).toBe(false);
  });

  it('paint an unknown id as the default backdrop', () => {
    expect(paintOf('nope', 'light')).toEqual(paintOf(DEFAULT_BACKDROP, 'light'));
  });

  it('paint per theme', () => {
    expect(paintOf('solid-navy', 'light').color).not.toBe(paintOf('solid-navy', 'dark').color);
  });
});

describe('backdropMenu', () => {
  it('groups the backdrops in the group order and leaves out empty groups', () => {
    const menu = backdropMenu();
    expect(menu.map((entry) => entry.label)).toEqual(['기본', '단색']);
    expect(menu.flatMap((entry) => entry.backdrops)).toEqual(BACKDROPS);
  });

  it('takes a backdrop made for a theme into its own group, with its own layer per theme', () => {
    const made: Backdrop = {
      id: 'theme-night',
      label: '밤하늘',
      name: '밤하늘',
      group: 'theme',
      paint: { light: { color: '#dde4f5', layer: 'none' }, dark: { color: '#03050d', layer: 'picture', image: 'backdrops/night.svg' } },
    };
    const backdrops = [...BACKDROPS, made];
    const menu = backdropMenu(backdrops);
    expect(menu.map((entry) => entry.label)).toEqual(['기본', '단색', '테마']);
    expect(menu[2]?.backdrops).toEqual([made]);
    expect(isBackdropId('theme-night', backdrops)).toBe(true);
    expect(paintOf('theme-night', 'dark', backdrops)).toEqual({ color: '#03050d', layer: 'picture', image: 'backdrops/night.svg' });
  });
});

describe('readBackdrop', () => {
  afterEach(() => vi.unstubAllGlobals());

  function stub(saved: string | null, chosen?: string, throws = false) {
    vi.stubGlobal('document', { documentElement: { dataset: chosen === undefined ? {} : { backdropChoice: chosen } } });
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => {
        if (throws) throw new Error('blocked');
        return key === BACKDROP_KEY ? saved : null;
      },
    });
  }

  it('reads what this PC kept, the default for nothing or an unknown id', () => {
    stub('solid-forest');
    expect(readBackdrop()).toBe('solid-forest');
    stub(null);
    expect(readBackdrop()).toBe(DEFAULT_BACKDROP);
    stub('gone');
    expect(readBackdrop()).toBe(DEFAULT_BACKDROP);
  });

  it('prefers the choice made on this page, and is the default without storage', () => {
    stub('solid-forest', 'solid-rose');
    expect(readBackdrop()).toBe('solid-rose');
    stub(null, undefined, true);
    expect(readBackdrop()).toBe(DEFAULT_BACKDROP);
  });
});
