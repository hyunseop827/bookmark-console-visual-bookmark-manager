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
