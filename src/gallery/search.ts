// Searching bookmarks: every term must be part of the bookmark's title, address, site, folder path
// or one of its tags; a term typed with "#" in front is looked for in tags only. (Until 054 a second
// scope, 태그, looked for every term in tags only: "#" does that, so the scope buttons went.) Terms
// are compared case-insensitively (tags.ts `fold`), with each bookmark's texts folded once (searchText)
// and not again at every letter typed (079).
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

/** A Searchable's texts as the terms are compared with them (079). */
export interface SearchText {
  title: string;
  tags: readonly string[];
  host: string;
  /** The address, as written and with its percent-escapes decoded (a Korean path matches), and the folders. */
  rest: string;
}

/** The texts `target` is searched by, made once for all the searches until it changes. */
export function searchText(target: Searchable): SearchText {
  return {
    title: fold(target.title),
    tags: target.tags.map(fold),
    host: fold(target.host),
    rest: fold([target.url, decoded(target.url), ...target.folders].join('\n')),
  };
}

/** True when the query is exactly the tag chip `tag` (its words, in order, each with "#"). */
export function isTagQuery(tag: string, terms: readonly SearchTerm[]): boolean {
  const tagTerms = parseSearch(tag);
  return tagTerms.length > 0 && tagTerms.length === terms.length && tagTerms.every((term, i) => term.text === terms[i]!.text && terms[i]!.tag);
}

/**
 * How well `text` matches the terms, for ordering the results (047), higher first; 0 when one of them is
 * not found anywhere in it, and without terms. Each term adds where it is found best: the title starting
 * with it 5, the title holding it 4, a tag being it 3 (holding it 2), the site 1.5, the address or a
 * folder 1. Terms with "#" are looked for in tags only.
 */
export function searchScore({ title, tags, host, rest }: SearchText, terms: readonly SearchTerm[]): number {
  let score = 0;
  for (const { text, tag } of terms) {
    const inTags = tags.includes(text) ? 3 : tags.some((name) => name.includes(text)) ? 2 : 0;
    const found = tag
      ? inTags
      : Math.max(title.startsWith(text) ? 5 : title.includes(text) ? 4 : 0, inTags, host.includes(text) ? 1.5 : 0, rest.includes(text) ? 1 : 0);
    if (found === 0) return 0;
    score += found;
  }
  return score;
}

/** The entries every term is found in, the best matches first (047); equal ones by `at` (their place in the chosen sort). */
export function ranked<T extends { text: SearchText; at: number }>(entries: readonly T[], terms: readonly SearchTerm[]): T[] {
  return entries
    .map((entry) => ({ entry, score: searchScore(entry.text, terms) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.entry.at - b.entry.at)
    .map(({ entry }) => entry);
}
