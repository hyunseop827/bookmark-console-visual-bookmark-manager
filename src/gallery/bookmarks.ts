// Turns the Chrome bookmark tree into the flat list of cards the gallery shows.
import { hostToUnicode } from './punycode';

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  /** Names of the folders above the bookmark, outermost first (e.g. ["북마크바", "음악"]). */
  folderPath: string[];
  /** False for bookmarks Chrome does not let extensions change (managed by an administrator). */
  editable: boolean;
}

/** Bookmarks in tree order (the order Chrome's bookmark manager shows), folders excluded. */
export function flattenBookmarks(tree: chrome.bookmarks.BookmarkTreeNode[]): BookmarkItem[] {
  const items: BookmarkItem[] = [];
  // The tree has one unnamed root whose children are the top-level folders; skip its name.
  const visit = (node: chrome.bookmarks.BookmarkTreeNode, path: string[]) => {
    if (node.url !== undefined) {
      items.push({
        id: node.id,
        title: node.title,
        url: node.url,
        folderPath: path,
        editable: node.unmodifiable === undefined,
      });
      return;
    }
    const childPath = node.parentId === undefined ? path : [...path, node.title];
    for (const child of node.children ?? []) visit(child, childPath);
  };
  for (const root of tree) visit(root, []);
  return items;
}

/**
 * Whitespace and invisible characters: format characters (zero-width space, joiners, BOM...),
 * default-ignorable characters (Hangul fillers such as U+3164, variation selectors...) and the
 * blank braille pattern U+2800, which people use as "invisible" names. At the end, variation
 * selectors are kept because they belong to the emoji before them (❤️).
 */
const LEADING_BLANKS = /^[\s\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]+/u;
const TRAILING_BLANKS = /[\s\p{Cf}\u115f\u1160\u3164\uffa0\u2800]+$/u;

/** Tag characters spell out subdivision flags (🏴 + tags = England) and must stay after the 🏴. */
const TAG_CHAR = /[\u{E0020}-\u{E007F}]/u;

/** `text` without leading and trailing whitespace or invisible characters. */
export function trimBlank(text: string): string {
  const withoutLeading = text.replace(LEADING_BLANKS, '');
  const trailing = TRAILING_BLANKS.exec(withoutLeading);
  if (!trailing) return withoutLeading;
  // Keep the trailing run up to its last tag character, so a flag at the end stays whole.
  const run = [...trailing[0]];
  let keep = 0;
  run.forEach((char, index) => {
    if (TAG_CHAR.test(char)) keep = index + 1;
  });
  return withoutLeading.slice(0, trailing.index) + run.slice(0, keep).join('');
}

/** Host name in Unicode without a leading "www.", or "" when the URL has none. */
export function displayHost(url: string): string {
  try {
    return hostToUnicode(new URL(url).hostname).replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** Text shown as the card title: the bookmark title, else its host, else the raw URL. */
export function displayTitle(item: Pick<BookmarkItem, 'title' | 'url'>): string {
  return trimBlank(item.title) || displayHost(item.url) || item.url;
}

/** Text under the card title: "host · folder / subfolder", leaving out whichever part is empty. */
export function displayMeta(item: Pick<BookmarkItem, 'url' | 'folderPath'>): string {
  return [displayHost(item.url), item.folderPath.join(' / ')].filter(Boolean).join(' · ');
}

/** Bookmarklets (javascript: URLs) cannot run from an extension page, so they get no link. */
export function isOpenable(url: string): boolean {
  return !/^\s*javascript:/i.test(url);
}

/**
 * True when a plain link can open the URL. Chrome blocks links from a page to chrome:, file:,
 * data: and similar URLs, so those are opened with chrome.tabs.create instead.
 */
export function opensAsLink(url: string): boolean {
  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}
