// Searching bookmarks, in one of two scopes chosen beside the search field: 전체 (all), where every
// term must be part of the bookmark's title, address, site, folder path or one of its tags, and
// 태그 (tags), where every term must be part of a tag. A term typed with "#" in front is looked for
// in tags only, in either scope. Terms are compared case-insensitively (tags.ts `fold`).
import { TERM_SEPARATORS, fold } from './tags';

export type SearchMode = 'all' | 'tags';

/** The scopes, in the order the buttons show them. */
export const SEARCH_MODES: readonly { value: SearchMode; label: string; placeholder: string }[] = [
  { value: 'all', label: '전체', placeholder: '제목·주소·태그 검색' },
  { value: 'tags', label: '태그', placeholder: '태그 검색 (예: 힙합)' },
];

export function isSearchMode(value: unknown): value is SearchMode {
  return SEARCH_MODES.some((mode) => mode.value === value);
}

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
 * True when every term is found where `mode` looks (an empty query matches everything). The
 * address is searched as written and with its percent-escapes decoded (a Korean path matches).
 */
export function matchesSearch(target: Searchable, terms: readonly SearchTerm[], mode: SearchMode): boolean {
  if (terms.length === 0) return true;
  const tags = target.tags.map(fold);
  const inTags = (text: string) => tags.some((tag) => tag.includes(text));
  if (mode === 'tags') return terms.every((term) => inTags(term.text));
  const text = fold([target.title, target.url, decoded(target.url), target.host, ...target.folders].join('\n'));
  return terms.every((term) => inTags(term.text) || (!term.tag && text.includes(term.text)));
}

/** True when the query is exactly the tag chip `tag` (its words, in order) looked for in tags. */
export function isTagQuery(tag: string, terms: readonly SearchTerm[], mode: SearchMode): boolean {
  const tagTerms = parseSearch(tag);
  return (
    tagTerms.length > 0 &&
    tagTerms.length === terms.length &&
    tagTerms.every((term, i) => term.text === terms[i]!.text && (mode === 'tags' || terms[i]!.tag))
  );
}
