// Turns the Chrome bookmark tree into the flat list of cards the gallery shows.

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  /** Names of the folders above the bookmark, outermost first (e.g. ["북마크바", "음악"]). */
  folderPath: string[];
}

/** Bookmarks in tree order (the order Chrome's bookmark manager shows), folders excluded. */
export function flattenBookmarks(tree: chrome.bookmarks.BookmarkTreeNode[]): BookmarkItem[] {
  const items: BookmarkItem[] = [];
  // The tree has one unnamed root whose children are the top-level folders; skip its name.
  const visit = (node: chrome.bookmarks.BookmarkTreeNode, path: string[]) => {
    if (node.url !== undefined) {
      items.push({ id: node.id, title: node.title, url: node.url, folderPath: path });
      return;
    }
    const childPath = node.parentId === undefined ? path : [...path, node.title];
    for (const child of node.children ?? []) visit(child, childPath);
  };
  for (const root of tree) visit(root, []);
  return items;
}

/** Host name without a leading "www.", or "" when the URL has none. */
export function displayHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** Text shown as the card title: the bookmark title, else its host, else the raw URL. */
export function displayTitle(item: Pick<BookmarkItem, 'title' | 'url'>): string {
  return item.title.trim() || displayHost(item.url) || item.url;
}

/** Bookmarklets (javascript: URLs) cannot run from an extension page, so they get no link. */
export function isOpenable(url: string): boolean {
  return !/^\s*javascript:/i.test(url);
}
