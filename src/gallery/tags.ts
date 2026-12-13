// Tag input parsing (and what search shares with it: term separators, folding; search.ts).
import { cleanTag, isTooLong, normalizeTags } from '../storage/metadata-store';

/**
 * Separators between tags typed into the tag field: whitespace (tags are single words, like
 * hashtags) and commas (also full-width and ideographic).
 */
const TAG_SEPARATOR = /[\s,，、]/;
/** Separators between search terms: whitespace and the same commas. */
export const TERM_SEPARATORS = /[\s,，、]+/;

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

/** Why a name typed for a tag cannot be one (parseTagName). */
export type TagNameProblem = 'empty' | 'separator' | 'tooLong';

/**
 * The tag a name typed for a single tag stands for (078: renaming a tag), by the tag field's rules
 * (009): "#" (and blanks) in front dropped, then cleanTag. None when nothing is left (`empty`), when a
 * separator is left in it, which the tag field would split into several tags (`separator`: a space, a
 * comma), or when it is longer than MAX_TAG_LENGTH (`tooLong`). A tag saved earlier with a space in it
 * can so be renamed to a single word.
 */
export function parseTagName(text: string): { ok: true; tag: string } | { ok: false; reason: TagNameProblem } {
  const tag = tagOfWord(cleanTag(text).replace(/^[#\s]+/, ''));
  if (tag === '') return { ok: false, reason: 'empty' };
  if (TAG_SEPARATOR.test(tag)) return { ok: false, reason: 'separator' };
  if (isTooLong(tag)) return { ok: false, reason: 'tooLong' };
  return { ok: true, tag };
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

/** `text` as search compares it: NFC, lower case. (What tags are grouped by is metadata-store's tagKey, 078.) */
export function fold(text: string): string {
  return text.normalize('NFC').toLowerCase();
}
