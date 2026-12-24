// Turns the Chrome bookmark tree into the flat list of cards the gallery shows.
import { t } from './i18n';
import { hostToUnicode } from './punycode';

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  /**
   * Names of the folders above the bookmark, outermost first, from below the bookmark bar (054: the
   * bar is the gallery's outer view itself, so it is not named): ["음악"] in 북마크바 › 음악, [] right
   * in the bar, ["기타 북마크"] in another top-level folder.
   */
  folderPath: string[];
  /** Id of the folder the bookmark is in (078: the tag view's folder chips). */
  parentId: string;
  /** False for bookmarks Chrome does not let extensions change (managed by an administrator). */
  editable: boolean;
}

/** Bookmarks in tree order (the order Chrome's bookmark manager shows), folders excluded. */
export function flattenBookmarks(tree: chrome.bookmarks.BookmarkTreeNode[]): BookmarkItem[] {
  const items: BookmarkItem[] = [];
  // The tree has one unnamed root whose children are the top-level folders; skip its name, and the
  // bookmark bar's.
  const barId = bookmarkBar(tree[0]?.children ?? [])?.id;
  const visit = (node: chrome.bookmarks.BookmarkTreeNode, path: string[], parentId: string) => {
    if (node.url !== undefined) {
      items.push({
        id: node.id,
        title: node.title,
        url: node.url,
        folderPath: path,
        parentId,
        editable: node.unmodifiable === undefined,
      });
      return;
    }
    const childPath = node.parentId === undefined || node.id === barId ? path : [...path, node.title];
    for (const child of node.children ?? []) visit(child, childPath, node.id);
  };
  for (const root of tree) visit(root, [], root.parentId ?? '');
  return items;
}

type BookmarkNode = chrome.bookmarks.BookmarkTreeNode;

const isBar = (node: BookmarkNode) => node.folderType === 'bookmarks-bar';

/**
 * The bookmark bar among the top-level folders `top` (080). Since Chrome 134 there may be two: the account's,
 * which Chrome syncs, and one of bookmarks on this device only. It is the account's, unless only the other
 * has anything in it; the first folder where Chrome does not say which is which.
 */
export function bookmarkBar(top: readonly BookmarkNode[]): BookmarkNode | undefined {
  const bars = top.filter(isBar);
  const filled = bars.filter((bar) => (bar.children?.length ?? 0) > 0);
  const among = filled.length > 0 ? filled : bars;
  return among.find((bar) => bar.syncing) ?? among[0] ?? top[0];
}

/** Whether `top` holds two sets of top-level folders (080): the account's, and this device's. */
const twoSets = (top: readonly BookmarkNode[]) => top.filter(isBar).length > 1;

/**
 * Where top-level folder `node` stands among `top`: its position (0 the bookmark bar, 1 other bookmarks, 2
 * mobile bookmarks), the same on every PC whatever its names. Where there are two sets (080), its position
 * in its own: the same place in both, so that no folder's place changes as one of the sets comes or goes
 * (signing in and out), nor differs from a PC's with one.
 */
export function topPlace(top: readonly BookmarkNode[], node: BookmarkNode): string {
  const own = twoSets(top) ? top.filter((other) => other.syncing === node.syncing) : top;
  return String(own.indexOf(node));
}

/**
 * Chrome's bookmarks as the pages show them. Of two sets of top-level folders (080) the account's come
 * first, whichever Chrome lists first, so that of a page in both the account's bookmark is the one kept
 * (중복); and those on this device only are named so, as Chrome gives both sets the same names.
 */
export async function readBookmarkTree(): Promise<BookmarkNode[]> {
  const tree = await chrome.bookmarks.getTree();
  const top = tree[0]?.children ?? [];
  if (twoSets(top)) {
    top.sort((a, b) => Number(b.syncing) - Number(a.syncing));
    for (const node of top) if (!node.syncing && node.unmodifiable === undefined) node.title = t('folder.deviceOnly', { name: node.title });
  }
  return tree;
}

/** Every bookmark and folder of `tree` by its id, put in `into`. */
export function nodesOf(tree: readonly BookmarkNode[], into = new Map<string, BookmarkNode>()): Map<string, BookmarkNode> {
  for (const node of tree) {
    into.set(node.id, node);
    nodesOf(node.children ?? [], into);
  }
  return into;
}

/** What a folder holds: direct children (`bookmarks`, `folders`) or everything below it. */
export function countContents(folder: BookmarkNode, deep = false): { bookmarks: number; folders: number } {
  let bookmarks = 0;
  let folders = 0;
  for (const child of folder.children ?? []) {
    if (child.url !== undefined) {
      bookmarks += 1;
      continue;
    }
    folders += 1;
    if (deep) {
      const inner = countContents(child, true);
      bookmarks += inner.bookmarks;
      folders += inner.folders;
    }
  }
  return { bookmarks, folders };
}

/**
 * The folders of the gallery's outer view: the bookmark bar (shown opened, as the outer view
 * itself) and the other top-level folders (Other bookmarks, Mobile bookmarks...) that are not empty.
 */
export function topLevel(tree: BookmarkNode[]): { bar: BookmarkNode | undefined; others: BookmarkNode[] } {
  const top = tree[0]?.children ?? [];
  const bar = bookmarkBar(top);
  return { bar, others: top.filter((node) => node !== bar && (node.children?.length ?? 0) > 0) };
}

/**
 * The folders from the outer view down to `id`, outermost first, as the folder window's path shows
 * them: folders inside the bookmark bar start below it (the bar is the outer view); folders in
 * another top-level folder start with that folder.
 */
export function folderTrail(nodesById: ReadonlyMap<string, BookmarkNode>, id: string, barId: string | undefined): BookmarkNode[] {
  const trail: BookmarkNode[] = [];
  for (let node = nodesById.get(id); node && node.parentId !== undefined && node.id !== barId; node = nodesById.get(node.parentId)) {
    trail.unshift(node);
  }
  return trail;
}

/** True for folders and bookmarks the gallery may rename, move or delete: not top-level, not managed. */
export function isChangeable(node: BookmarkNode, rootId: string | undefined): boolean {
  return node.unmodifiable === undefined && node.parentId !== undefined && node.parentId !== rootId;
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
  try {
    return new URL(url).protocol !== 'javascript:';
  } catch {
    return !/^\s*javascript:/i.test(url);
  }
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
