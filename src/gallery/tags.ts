// Tag input parsing and tag search.
import { cleanTag, normalizeTags } from '../storage/metadata-store';

/**
 * Separators between tags typed into the tag field: whitespace (tags are single words, like
 * hashtags) and commas (also full-width and ideographic).
 */
const TAG_SEPARATOR = /[\s,，、]/;
/** Separators between search terms: whitespace and the same commas. */
const TERM_SEPARATORS = /[\s,，、]+/;

/** The words of text typed into the tag field, as typed: split on separators, empty ones dropped. */
export function tagWords(text: string): string[] {
  return text.split(TAG_SEPARATOR).filter((word) => tagOfWord(word) !== '');
}

/** The tag a typed word stands for: leading "#" dropped, then cleanTag ("" when nothing is left). */
export function tagOfWord(word: string): string {
  return cleanTag(word.replace(/^#+/, ''));
}

/** "#힙합, lofi  #재즈" → ["힙합", "lofi", "재즈"]: tagWords, tagOfWord, then normalizeTags. */
export function parseTagInput(text: string): string[] {
  return normalizeTags(tagWords(text).map(tagOfWord));
}

/**
 * Splits text typed into the tag field at its last separator: the words before it are finished
 * (as typed), the text after it is still being typed. "힙합 lo" → { words: ["힙합"], rest: "lo" }.
 */
export function splitTypedTags(text: string): { words: string[]; rest: string } {
  const parts = text.split(TAG_SEPARATOR);
  const rest = parts.pop() ?? '';
  return { words: tagWords(parts.join(',')), rest };
}

function fold(text: string): string {
  return text.normalize('NFC').toLowerCase();
}

/** Search terms of a query: split on whitespace and commas, "#" dropped, compared case-insensitively. */
export function parseQuery(query: string): string[] {
  return query
    .split(TERM_SEPARATORS)
    .map((term) => fold(term.replace(/^#+/, '')))
    .filter(Boolean);
}

/** True when every term is part of some tag (an empty query matches everything). */
export function matchesTags(tags: readonly string[], terms: readonly string[]): boolean {
  if (terms.length === 0) return true;
  const folded = tags.map(fold);
  return terms.every((term) => folded.some((tag) => tag.includes(term)));
}
