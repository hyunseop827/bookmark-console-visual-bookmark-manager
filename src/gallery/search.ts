// Searching bookmarks: every term must be part of the bookmark's title, address, site, folder path
// or one of its tags; a term typed with "#" in front is looked for in tags only. (Until 054 a second
// scope, 태그, looked for every term in tags only: "#" does that, so the scope buttons went.) Terms
// are compared case-insensitively (tags.ts `fold`).
import { TERM_SEPARATORS, fold } from './tags';

/** One search term: its text (folded, without "#"), and whether it was typed with "#" (tags only). */
export interface SearchTerm {
  text: string;
  tag: boolean;
}

/** The terms of a query: split on whitespace and commas; "#" in front marks a tag term. */
export function parseSearch(query: string): SearchTerm[] {
  return query
    .split(TERM_SEPARATORS)
    .map((raw) => ({ text: fold(raw.replace(/^#+/, '')), tag: raw.startsWith('#') }))
    .filter((term) => term.text !== '');
}

/** What a bookmark is searched by. */
export interface Searchable {
  title: string;
  url: string;
  host: string;
  folders: readonly string[];
  tags: readonly string[];
}

/** `url` with every percent-escape decoded (reserved characters too: `%2F` is "/"), or as it is when it cannot be. */
function decoded(url: string): string {
  try {
    return decodeURIComponent(url);
  } catch {
    return url;
  }
}

/**
 * True when every term is found (an empty query matches everything). The address is searched as
 * written and with its percent-escapes decoded (a Korean path matches).
 */
export function matchesSearch(target: Searchable, terms: readonly SearchTerm[]): boolean {
  if (terms.length === 0) return true;
  const tags = target.tags.map(fold);
  const inTags = (text: string) => tags.some((tag) => tag.includes(text));
  const text = fold([target.title, target.url, decoded(target.url), target.host, ...target.folders].join('\n'));
  return terms.every((term) => inTags(term.text) || (!term.tag && text.includes(term.text)));
}

/** True when the query is exactly the tag chip `tag` (its words, in order, each with "#"). */
export function isTagQuery(tag: string, terms: readonly SearchTerm[]): boolean {
  const tagTerms = parseSearch(tag);
  return tagTerms.length > 0 && tagTerms.length === terms.length && tagTerms.every((term, i) => term.text === terms[i]!.text && terms[i]!.tag);
}

/**
 * How well `target` matches the terms, for ordering the results (047), higher first; 0 when it does
 * not match. Each term adds where it is found best: the title starting with it 5, the title holding
 * it 4, a tag being it 3 (holding it 2), the site 1.5, the address or a folder 1. Terms with "#"
 * count only in tags.
 */
export function searchScore(target: Searchable, terms: readonly SearchTerm[]): number {
  if (terms.length === 0 || !matchesSearch(target, terms)) return 0;
  const title = fold(target.title);
  const tags = target.tags.map(fold);
  const host = fold(target.host);
  const rest = fold([target.url, decoded(target.url), ...target.folders].join('\n'));
  let score = 0;
  for (const { text, tag } of terms) {
    const inTags = tags.includes(text) ? 3 : tags.some((name) => name.includes(text)) ? 2 : 0;
    if (tag) {
      score += inTags;
      continue;
    }
    score += Math.max(title.startsWith(text) ? 5 : title.includes(text) ? 4 : 0, inTags, host.includes(text) ? 1.5 : 0, rest.includes(text) ? 1 : 0);
  }
  return score;
}
