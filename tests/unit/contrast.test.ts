import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BACKDROPS } from '../../src/gallery/backdrop';

/** Red, green, blue (0-255) and alpha (0-1). */
type Color = [number, number, number, number];

const css = readFileSync(new URL('../../src/gallery/styles/tokens.css', import.meta.url), 'utf8');

/** The tokens of the block that starts with `start`. */
function tokens(start: string): Map<string, string> {
  const from = css.indexOf(start);
  expect(from, start).toBeGreaterThanOrEqual(0);
  const block = css.slice(from, css.indexOf('\n}', from));
  return new Map([...block.matchAll(/^ {2}(--[\w-]+): ([^;]+);$/gm)].map(([, name, value]) => [name!, value!]));
}

function color(value: string): Color {
  const hex = /^#([0-9a-f]{6})$/.exec(value)?.[1];
  if (hex) return [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16)).concat(1) as Color;
  const [red, green, blue, alpha = 1] = value.match(/[\d.]+/g)!.map(Number);
  return [red!, green!, blue!, alpha];
}

/** `layers` (colors, some see-through) drawn one over the other on `page`. */
const drawn = (page: Color, ...layers: Color[]): Color =>
  layers.reduce((under, over) => over.map((part, at) => (at === 3 ? 1 : part * over[3] + under[at]! * (1 - over[3]))) as Color, page);

/** WCAG's relative luminance. */
function luminance(of: Color): number {
  const [red, green, blue] = of.slice(0, 3).map((part) => (part <= 10.31475 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
}

function contrast(one: Color, other: Color): number {
  const [dark, bright] = [luminance(one), luminance(other)].sort((a, b) => a - b);
  return (bright! + 0.05) / (dark! + 0.05);
}

// What a see-through box lies on at worst: the pixel of the five pictures (041), under their veil, that
// is hardest to read on below the top bar of a 1440x900 window (079), a dark one of 성운 in the light
// theme and the moon of 바다 in the dark theme (a little brighter, for the picture's drift). The search
// pill brightens when focused in the light theme only: in the dark theme its hint would drop to 3.7:1.
// The section's tools lie on the picture itself and the folders of an open tag on its box, as glass
// (pointed at or not): in the dark theme, which lets the moon through it, the tools have a box like the
// tiles' and the folders' numbers the words' color (styles/over-picture.css).
const PAGES = [
  {
    theme: 'light' as const,
    start: ":root,\n.palette-scope[data-preview='light']",
    page: [144, 146, 157, 1] as Color,
    pills: ['surface', 'surface-hover'],
    glass: [['text', 'surface'], ['text', 'surface-hover'], ['text-dim', 'tile-bg', 'surface'], ['text-dim', 'tile-bg', 'surface-hover']],
  },
  {
    theme: 'dark' as const,
    start: ":root[data-theme='dark'],\n.palette-scope[data-preview='dark']",
    page: [119, 123, 135, 1] as Color,
    pills: ['surface'],
    glass: [['text', 'tile-bg'], ['text', 'tile-bg', 'surface'], ['text', 'tile-bg', 'surface-hover']],
  },
];

describe.each(PAGES)('the focus rings of the $theme theme (080)', ({ theme, start, page }) => {
  it('have a contrast of 3:1 or more on what they lie on: the top bar, a box, a plain backdrop, the band round them on a picture', () => {
    const token = tokens(start);
    const plain = BACKDROPS.filter((backdrop) => backdrop.paint[theme].layer === 'none').map((backdrop) => backdrop.paint[theme].color);
    // 테마색 is the page's own color, as is the band (styles/over-picture.css).
    expect(plain).toContain('var(--bg)');
    const low: string[] = [];
    for (const ring of ['accent', 'ring']) {
      const drawnRing = color(token.get(`--${ring}`)!);
      for (const box of ['header-bg', 'tile-bg', 'panel-bg', 'surface-strong']) {
        const value = contrast(drawnRing, drawn(page, color(token.get(`--${box}`)!)));
        if (value < 3) low.push(`${ring} on ${box}: ${value.toFixed(2)}`);
      }
      for (const back of plain) {
        const value = contrast(drawnRing, color(back === 'var(--bg)' ? token.get('--bg')! : back));
        if (value < 3) low.push(`${ring} on ${back}: ${value.toFixed(2)}`);
      }
    }
    expect(low).toEqual([]);
  });
});

describe.each(PAGES)('the small words of the $theme theme', ({ start, page, pills, glass }) => {
  it('have a contrast of 4.5:1 or more on what they lie on, over every backdrop (079)', () => {
    const token = tokens(start);
    const of = (name: string) => {
      expect(token.has(`--${name}`), name).toBe(true);
      return color(token.get(`--${name}`)!);
    };
    const low: string[] = [];
    const check = (words: string, ...layers: string[]) => {
      const value = contrast(of(words), drawn(page, ...layers.map(of)));
      if (value < 4.5) low.push(`${words} on ${layers.join(' + ')}: ${value.toFixed(2)}`);
    };
    for (const words of ['text', 'text-dim', 'text-faint']) for (const box of ['surface-strong', 'panel-bg', 'tile-bg']) check(words, box);
    // The search field's hint, in the top bar's glass.
    for (const pill of pills) check('text-dim', 'header-bg', pill);
    // Every other field's hint.
    check('text-dim', 'panel-bg', 'field');
    for (const [words, ...layers] of glass) check(words!, ...layers);
    for (const box of ['tile-bg', 'surface-strong', 'panel-bg']) check('accent-ink', box, 'accent-soft');
    check('accent-text', 'accent');
    check('warning-text', 'warning');
    // The 되돌리기 of a problem's toast: a solid button on the warning color (079).
    check('text', 'warning', 'surface-strong');
    expect(low).toEqual([]);
  });
});
