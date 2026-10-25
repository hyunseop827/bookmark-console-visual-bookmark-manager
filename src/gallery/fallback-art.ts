// Placeholder thumbnail for cards without an image: a gradient picked from the host name and
// the first letter of the title. It needs no `favicon` permission.

/** First user-visible character of `text`, upper-cased; "?" when there is none. */
export function initialOf(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '?';
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const first = segmenter.segment(trimmed)[Symbol.iterator]().next().value?.segment ?? '?';
  return first.toLocaleUpperCase();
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
