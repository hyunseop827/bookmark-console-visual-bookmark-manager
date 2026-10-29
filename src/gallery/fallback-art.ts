// Placeholder thumbnail for cards without an image: a gradient picked from the host name and
// the first letter of the title. It needs no `favicon` permission.
import { trimBlank } from './bookmarks';

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

function firstGrapheme(text: string): string | undefined {
  return segmenter.segment(text)[Symbol.iterator]().next().value?.segment;
}

/**
 * First user-visible character of `text`, upper-cased; "?" when there is none. When upper-casing
 * would turn it into several letters (ß → SS), the original letter is kept.
 */
export function initialOf(text: string): string {
  const first = firstGrapheme(trimBlank(text));
  if (!first) return '?';
  const upper = first.toLocaleUpperCase();
  return firstGrapheme(upper) === upper ? upper : first;
}

/** Stable hue in [0, 360) for `key` (FNV-1a hash), so the same site always gets the same colors. */
export function hueOf(key: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % 360;
}

/**
 * Hues the art is drawn in: blues, violets, pinks and teals, leaving out the oranges, yellows and
 * olives that turn muddy (brown) in the dark theme.
 */
export const ART_HUES = [200, 215, 228, 242, 256, 270, 285, 300, 318, 334, 182, 166] as const;

/** The art hue for `key`: one of ART_HUES, picked by hueOf, so the same site keeps its color. */
export function artHueOf(key: string): number {
  return ART_HUES[hueOf(key) % ART_HUES.length]!;
}
