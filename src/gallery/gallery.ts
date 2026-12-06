// Gallery page script: shows the bookmark bar's folders and bookmarks as tiles (other folders open
// in a folder panel beside them), all bookmarks while searching by tag, keeps tags in sync through the
// metadata store, and reloads when bookmarks or tags change in Chrome (including changes synced
// from other PCs). Folders and bookmarks are Chrome's own: creating, renaming, deleting and moving
// (dragging) here changes Chrome's bookmarks. Sorting only changes the view.
import { MetadataStore, type StoreError } from '../storage/metadata-store';
import { ThumbnailStore } from '../storage/thumbnail-store';
import { urlKey } from '../storage/url-key';
import {
  countContents,
  displayHost,
  displayTitle,
  flattenBookmarks,
  folderTrail,
  isChangeable,
  opensAsLink,
  topLevel,
  type BookmarkItem,
} from './bookmarks';
import type { PhotosChanged } from '../background/capture';
import { enableDrag, gapPlacement, placementAt, type Placement } from './drag';
import { folderName } from './folder-name';
import { startInlineEdit } from './inline-edit';
import { categoryTarget, tileTarget } from './keyboard-nav';
import { CATEGORIES, WHEEL_SIZE, duplicatesOf, isCategory, startShowing, turnWheel, wheelWindow, type Category } from './rail';
import { percent, startDock } from './dock';
import { startPalette } from './palette';
import { openGalleryKey, startShortcuts } from './shortcuts-window';
import { PhotoStore, preparePhoto } from './photo-store';
import { PlaylistThumbnails } from './playlist-thumbnails';
import {
  createCard,
  renderCards,
  renderTiles,
  setCardTags,
  setCardThumbnail,
  setCustomThumbnail,
  setExtraThumbnail,
  setFolderCardTitle,
  setWebPreview,
  FOLDER_PREVIEWS,
  type FolderPreview,
  type Tile,
} from './render';
import { SORT_ORDERS, isSortOrder, sortEntries, type SortKey, type SortOrder } from './sort';
import { startTagEdit } from './tag-editor';
import { TERM_SEPARATORS, fold } from './tags';
import { startThumbnailEditor } from './thumbnail-editor';
import { frameFolderWindow } from './folder-window';
import { VIEWS, alongTile, isView, readView, saveView, type View } from './view';
import { SEARCH_MODES, isSearchMode, isTagQuery, matchesSearch, parseSearch, searchScore, type SearchMode } from './search';
import { RECENT_FOLDERS_KEY, filterChoices, folderChoices, readRecent, withRecent, type FolderChoice } from './move-picker';
import { PREVIEW_ORIGINS, WebPreviews, isPublicWebUrl } from './web-previews';
import { parseYouTubeUrl, playlistOnlyId } from './youtube';

/** Bookmark events often come in bursts (imports, folder moves); reload once per burst. */
const RELOAD_DELAY_MS = 150;
/** How long a status message (such as a failed rename) stays visible. */
const STATUS_MS = 6000;
/** How long a message that can be undone stays (046). */
const UNDO_MS = 8000;
/** Storage usage is checked this long after tags change, once the debounced save has run. */
const USAGE_CHECK_DELAY_MS = 2500;
/** Where this PC keeps the chosen sort order (localStorage of the gallery page). */
const SORT_KEY = 'gallery.sort';
/** Where this PC keeps the chosen search scope (localStorage of the gallery page). */
const SEARCH_MODE_KEY = 'gallery.searchMode';
/** Shown when a tile is dropped before or after another of its folder while the view is sorted. */
const SORTED_REORDER_MESSAGE = '순서는 ‘북마크 순서’ 정렬에서만 바꿀 수 있습니다.';

/** `folder`: renaming a folder, `thumb`: a bookmark's thumbnail. */
type EditKind = 'rename' | 'tags' | 'folder' | 'thumb';
type BookmarkNode = chrome.bookmarks.BookmarkTreeNode;

const cards = document.getElementById('cards')!;
const folderWindow = document.getElementById('folder-window') as HTMLDialogElement;
const folderPath = document.getElementById('folder-path')!;
const folderCards = document.getElementById('folder-cards')!;
const dockAside = document.getElementById('dock')!;
const homeMain = document.querySelector<HTMLElement>('.home-main')!;
// The folder window floats over the gallery (044); it opens and grows in the room left of the dock.
const folderFrame = frameFolderWindow(
  folderWindow,
  document.getElementById('folder-window-bar')!,
  document.getElementById('folder-maximize') as HTMLButtonElement,
  () => {
    const dockBox = dockAside.getBoundingClientRect();
    return { x: 0, width: dockBox.width > 0 ? dockBox.left : window.innerWidth };
  },
);
const confirmDialog = document.getElementById('confirm') as HTMLDialogElement;
const confirmMessage = document.getElementById('confirm-message')!;
const nameDialog = document.getElementById('folder-name-dialog') as HTMLDialogElement;
const nameInput = document.getElementById('folder-name-input') as HTMLInputElement;
const nameCreate = document.getElementById('folder-name-create') as HTMLButtonElement;
const count = document.getElementById('count')!;
const status = document.getElementById('status')!;
const search = document.getElementById('search') as HTMLInputElement;
const tagBar = document.getElementById('tag-bar')!;
const noResults = document.getElementById('no-results')!;
const resultStatus = document.getElementById('result-status')!;
const storageWarning = document.getElementById('storage-warning')!;
const sortSelect = document.getElementById('sort') as HTMLSelectElement;
const searchModes = document.getElementById('search-modes')!;
const viewSelect = document.getElementById('view') as HTMLSelectElement;
const header = document.querySelector<HTMLElement>('.gallery-header')!;
const sectionCrumb = document.getElementById('section-crumb')!;
const sectionName = document.getElementById('section-name')!;
const sectionCount = document.getElementById('section-count')!;
const syncDot = document.getElementById('sync-dot')!;
const syncState = document.getElementById('sync-state')!;

/** The part of a tile that takes focus: a card's link, or a folder tile's open button. */
const TILE_FOCUS = 'a.card-link, .folder-open';
/** Keys that move between tiles or categories (the page does not scroll by them there). */
const MOVE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

let importing = false;
/** While a card is being edited, reloads and tag updates wait so the field is not wiped out. */
let editing = false;
/** While a tile is dragged, reloads wait too, so the dragged tile is not replaced mid-drag. */
let dragging = false;
let reloadPending = false;
let tagsPending = false;
/** Settles when the current edit has ended (including its save). */
let editDone: Promise<void> = Promise.resolve();
/** Bookmark id of the card being edited. */
let editingId: string | undefined;
/** The card action pressed last; only it opens once the previous edit ends. */
let requested: EditAction | undefined;
let statusTimer: ReturnType<typeof setTimeout> | undefined;
let usageTimer: ReturnType<typeof setTimeout> | undefined;
let items: BookmarkItem[] = [];
const itemsById = new Map<string, BookmarkItem>();
/** Every bookmark and folder of the last load, by id. */
const nodesById = new Map<string, BookmarkNode>();
let rootId: string | undefined;
let barId: string | undefined;
/** The outer view: the bookmark bar's contents, then the other top-level folders. */
let barTiles: Tile[] = [];
let otherTiles: Tile[] = [];
let sortOrder: SortOrder = readSortOrder();
let searchMode: SearchMode = readSearchMode();
let view: View = readView();
/** Random rank of each id while shuffled, kept so a redraw does not reshuffle. */
const shuffleRanks = new Map<string, number>();
/** Folder shown in the folder window while it is open. */
let openFolderId: string | undefined;
/** The outer folder tile the panel was opened from: focus goes back to it when the panel closes. */
let panelOpenerId: string | undefined;
/** True when the panel is being closed from the keyboard (Escape in it, or its close button). */
let closingByKeyboard = false;
/** True while the cards are the search view (every bookmark) rather than the outer view. */
let searching = false;
/** The category the rail shows while not searching (rail.ts). */
let category: Category = 'all';
/** The first tag the tag wheel shows. */
let wheelStart = 0;
/** Metadata key of each bookmark URL (see url-key.ts), computed once per URL. */
const keysByUrl = new Map<string, string>();
let reloadTimer: ReturnType<typeof setTimeout> | undefined;
/** Increases with every load; a load that finishes after a newer one started is dropped. */
let loadSeq = 0;
/** Persistent storage problems shown above the tag bar, by kind. */
const storageProblems = new Map<'unreadable' | 'quota' | 'nearLimit', string>();

const store = await MetadataStore.open();
const playlistThumbnails = new PlaylistThumbnails(chrome.storage.local);
try {
  await playlistThumbnails.load();
} catch {
  // Without the cache, playlists are asked again.
}
setExtraThumbnail((url) => {
  const id = playlistOnlyId(url);
  return id === undefined ? undefined : (playlistThumbnails.get(id) ?? undefined);
});
const webPreviews = new WebPreviews(chrome.storage.local);
try {
  await webPreviews.load();
} catch {
  // Without the cache, pages are asked again.
}
const previewButton = document.getElementById('web-previews') as HTMLButtonElement;
/** True while the user granted access to websites: web previews are fetched and shown. */
let previewsOn = await previewsGranted();
setWebPreview((url) => {
  const key = keysByUrl.get(url);
  return !previewsOn || key === undefined ? undefined : (webPreviews.get(key) ?? undefined);
});
const thumbnailStore = await ThumbnailStore.open();
const photos = await PhotoStore.open();
/** URL keys whose chosen thumbnail changed elsewhere while a card was edited; shown once it ends. */
const thumbnailsPending = new Set<string>();
// Chosen thumbnails come first: this PC's photo, then the synced address.
setCustomThumbnail((url) => {
  const key = keysByUrl.get(url);
  if (key === undefined) return [];
  return [photos.get(key), thumbnailStore.get(key)].filter((src) => src !== undefined);
});

/** The dock beside the tiles (dock.ts): what the chosen tile is, and what can be done with it. */
const dock = startDock({
  describe: (tile) => {
    const folderId = tile.dataset.folderId;
    if (folderId !== undefined) {
      const folder = nodesById.get(folderId);
      if (!folder) return undefined;
      const inside = countContents(folder);
      const parts = [inside.bookmarks > 0 ? `북마크 ${inside.bookmarks.toLocaleString('ko-KR')}` : '', inside.folders > 0 ? `폴더 ${inside.folders.toLocaleString('ko-KR')}` : ''].filter(Boolean);
      // The folders above it from the top, as a bookmark's path is (북마크바 › 음악).
      const trail: string[] = [];
      for (let parent = folder.parentId; parent !== undefined && parent !== rootId; parent = nodesById.get(parent)?.parentId) {
        const node = nodesById.get(parent);
        if (!node) break;
        trail.unshift(folderName(node.title));
      }
      return { kind: '폴더', title: folderName(folder.title), sub: parts.length > 0 ? parts.join(' · ') : '비어 있음', path: trail.join(' › '), tags: [] };
    }
    const item = itemsById.get(tile.dataset.id ?? '');
    if (!item) return undefined;
    const video = parseYouTubeUrl(item.url);
    const kind = video?.videoId ? '유튜브 영상' : video ? '유튜브 재생목록' : '북마크';
    return { kind, title: displayTitle(item), sub: displayHost(item.url) || item.url, path: item.folderPath.join(' › '), tags: tagsOf(item) };
  },
  move: (tile) => void moveToFolder(tile),
});

let statsSeq = 0;
/**
 * The library's numbers in the header's status row (050, before in the dock): folders, tags and
 * how full the synced storage is (the bookmarks are the count beside them).
 */
function showStats(): void {
  const folders = [...nodesById.values()].filter((node) => node.url === undefined && node.id !== rootId).length;
  document.getElementById('stat-folders')!.textContent = folders.toLocaleString('ko-KR');
  document.getElementById('stat-tags')!.textContent = tagCounts().length.toLocaleString('ko-KR');
  const seq = ++statsSeq;
  void store.usage().then(
    (usage) => {
      if (seq === statsSeq) document.getElementById('stat-storage')!.textContent = percent(usage.ratio);
    },
    () => {
      // Unknown usage shows as it was.
    },
  );
}

/** Where this PC keeps that the shortcut hint was shown (049). */
const SHORTCUT_HINT_KEY = 'gallery.shortcutHint';

/**
 * Once on this PC, when no key opens the gallery from anywhere (049): a toast offering to set one,
 * whose button opens the shortcuts window with the steps.
 */
function offerShortcut(): void {
  try {
    if (localStorage.getItem(SHORTCUT_HINT_KEY) !== null) return;
  } catch {
    return;
  }
  void openGalleryKey().then((key) => {
    if (key !== '') return;
    try {
      localStorage.setItem(SHORTCUT_HINT_KEY, 'shown');
    } catch {
      return;
    }
    showStatus('단축키 하나로 어느 탭에서든 갤러리를 열 수 있습니다.', 'info', { label: '설정하기', run: () => shortcutsWindow.open() });
  });
}

/** The clock and date in the status row at the top right (048), kept to the minute. */
function startClock(): void {
  const time = document.getElementById('clock')!;
  const date = document.getElementById('clock-date')!;
  const show = () => {
    const now = new Date();
    time.textContent = new Intl.DateTimeFormat('ko-KR', { hour: 'numeric', minute: '2-digit' }).format(now);
    date.textContent = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }).format(now);
  };
  show();
  setInterval(show, 15_000);
}

function tagsOf(item: BookmarkItem): string[] {
  const key = keysByUrl.get(item.url);
  return key ? store.getTags(key) : [];
}

async function load(): Promise<void> {
  const seq = ++loadSeq;
  const tree = await chrome.bookmarks.getTree();
  const loaded = flattenBookmarks(tree);
  await Promise.all(
    loaded
      .filter((item) => !keysByUrl.has(item.url))
      .map(async (item) => keysByUrl.set(item.url, await urlKey(item.url))),
  );
  if (seq !== loadSeq) return;
  items = loaded;
  itemsById.clear();
  for (const item of items) itemsById.set(item.id, item);
  nodesById.clear();
  const index = (node: BookmarkNode) => {
    nodesById.set(node.id, node);
    for (const child of node.children ?? []) index(child);
  };
  for (const node of tree) index(node);
  rootId = tree[0]?.id;
  const { bar, others } = topLevel(tree);
  barId = bar?.id;
  barTiles = tilesOf(bar?.children ?? []);
  otherTiles = tilesOf(others);
  render();
  // The dock's height follows where it starts, which the first drawing set (045).
  syncDockTop();
  document.body.dataset.ready = 'true';
  offerShortcut();
  requestPlaylistThumbnails();
  requestWebPreviews();
}

/**
 * Asks for the thumbnails of the playlists not cached yet, and shows each one found on the cards
 * of that playlist (wherever they are shown).
 */
function requestPlaylistThumbnails(): void {
  const ids = new Set(items.map((item) => playlistOnlyId(item.url)).filter((id) => id !== undefined));
  for (const id of ids) {
    if (playlistThumbnails.get(id) !== undefined) continue;
    void playlistThumbnails.request(id).then((url) => {
      if (!url) return;
      for (const card of document.querySelectorAll<HTMLElement>('.card')) {
        const item = itemsById.get(card.dataset.id ?? '');
        if (item && playlistOnlyId(item.url) === id) setCardThumbnail(card, url);
      }
    });
  }
}

/** Tiles for bookmark tree nodes, in their order. */
function tilesOf(nodes: readonly BookmarkNode[]): Tile[] {
  return nodes.flatMap((node): Tile[] => {
    if (node.url !== undefined) {
      const item = itemsById.get(node.id);
      return item ? [{ kind: 'bookmark', item }] : [];
    }
    const folder = {
      id: node.id,
      title: node.title,
      counts: countContents(node),
      changeable: isChangeable(node, rootId),
      previews: (node.children ?? []).slice(0, FOLDER_PREVIEWS).flatMap((child): FolderPreview[] => {
        if (child.url === undefined) return [{ kind: 'folder', title: child.title }];
        const item = itemsById.get(child.id);
        return item ? [{ kind: 'bookmark', item }] : [];
      }),
    };
    return [{ kind: 'folder', folder }];
  });
}

/** What the outer list says when the category has nothing to show. */
function emptyText(): string {
  return CATEGORIES.find((entry) => entry.value === category)!.empty;
}

function bookmarkTiles(list: readonly BookmarkItem[]): Tile[] {
  return list.map((item): Tile => ({ kind: 'bookmark', item }));
}

/** Every folder below the root (bookmark bar, other bookmarks and the folders in them), in tree order. */
function allFolders(): BookmarkNode[] {
  const folders: BookmarkNode[] = [];
  const visit = (node: BookmarkNode) => {
    for (const child of node.children ?? []) {
      if (child.url !== undefined) continue;
      folders.push(child);
      visit(child);
    }
  };
  const root = rootId === undefined ? undefined : nodesById.get(rootId);
  if (root) visit(root);
  return folders;
}

/** Shows category `value`: its tiles, with any search cleared. */
function setCategory(value: Category): void {
  if (value === category && !searching) return;
  category = value;
  search.value = '';
  render();
}

/** The search scope this PC chose last (전체 when none, or when storage is unavailable). */
function readSearchMode(): SearchMode {
  try {
    const saved = localStorage.getItem(SEARCH_MODE_KEY);
    return isSearchMode(saved) ? saved : 'all';
  } catch {
    return 'all';
  }
}

/** Shows the scope buttons and the field's hint for `searchMode`. */
function showSearchMode(): void {
  for (const button of searchModes.querySelectorAll<HTMLElement>('.search-mode')) {
    const checked = button.dataset.mode === searchMode;
    button.setAttribute('aria-checked', String(checked));
    // A radio group is one stop for Tab: the chosen scope; the arrow keys move between them.
    button.tabIndex = checked ? 0 : -1;
  }
  search.placeholder = SEARCH_MODES.find((mode) => mode.value === searchMode)!.placeholder;
}

/** Switches the search scope (remembered on this PC) and searches again. */
function setSearchMode(mode: SearchMode): void {
  if (mode === searchMode) return;
  searchMode = mode;
  try {
    localStorage.setItem(SEARCH_MODE_KEY, mode);
  } catch {
    // Without storage, the choice lasts until the page closes.
  }
  showSearchMode();
  applyFilter();
}

/** What `item` is searched by: its title, address, site, folder path and tags. */
function searchableOf(item: BookmarkItem) {
  return { title: displayTitle(item), url: item.url, host: displayHost(item.url), folders: item.folderPath, tags: tagsOf(item) };
}

/** The sort order this PC chose last (bookmark order when none, or when storage is unavailable). */
function readSortOrder(): SortOrder {
  try {
    const saved = localStorage.getItem(SORT_KEY);
    return isSortOrder(saved) ? saved : 'bookmark';
  } catch {
    return 'bookmark';
  }
}

function shuffleRank(id: string): number {
  let rank = shuffleRanks.get(id);
  if (rank === undefined) {
    rank = Math.random();
    shuffleRanks.set(id, rank);
  }
  return rank;
}

function itemKey(item: BookmarkItem): SortKey {
  return { id: item.id, folder: false, name: displayTitle(item), added: nodesById.get(item.id)?.dateAdded ?? 0 };
}

function tileKey(tile: Tile): SortKey {
  if (tile.kind === 'bookmark') return itemKey(tile.item);
  const { id, title } = tile.folder;
  return { id, folder: true, name: folderName(title), added: nodesById.get(id)?.dateAdded ?? 0 };
}

function sorted<T>(entries: readonly T[], keyOf: (entry: T) => SortKey): T[] {
  return sortEntries(entries, keyOf, sortOrder, shuffleRank);
}

function changeSort(): void {
  if (!isSortOrder(sortSelect.value)) return;
  sortOrder = sortSelect.value;
  // Choosing to shuffle again deals a new order.
  if (sortOrder === 'shuffle') shuffleRanks.clear();
  try {
    localStorage.setItem(SORT_KEY, sortOrder);
  } catch {
    // Without storage, the choice lasts until the page closes.
  }
  render();
}

/** The folder whose tiles fill the view `element` is in: the open folder, or the bookmark bar. */
function viewParentOf(element: Element): string | undefined {
  return folderCards.contains(element) ? openFolderId : barId;
}

/** True when `id` is `ancestorId` or lies somewhere inside it. */
function isInside(id: string, ancestorId: string): boolean {
  for (let node = nodesById.get(id); node; node = node.parentId === undefined ? undefined : nodesById.get(node.parentId)) {
    if (node.id === ancestorId) return true;
  }
  return false;
}

/** Tiles can be dragged in the outer view and the folder window, not while searching or editing. */
function draggableId(tile: HTMLElement): string | undefined {
  const id = tile.dataset.folderId ?? tile.dataset.id;
  const node = id === undefined ? undefined : nodesById.get(id);
  if (searching || editing || !node || !isChangeable(node, rootId)) return undefined;
  // The other categories list tiles from all over, not one folder in Chrome's order.
  if (category !== 'all' && cards.contains(tile)) return undefined;
  return id;
}

/**
 * Where a drop of `id` on a tile, path step or tile list lands. Before or after a tile needs a tile
 * of the folder the view shows; beside a tile (`onTile` false) there is no into. A path step or a
 * tile list takes the drop into its folder. Dropping into a folder needs a folder that may take it:
 * not the dragged folder or one inside it, not a managed folder, and not the folder it is already in;
 * so does dropping beside a tile, whose folder it goes into.
 */
function dropPlacement(id: string, target: HTMLElement, event: DragEvent, onTile: boolean): Placement | undefined {
  const targetId = target.dataset.folderId ?? target.dataset.id;
  const node = targetId === undefined ? undefined : nodesById.get(targetId);
  const dragged = nodesById.get(id);
  if (!node || !dragged || node.id === id) return undefined;
  const isFolder = node.url === undefined;
  const isStep = target.classList.contains('folder-path-step');
  const isList = target === cards || target === folderCards;
  const canReorder = !isStep && !isList && node.parentId !== undefined && node.parentId === viewParentOf(target);
  // Before or after: left or right in the grid, above or below in the list (view.ts).
  const { at, rect } = alongTile(view, { x: event.clientX, y: event.clientY }, target.getBoundingClientRect());
  let placement: Placement | undefined;
  if (isStep || isList) placement = 'into';
  else if (!onTile) placement = canReorder ? gapPlacement(at, rect) : undefined;
  // While sorted, a folder tile takes the drop into it anywhere, as in 016.
  else placement = placementAt(at, rect, isFolder, canReorder && (sortOrder === 'bookmark' || !isFolder));
  if (placement === 'into' && (isInside(node.id, id) || node.unmodifiable !== undefined || dragged.parentId === node.id)) {
    return undefined;
  }
  // Beside a tile of the dragged folder itself or of one inside it (the panel showing it) is into itself too.
  if (placement !== 'into' && node.parentId !== undefined && isInside(node.parentId, id)) return undefined;
  return placement;
}

/**
 * Moves `id` in Chrome as the drop says; Chrome's onMoved redraws the tiles. The places are read
 * from Chrome again, since a move just before may not have been redrawn yet. While the view is
 * sorted, its order is not Chrome's: a drop beside a tile of another folder moves it to the end of
 * that folder, and one beside a tile of its own folder only says so.
 */
async function dropTile(id: string, target: HTMLElement, placement: Placement): Promise<void> {
  const targetId = target.dataset.folderId ?? target.dataset.id;
  if (targetId === undefined) return;
  try {
    const [[node], [dragged]] = await Promise.all([chrome.bookmarks.get(targetId), chrome.bookmarks.get(id)]);
    if (!node || !dragged) return;
    let destination: { parentId?: string; index?: number };
    if (placement === 'into') {
      destination = { parentId: node.id };
    } else if (sortOrder !== 'bookmark') {
      if (dragged.parentId === node.parentId) {
        showStatus(SORTED_REORDER_MESSAGE);
        return;
      }
      destination = { parentId: node.parentId };
    } else {
      destination = { parentId: node.parentId, index: (node.index ?? 0) + (placement === 'after' ? 1 : 0) };
    }
    await chrome.bookmarks.move(id, destination);
  } catch (error) {
    showStatus(`옮기지 못했습니다: ${error instanceof Error ? error.message : String(error)}`, 'error');
    scheduleReload();
  }
}

/**
 * Draws the cards (the search view while there is a query, else the outer view), the open folder
 * window, the tag bar and the search result for the current bookmarks, tags and query.
 */
function render(): void {
  const restoreFocus = rememberFocus();
  searching = parseSearch(search.value).length > 0;
  cards.classList.toggle('cards--instant', searching);
  // The outer list takes drops into the bookmark bar only while it shows the bookmark bar (drag.ts).
  if (barId === undefined || searching || category !== 'all') delete cards.dataset.folderId;
  else cards.dataset.folderId = barId;
  if (searching) {
    renderCards(cards, sorted(items, itemKey), tagsOf);
    // The chosen sort, which equal matches keep (applyFilter orders by how well they match, 047).
    cards.querySelectorAll<HTMLElement>('.card').forEach((card, at) => (card.dataset.searchOrder = String(at)));
  } else if (category === 'folders') renderTiles(cards, sorted(tilesOf(allFolders()), tileKey), tagsOf, emptyText());
  else if (category === 'untagged') renderTiles(cards, bookmarkTiles(sorted(items.filter((item) => tagsOf(item).length === 0), itemKey)), tagsOf, emptyText());
  // Each page's bookmarks together, so the copies sit side by side.
  else if (category === 'duplicates') renderTiles(cards, bookmarkTiles(duplicatesOf(sorted(items, itemKey), (item) => keysByUrl.get(item.url))), tagsOf, emptyText());
  else renderTiles(cards, [...sorted(barTiles, tileKey), ...otherTiles], tagsOf, '북마크가 없습니다.');
  renderFolderWindow();
  renderTagBar();
  applyFilter();
  restoreFocus();
}

/** The tile of bookmark or folder `id` in `list`, if it shows there. */
function tileIn(list: Element, id: string, kind: EditKind): HTMLElement | null {
  return list.querySelector<HTMLElement>(kind === 'folder' ? `.folder-card[data-folder-id="${CSS.escape(id)}"]` : `.card[data-id="${CSS.escape(id)}"]`);
}

/**
 * The tile to put focus on for bookmark or folder `id`, once `list` (where it was, at `index`) may
 * have been drawn again: the same one in that list, else the tile now in its place there (the one
 * before when it was the last), all within that list (046). Only when the list itself is gone, the
 * same one anywhere.
 */
function focusTarget(list: HTMLElement | null, index: number, id: string, kind: EditKind): HTMLElement | undefined {
  if (!list?.isConnected) return tileOf(id, kind) ?? undefined;
  const same = tileIn(list, id, kind);
  if (same && !same.hidden) return same;
  if (index < 0) return undefined;
  const left = focusableTiles(list);
  return left[Math.min(index, left.length - 1)];
}

/**
 * Notes which tile button has focus, and returns a function that puts focus back on the same
 * button of the redrawn tile, so a redraw (a change made here or elsewhere) does not drop it.
 */
function rememberFocus(): () => void {
  const active = document.activeElement;
  // Focus on a dock button stands for the tile the dock shows (046).
  const inDock = active !== null && dockAside.contains(active);
  const tile = inDock ? dock.chosenTile() : active?.closest<HTMLElement>('.folder-card, .card');
  // Every class, since the action buttons share `card-action` and differ in the next one.
  const selector = inDock ? '' : [...(active?.classList ?? [])].map((name) => `.${CSS.escape(name)}`).join('');
  if (!tile || (!inDock && !selector)) return () => {};
  const id = tile.dataset.folderId ?? tile.dataset.id;
  const kind: EditKind = tile.dataset.folderId !== undefined ? 'folder' : 'rename';
  const list = tile.parentElement;
  const index = list ? focusableTiles(list).indexOf(tile) : -1;
  return () => {
    // From the dock, focus may still be on its button, which is hidden now that the tile is gone.
    const lost = document.activeElement === document.body || document.activeElement === null || (inDock && dockAside.contains(document.activeElement));
    if (id === undefined || !lost) return;
    // In its own list: the same item can show in the gallery and in the folder window. Gone (deleted,
    // or out of 태그 없음 once tagged): the tile now in its place.
    const target = focusTarget(list, index, id, kind);
    if (!target || target.hidden) return;
    const same = (target.dataset.folderId ?? target.dataset.id) === id;
    if (same && !inDock) target.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    else if (!same) focusTile(target);
  };
}

/**
 * Where the dock starts on the page (below the header), for its height (gallery.css, 045): kept
 * while scrolling, so it does not change size then.
 */
function syncDockTop(): void {
  // Measured by the column beside it, which starts where it does but is not sticky: the dock itself
  // sits 16px from the top of the screen once scrolled.
  const top = Math.max(16, Math.round(homeMain.getBoundingClientRect().top + window.scrollY));
  document.documentElement.style.setProperty('--dock-top', `${top}px`);
}

/** Draws the open folder's path and tiles; closes the window when the folder is gone. */
function renderFolderWindow(): void {
  if (openFolderId === undefined) return;
  const folder = nodesById.get(openFolderId);
  if (!folder || folder.url !== undefined) {
    folderWindow.close();
    return;
  }
  // The panel's list takes drops into the open folder (drag.ts).
  folderCards.dataset.folderId = folder.id;
  const trail = folderTrail(nodesById, folder.id, barId);
  folderPath.replaceChildren(
    ...trail.map((node, index) => {
      const name = folderName(node.title);
      if (index === trail.length - 1) {
        const current = document.createElement('span');
        current.id = 'folder-window-title';
        current.className = 'folder-path-current';
        current.setAttribute('aria-current', 'page');
        current.textContent = name;
        return current;
      }
      const step = document.createElement('button');
      step.type = 'button';
      step.className = 'folder-path-step';
      step.dataset.folderId = node.id;
      step.textContent = name;
      return step;
    }),
  );
  renderTiles(folderCards, sorted(tilesOf(folder.children ?? []), tileKey), tagsOf, '빈 폴더입니다.');
  // A tile chosen in the panel may be gone (another folder shown): the dock follows (043).
  dock.refresh();
}

/**
 * Shows `id` in the folder window, opening it where it was if needed. The window is not modal, so
 * the gallery under it stays usable: tiles can be dragged between the two.
 */
function openFolder(id: string): void {
  openFolderId = id;
  renderFolderWindow();
  if (!folderWindow.open) {
    folderFrame.place();
    folderWindow.show();
  }
  folderCards.scrollTop = 0;
}

/**
 * Escape closes the panel, unless an editor, picker or dialog took it, an input method is composing,
 * or it was pressed in a field (Escape in the search field clears the search only).
 */
function closePanelOnEscape(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !folderWindow.open) return;
  if (editing || confirmDialog.open || nameDialog.open) return;
  if ((event.target as Element | null)?.closest('input, textarea, select')) return;
  closingByKeyboard = folderWindow.contains(document.activeElement);
  folderWindow.close();
}

/**
 * Shows changed tags without redrawing the cards: only the chip rows of the cards whose tags
 * changed are replaced (thumbnails stay loaded), then the tag bar and the search result.
 */
function refreshTags(): void {
  // 태그 없음 lists bookmarks by their tags: draw it again (tiles kept as they are come back as they were).
  if (category === 'untagged' && !searching) {
    render();
    return;
  }
  for (const card of document.querySelectorAll<HTMLElement>('.card')) {
    const item = itemsById.get(card.dataset.id ?? '');
    if (item) setCardTags(card, tagsOf(item));
  }
  renderTagBar();
  applyFilter();
}

/**
 * Tags of the current bookmarks with the number of bookmarks carrying each, most used first, then
 * by name. Bookmarks of the same page share tags, so each of them counts; tags left over from
 * deleted bookmarks are not listed.
 */
function tagCounts(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    for (const tag of tagsOf(item)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .map(([tag, uses]) => ({ tag, count: uses }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/**
 * Tags to offer in the tag editor (047): as tagCounts, but spellings that differ only in case are one
 * tag (they are the same tag, metadata-store), counted together, shown as its most used spelling.
 */
function suggestedTags(): string[] {
  const merged = new Map<string, { tag: string; count: number }>();
  for (const { tag, count } of tagCounts()) {
    const key = fold(tag);
    const known = merged.get(key);
    if (known) known.count += count;
    else merged.set(key, { tag, count });
  }
  return [...merged.values()].sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag)).map((entry) => entry.tag);
}

/** A tag chip shows as pressed when the search is exactly that tag (its words, in order), in tags. */
function isChipActive(tag: string, terms: ReturnType<typeof parseSearch>): boolean {
  return isTagQuery(tag, terms, searchMode);
}

/**
 * The rail under the header (rail.ts): the categories (pressed while not searching), then the tags
 * as a wheel that shows WHEEL_SIZE of them, each with its number of uses; ‹ and › (or the mouse
 * wheel over it) turn it.
 */
function renderTagBar(): void {
  // The category or tag with focus (a press, or a move by the keyboard) keeps it in the new row.
  const active = document.activeElement;
  const focused =
    active instanceof HTMLElement && tagBar.contains(active) ? { category: active.dataset.category, tag: active.dataset.tag, turn: active.dataset.turn } : undefined;
  const terms = parseSearch(search.value);
  const all = tagCounts();
  tagBar.hidden = false;
  const categories = document.createElement('div');
  categories.className = 'rail-categories';
  categories.setAttribute('role', 'group');
  categories.setAttribute('aria-label', '카테고리');
  categories.append(
    ...CATEGORIES.map(({ value, label }) => {
      const button = document.createElement('button');
      button.type = 'button';
      // 전체 keeps the class it had as the tag bar's first button.
      button.className = value === 'all' ? 'rail-category tag-all' : 'rail-category';
      button.dataset.category = value;
      button.textContent = label;
      button.setAttribute('aria-pressed', String(terms.length === 0 && category === value));
      return button;
    }),
  );
  const parts: HTMLElement[] = [categories];
  if (all.length > 0) {
    wheelStart = turnWheel(all.length, wheelStart, 0);
    const shown = wheelWindow(all.length, wheelStart);
    const chips = all.map(({ tag, count: uses }) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tag-chip';
      chip.dataset.tag = tag;
      chip.setAttribute('aria-pressed', String(isChipActive(tag, terms)));
      const name = document.createElement('span');
      name.className = 'tag-chip-name';
      name.textContent = `#${tag}`;
      // Each chip is as wide as the others (050); a long name is cut, and shown whole here.
      chip.title = `#${tag} (${uses})`;
      const number = document.createElement('span');
      number.className = 'tag-chip-count';
      number.textContent = String(uses);
      chip.append(name, ' ', number);
      return chip;
    });
    // The shown tags in the wheel's order (it turns round), the others hidden after them.
    const window = document.createElement('div');
    window.className = 'tag-wheel-window';
    window.append(...shown.map((index) => chips[index]!), ...chips.filter((_, index) => !shown.includes(index)).map((chip) => ((chip.hidden = true), chip)));
    const wheel = document.createElement('div');
    wheel.className = 'tag-wheel';
    wheel.setAttribute('role', 'group');
    wheel.setAttribute('aria-label', `태그 ${all.length}개`);
    const turn = (steps: number, label: string) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tag-wheel-turn';
      button.dataset.turn = String(steps);
      button.tabIndex = -1;
      button.setAttribute('aria-label', label);
      button.hidden = all.length <= WHEEL_SIZE;
      return button;
    };
    wheel.append(turn(-1, '이전 태그'), window, turn(1, '다음 태그'));
    const separator = document.createElement('span');
    separator.className = 'rail-separator';
    separator.setAttribute('aria-hidden', 'true');
    parts.push(separator, wheel);
  }
  tagBar.replaceChildren(...parts);
  showStats();
  if (focused === undefined) return;
  // A press on ‹ or › leaves focus on that button, so the next press turns the wheel again.
  const again =
    focused.turn !== undefined
      ? tagBar.querySelector<HTMLElement>(`.tag-wheel-turn[data-turn="${focused.turn}"]:not([hidden])`)
      : focused.tag !== undefined
        ? [...tagBar.querySelectorAll<HTMLElement>('.tag-chip')].find((chip) => chip.dataset.tag === focused.tag && !chip.hidden)
        : tagBar.querySelector<HTMLElement>(`.rail-category[data-category="${focused.category ?? 'all'}"]`);
  // A tag no longer listed (or turned out of the wheel) hands focus to 전체.
  (again ?? tagBar.querySelector<HTMLElement>('.tag-all'))?.focus({ preventScroll: true });
}

/** Turns the tag wheel by `steps` tags. */
function turnTagWheel(steps: number): void {
  const total = tagBar.querySelectorAll('.tag-chip').length;
  const next = turnWheel(total, wheelStart, steps);
  if (next === wheelStart) return;
  wheelStart = next;
  renderTagBar();
  tagBar.querySelector('.tag-wheel')?.classList.add(steps > 0 ? 'tag-wheel--next' : 'tag-wheel--back');
}

/**
 * Shows only the cards whose tags match the search query, and updates the count. Starting or
 * clearing a search switches between the outer view and the search view (every bookmark).
 */
function applyFilter(): void {
  const terms = parseSearch(search.value);
  if ((terms.length > 0) !== searching) {
    render();
    return;
  }
  let shown = 0;
  const scored: { card: HTMLElement; score: number; at: number }[] = [];
  const all = searching ? [...cards.querySelectorAll<HTMLElement>('.card')] : [];
  all.forEach((card, at) => {
    const item = itemsById.get(card.dataset.id ?? '');
    const visible = item !== undefined && matchesSearch(searchableOf(item), terms, searchMode);
    card.hidden = !visible;
    if (visible) {
      shown += 1;
      scored.push({ card, score: searchScore(searchableOf(item), terms, searchMode), at: Number(card.dataset.searchOrder ?? at) });
    }
  });
  // The best matches first (047), the chosen sort among equals; hidden cards after, as they were.
  if (searching) {
    const ordered = [
      ...scored.sort((a, b) => b.score - a.score || a.at - b.at).map((entry) => entry.card),
      ...all.filter((card) => card.hidden).sort((a, b) => Number(a.dataset.searchOrder) - Number(b.dataset.searchOrder)),
    ];
    if (ordered.some((card, index) => all[index] !== card)) cards.append(...ordered);
  }
  const total = items.length.toLocaleString('ko-KR');
  // Always the whole library (050): a search does not change the header's width; the number found
  // is in the section heading and told to a screen reader.
  count.textContent = `북마크 ${total}개`;
  const found = `북마크 ${total}개 중 ${shown.toLocaleString('ko-KR')}개`;
  const empty = terms.length > 0 && shown === 0 && items.length > 0;
  noResults.hidden = !empty;
  const query = search.value.trim();
  noResults.textContent = !empty ? '' : searchMode === 'tags' ? `‘${query}’ 태그가 붙은 북마크가 없습니다.` : `‘${query}’에 맞는 북마크가 없습니다.`;
  // Nothing in 태그: the same words can be looked for everywhere (045).
  if (empty && searchMode === 'tags') {
    const everywhere = document.createElement('button');
    everywhere.type = 'button';
    everywhere.className = 'search-empty-all';
    everywhere.textContent = '전체에서 찾기';
    noResults.append(everywhere);
  }
  announceResult(terms.length > 0 ? (empty ? noResults.firstChild?.textContent ?? '' : found) : '');
  for (const chip of tagBar.querySelectorAll<HTMLElement>('.tag-chip')) {
    chip.setAttribute('aria-pressed', String(isChipActive(chip.dataset.tag ?? '', terms)));
  }
  for (const button of tagBar.querySelectorAll<HTMLElement>('.rail-category')) {
    button.setAttribute('aria-pressed', String(terms.length === 0 && button.dataset.category === category));
  }
  showSection(terms, shown);
  dock.refresh();
}

let announceTimer = 0;
let announced = '';

/**
 * Tells a screen reader the result of a search once typing pauses (045), instead of the tiles: the
 * count, or that nothing matched. Nothing is said for an empty search.
 */
function announceResult(text: string): void {
  window.clearTimeout(announceTimer);
  if (text === '') {
    announced = '';
    resultStatus.textContent = '';
    return;
  }
  announceTimer = window.setTimeout(() => {
    if (text === announced) return;
    announced = text;
    resultStatus.textContent = text;
  }, 400);
}

/** The heading over the tiles: what they are (the category, the tag or the search) and how many. */
function showSection(terms: ReturnType<typeof parseSearch>, shown: number): void {
  const pressedTag = [...tagBar.querySelectorAll<HTMLElement>('.tag-chip')].find((chip) => chip.getAttribute('aria-pressed') === 'true')?.dataset.tag;
  const current = CATEGORIES.find((entry) => entry.value === category)!;
  const query = search.value.trim();
  sectionCrumb.textContent = terms.length === 0 ? current.crumb : pressedTag !== undefined ? '태그' : '검색';
  sectionName.textContent = terms.length === 0 ? current.title : pressedTag !== undefined ? `#${pressedTag}` : `‘${query}’`;
  const tiles = terms.length > 0 ? shown : cards.querySelectorAll('.card, .folder-card').length;
  sectionCount.textContent = tiles.toLocaleString('ko-KR');
}

function scheduleReload(): void {
  if (importing) return;
  if (editing || dragging) {
    reloadPending = true;
    return;
  }
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    if (editing || dragging) reloadPending = true;
    else void load();
  }, RELOAD_DELAY_MS);
}

/** Tags changed (here or on another PC): show them now, or after the current edit. */
function onTagsChanged(): void {
  if (editing) tagsPending = true;
  else refreshTags();
  clearTimeout(usageTimer);
  usageTimer = setTimeout(() => void checkUsage(), USAGE_CHECK_DELAY_MS);
}

/**
 * Opens cards whose URL a plain link cannot reach (chrome:, file:, data:...) through the tabs API.
 * A middle click or Ctrl/Cmd click opens the tab in the background, like a normal link.
 */
function openWithTabsApi(event: MouseEvent): void {
  const link = (event.target as Element | null)?.closest('a.card-link');
  const url = link?.getAttribute('href');
  if (!url || opensAsLink(url)) return;
  if (event.type === 'click' ? event.button !== 0 : event.button !== 1) return;
  event.preventDefault();
  const background = event.button === 1 || event.ctrlKey || event.metaKey;
  void chrome.tabs.create({ url, active: !background });
}

/**
 * Shows `message` in the toast for a while (046): a problem (`error`) in the warning color, a notice
 * plain, with a button for `action` (8 seconds then, to have time for it). An empty message hides it.
 */
function showStatus(message: string, kind: 'info' | 'error' = 'info', action?: { label: string; run: () => void }): void {
  status.textContent = message;
  status.classList.toggle('gallery-status--error', kind === 'error' && message !== '');
  if (action && message !== '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gallery-status-action';
    button.textContent = action.label;
    button.addEventListener('click', () => {
      showStatus('');
      action.run();
    });
    status.append(button);
  }
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => showStatus(''), action ? UNDO_MS : STATUS_MS);
}

function showStorageWarnings(): void {
  const messages = [...storageProblems.values()];
  storageWarning.hidden = messages.length === 0;
  storageWarning.textContent = messages.join(' ');
  // The header's sync line: fine, or a problem the warning above explains.
  syncState.textContent = messages.length === 0 ? '동기화됨' : '저장 확인 필요';
  syncDot.classList.toggle('home-sync-dot--warning', messages.length > 0);
}

async function checkUsage(): Promise<void> {
  const usage = await store.usage();
  if (usage.nearLimit) {
    const percent = Math.floor(usage.ratio * 100);
    storageProblems.set('nearLimit', `태그 저장 공간을 ${percent}% 쓰고 있습니다. 가득 차면 태그를 더 저장할 수 없습니다.`);
  } else {
    storageProblems.delete('nearLimit');
  }
  if (store.isReady()) storageProblems.delete('unreadable');
  if (store.isSaved()) storageProblems.delete('quota');
  showStorageWarnings();
}

function onStoreError(error: StoreError): void {
  if (error.type === 'unreadable') {
    storageProblems.set(
      'unreadable',
      '다른 기기에서 저장한 태그를 읽을 수 없어, 그 데이터를 지키려고 태그를 저장하지 않습니다. 확장 프로그램을 최신 버전으로 업데이트해 주세요.',
    );
  } else if (error.type === 'quota') {
    storageProblems.set('quota', '태그 저장 공간이 가득 차 새 태그를 저장하지 못했습니다. 쓰지 않는 태그를 지워 주세요.');
  } else {
    showStatus(`태그를 저장하지 못했습니다. 잠시 뒤 다시 저장합니다. (${error.message})`, 'error');
  }
  showStorageWarnings();
}

async function previewsGranted(): Promise<boolean> {
  try {
    return await chrome.permissions.contains({ origins: PREVIEW_ORIGINS });
  } catch {
    return false;
  }
}

function showPreviewState(): void {
  previewButton.hidden = false;
  previewButton.textContent = previewsOn ? '웹 미리보기 끄기' : '웹 미리보기 켜기';
  previewButton.setAttribute('aria-pressed', String(previewsOn));
}

/**
 * True for bookmarks a web preview is fetched for: public web pages (isPublicWebUrl) that are not
 * YouTube links (they have their own thumbnails) and have no thumbnail chosen on this PC.
 */
function wantsPreview(item: BookmarkItem): boolean {
  const key = keysByUrl.get(item.url);
  if (!isPublicWebUrl(item.url) || parseYouTubeUrl(item.url) || key === undefined) return false;
  return photos.get(key) === undefined && thumbnailStore.get(key) === undefined;
}

/** While previews are on and the browser is online, fetches the ones not cached and shows each one found. */
function requestWebPreviews(): void {
  if (!previewsOn || !navigator.onLine) return;
  const asked = new Set<string>();
  for (const item of items) {
    const key = keysByUrl.get(item.url);
    if (key === undefined || asked.has(key) || !wantsPreview(item) || webPreviews.get(key) !== undefined) continue;
    asked.add(key);
    void webPreviews.request(key, item.url).then((src) => {
      if (!src || !previewsOn) return;
      for (const card of document.querySelectorAll<HTMLElement>('.card')) {
        const shown = itemsById.get(card.dataset.id ?? '');
        if (shown && keysByUrl.get(shown.url) === key) setCardThumbnail(card, src, false);
      }
    });
  }
}

/** Turns web previews on or off as the permission now is: cards are rebuilt with or without them. */
function setPreviewsOn(on: boolean): void {
  if (previewsOn === on) return;
  previewsOn = on;
  showPreviewState();
  onThumbnailsChanged([...new Set(items.map((item) => keysByUrl.get(item.url)).filter((key) => key !== undefined))]);
  requestWebPreviews();
}

/**
 * The preview button asks for access to websites (in the click itself, as Chrome requires) or
 * gives it back. A refusal, or access Chrome would not give back, is said in the status line; so is
 * an error of the call, and previews stay as they were.
 */
function togglePreviews(): void {
  const failed = (error: unknown) => showStatus(`웹 미리보기를 바꾸지 못했습니다: ${error instanceof Error ? error.message : String(error)}`, 'error');
  if (previewsOn) {
    chrome.permissions.remove({ origins: PREVIEW_ORIGINS }).then((removed) => {
      if (removed) setPreviewsOn(false);
      else showStatus('웹 미리보기 권한을 돌려주지 못했습니다.', 'error');
    }, failed);
  } else {
    chrome.permissions.request({ origins: PREVIEW_ORIGINS }).then((granted) => {
      if (granted) setPreviewsOn(true);
      else showStatus('웹 미리보기 권한을 받지 못했습니다.', 'error');
    }, failed);
  }
}

/** The permission changed elsewhere (chrome://extensions...): follow it. */
async function syncPreviewPermission(): Promise<void> {
  setPreviewsOn(await previewsGranted());
}

/**
 * Rebuilds the cards of the bookmarks whose URL key is in `keys`, so they show the thumbnail chosen
 * now (cards keep their tags, whether the search hides them, and the focused button).
 */
function refreshThumbnails(keys: Iterable<string>): void {
  const changed = new Set(keys);
  const restoreFocus = rememberFocus();
  for (const card of document.querySelectorAll<HTMLElement>('.card')) {
    const item = itemsById.get(card.dataset.id ?? '');
    const key = item ? keysByUrl.get(item.url) : undefined;
    if (!item || key === undefined || !changed.has(key)) continue;
    const rebuilt = createCard(item, tagsOf(item));
    rebuilt.hidden = card.hidden;
    card.replaceWith(rebuilt);
  }
  restoreFocus();
}

/** Thumbnails chosen on another PC (or here): shown now, or after the current edit. */
function onThumbnailsChanged(keys: string[]): void {
  if (editing) for (const key of keys) thumbnailsPending.add(key);
  else refreshThumbnails(keys);
}

/** The edit a card or folder button starts (deleting is not an edit: see deleteFromButton). */
function actionFromEvent(event: Event): EditAction | undefined {
  const button = (event.target as Element | null)?.closest('.card-action');
  if (!button || button.classList.contains('card-delete')) return undefined;
  const folderTile = button.closest<HTMLElement>('.folder-card');
  const folderId = folderTile?.dataset.folderId;
  if (folderTile && folderId !== undefined) return { id: folderId, kind: 'folder', tile: folderTile };
  const card = button.closest<HTMLElement>('.card');
  const id = card?.dataset.id;
  if (!card || !id) return undefined;
  if (button.classList.contains('card-thumb-edit')) return { id, kind: 'thumb', tile: card };
  return { id, kind: button.classList.contains('card-edit') ? 'rename' : 'tags', tile: card };
}

/** An edit asked for from a tile's button: the tile pressed (the same bookmark or folder can show
    in the gallery and in the folder panel at once, 043), or else the first one shown. */
type EditAction = { id: string; kind: EditKind; tile?: HTMLElement };

/** The first card or folder tile of `id` on the page. */
function tileOf(id: string, kind: EditKind): HTMLElement | null {
  const selector = kind === 'folder' ? `.folder-card[data-folder-id="${CSS.escape(id)}"]` : `.card[data-id="${CSS.escape(id)}"]`;
  return document.querySelector<HTMLElement>(selector);
}

/**
 * The card being edited has its buttons disabled and out of hit testing (inline-edit.ts, CSS)
 * from the start of editing until its save ends, so they cannot start another edit. A click that
 * still reaches them is ignored all the same.
 */
function editFromButton(event: MouseEvent): void {
  const action = actionFromEvent(event);
  if (!action || action.id === editingId) return;
  void openEditor(action);
}

/**
 * Opens the rename or tag field on a card. Pressing another card's button while a field is open
 * first saves and closes that field (it loses focus), then opens the new one. If several buttons
 * are pressed while a save is still running, the last one pressed opens.
 */
async function openEditor(action: EditAction): Promise<void> {
  requested = action;
  await editDone;
  if (requested !== action) return;
  requested = undefined;
  const { id, kind } = action;
  const card = action.tile?.isConnected ? action.tile : tileOf(id, kind);
  const item = itemsById.get(id);
  const folder = nodesById.get(id);
  const forFolder = kind === 'folder';
  if (!card || (forFolder ? !folder : !item) || editing) return;
  editing = true;
  editingId = id;
  const openers: Record<EditKind, string> = {
    rename: '.card-edit',
    folder: '.card-edit',
    tags: '.card-tags-edit',
    thumb: '.card-thumb-edit',
  };
  const opener = card.querySelector<HTMLElement>(openers[kind]);
  let savedTitle: string | undefined;
  // Where the tile is, for focus once the edit ends and the tile may be gone (046).
  const list = card.parentElement;
  const place = list ? focusableTiles(list).indexOf(card) : -1;

  editDone = new Promise((resolve) => {
    const end = ({ committed, error }: { committed: boolean; error?: unknown }) => {
      editing = false;
      editingId = undefined;
      if (error !== undefined) {
        const whats: Record<EditKind, string> = {
          rename: '이름을 바꾸지',
          folder: '이름을 바꾸지',
          tags: '태그를 바꾸지',
          thumb: '썸네일을 바꾸지',
        };
        const what = whats[kind];
        showStatus(`${what} 못했습니다: ${error instanceof Error ? error.message : String(error)}`, 'error');
      }
      if (committed && forFolder && savedTitle !== undefined) {
        // Show the new name right away; the onChanged reload may wait for another edit.
        // The next edit, which may open before that reload, starts from the saved name too.
        if (folder) folder.title = savedTitle;
        setFolderCardTitle(card, savedTitle);
        // The tile no longer shows what its signature says, so the next redraw rebuilds it from
        // Chrome's name, even if that name went back to the old one in the meantime.
        delete card.dataset.signature;
        showStatus('');
      } else if (committed && item && savedTitle !== undefined) {
        // Show the new name right away; the onChanged reload may wait for another edit.
        const renamed = { ...item, title: savedTitle };
        itemsById.set(id, renamed);
        items = items.map((other) => (other.id === id ? renamed : other));
        if (card.isConnected) card.replaceWith(createCard(renamed, tagsOf(renamed)));
        showStatus('');
      }
      if (tagsPending) {
        tagsPending = false;
        refreshTags();
      }
      if (committed && kind === 'thumb' && item) {
        const key = keysByUrl.get(item.url);
        if (key !== undefined) thumbnailsPending.add(key);
        showStatus('');
      }
      if (thumbnailsPending.size > 0) {
        refreshThumbnails(thumbnailsPending);
        thumbnailsPending.clear();
      }
      if (reloadPending || error !== undefined) {
        reloadPending = false;
        scheduleReload();
      }
      // Focus dropped with the editor (a saved name redraws the tile): back to the tile (046).
      // Gone from the list (태그 없음 once tagged): the tile now in its place, else the one before.
      if (document.activeElement === document.body || document.activeElement === null) {
        // The tile edited, else (redrawn or gone) the one for it in its list.
        const again = card.isConnected && !card.hidden ? card : focusTarget(list, place, id, kind);
        if (again && !again.hidden) focusTile(again);
      }
      resolve();
    };

    if (kind === 'folder') {
      startInlineEdit(card, {
        value: folder!.title,
        label: '폴더 이름',
        className: 'card-rename',
        returnFocusTo: opener,
        commit: async (title) => {
          await chrome.bookmarks.update(id, { title });
          savedTitle = title;
        },
        end,
      });
    } else if (kind === 'rename' && item) {
      startInlineEdit(card, {
        value: item.title,
        label: '북마크 이름',
        className: 'card-rename',
        returnFocusTo: opener,
        commit: async (title) => {
          await chrome.bookmarks.update(item.id, { title });
          savedTitle = title;
        },
        end,
      });
    } else if (kind === 'thumb' && item) {
      const key = keysByUrl.get(item.url)!;
      startThumbnailEditor(card, {
        currentUrl: thumbnailStore.get(key),
        hasPhoto: photos.get(key) !== undefined,
        returnFocusTo: opener,
        setUrl: async (url) => {
          await thumbnailStore.set(key, url);
          // This PC's photo would hide the address just chosen.
          await photos.delete(key);
        },
        setPhoto: async (file) => photos.put(key, await preparePhoto(file)),
        reset: async () => {
          await photos.delete(key);
          await thumbnailStore.set(key, undefined);
        },
        end,
      });
    } else if (item) {
      const key = keysByUrl.get(item.url)!;
      startTagEdit(card, {
        tags: store.getTags(key),
        suggestions: suggestedTags(),
        returnFocusTo: opener,
        save: (tags) => store.setTags(key, tags),
        end,
      });
    }
  });
}

function filterByChip(event: MouseEvent): void {
  const target = event.target as Element | null;
  const turn = target?.closest<HTMLElement>('.tag-wheel-turn')?.dataset.turn;
  if (turn !== undefined) {
    turnTagWheel(Number(turn));
    return;
  }
  const chosen = target?.closest<HTMLElement>('.rail-category')?.dataset.category;
  if (isCategory(chosen)) {
    setCategory(chosen);
    return;
  }
  const chip = (event.target as Element | null)?.closest<HTMLElement>('.tag-chip');
  const tag = chip?.dataset.tag;
  if (tag === undefined) return;
  // A chip looks in tags without changing the scope (045): in 전체 its words go in with "#" (tags only).
  const pressed = chip?.getAttribute('aria-pressed') === 'true';
  const words = tag.split(TERM_SEPARATORS).filter((word) => word !== '');
  search.value = pressed ? '' : searchMode === 'tags' ? tag : words.map((word) => `#${word}`).join(' ');
  applyFilter();
}

function chooseSearchMode(event: MouseEvent): void {
  const mode = (event.target as Element | null)?.closest<HTMLElement>('.search-mode')?.dataset.mode;
  if (isSearchMode(mode)) setSearchMode(mode);
}

/** The arrow keys move to the next or previous scope (round), choosing it, as in a radio group. */
function moveSearchMode(event: KeyboardEvent): void {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (step === undefined) return;
  event.preventDefault();
  const index = SEARCH_MODES.findIndex((mode) => mode.value === searchMode);
  const next = SEARCH_MODES[(index + step + SEARCH_MODES.length) % SEARCH_MODES.length]!.value;
  setSearchMode(next);
  searchModes.querySelector<HTMLElement>(`.search-mode[data-mode="${next}"]`)?.focus();
}

/**
 * Asks before deleting: resolves true only when the delete button is pressed. Focus starts on
 * cancel, and Escape cancels.
 */
function confirmDelete(message: string): Promise<boolean> {
  confirmMessage.textContent = message;
  confirmDialog.returnValue = '';
  confirmDialog.showModal();
  return new Promise((resolve) => {
    confirmDialog.addEventListener('close', () => resolve(confirmDialog.returnValue === 'delete'), { once: true });
  });
}

/**
 * Puts back a bookmark or folder deleted here (046): made again where it was (its folder, else the
 * bookmark bar), with everything that was inside, in order. Tags and thumbnails are kept by address,
 * so they come back with the bookmarks.
 */
async function restoreDeleted(node: BookmarkNode): Promise<void> {
  const make = async (from: BookmarkNode, parentId: string, index: number | undefined): Promise<void> => {
    const details = { parentId, title: from.title, ...(from.url !== undefined ? { url: from.url } : {}) };
    let made: BookmarkNode;
    try {
      made = await chrome.bookmarks.create(index === undefined ? details : { ...details, index });
    } catch {
      made = await chrome.bookmarks.create(details);
    }
    for (const child of from.children ?? []) await make(child, made.id, undefined);
  };
  try {
    const parentId = node.parentId !== undefined && nodesById.has(node.parentId) ? node.parentId : barId;
    if (parentId === undefined) throw new Error('되돌릴 곳이 없습니다');
    await make(node, parentId, parentId === node.parentId ? node.index : undefined);
    showStatus('되돌렸습니다.');
  } catch (error) {
    showStatus(`되돌리지 못했습니다: ${error instanceof Error ? error.message : String(error)}`, 'error');
  }
}

/**
 * Asks which folder to move `title` to (047): a field narrowing `choices` by name or path, ↑↓ to mark
 * one (the first at first), Enter or a press to take it. Resolves the folder's id, or undefined on
 * cancel or Escape.
 */
function askMoveTarget(title: string, choices: readonly FolderChoice[]): Promise<string | undefined> {
  const dialog = document.getElementById('move-dialog') as HTMLDialogElement;
  const filter = document.getElementById('move-filter') as HTMLInputElement;
  const list = document.getElementById('move-list')!;
  document.getElementById('move-title')!.textContent = `‘${title}’ 옮길 폴더`;
  let shown: FolderChoice[] = [];
  let active = 0;
  const mark = (index: number) => {
    active = index;
    list.querySelectorAll<HTMLElement>('.move-option').forEach((option, i) => {
      option.setAttribute('aria-selected', String(i === index));
      if (i === index) option.scrollIntoView({ block: 'nearest' });
    });
    if (shown[index]) filter.setAttribute('aria-activedescendant', `move-option-${index}`);
    else filter.removeAttribute('aria-activedescendant');
  };
  const draw = () => {
    shown = filterChoices(choices, filter.value);
    list.replaceChildren(
      ...shown.map((choice, index) => {
        const option = document.createElement('li');
        option.className = 'move-option';
        option.id = `move-option-${index}`;
        option.setAttribute('role', 'option');
        option.dataset.folderId = choice.id;
        const name = document.createElement('span');
        name.className = 'move-option-name';
        name.textContent = choice.name;
        option.append(name);
        if (choice.path !== '') {
          const path = document.createElement('span');
          path.className = 'move-option-path';
          path.textContent = choice.path;
          option.append(path);
        }
        return option;
      }),
    );
    if (shown.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'move-empty';
      empty.textContent = '맞는 폴더가 없습니다.';
      list.append(empty);
    }
    mark(0);
  };
  filter.value = '';
  draw();
  dialog.returnValue = '';
  dialog.showModal();
  filter.focus();
  return new Promise((resolve) => {
    let picked: string | undefined;
    const onInput = () => draw();
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing) return;
      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && shown.length > 0) {
        event.preventDefault();
        mark((active + (event.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (!shown[active]) return;
        picked = shown[active]!.id;
        dialog.close('move');
      }
    };
    const onClick = (event: MouseEvent) => {
      const id = (event.target as Element | null)?.closest<HTMLElement>('.move-option')?.dataset.folderId;
      if (id === undefined) return;
      picked = id;
      dialog.close('move');
    };
    filter.addEventListener('input', onInput);
    filter.addEventListener('keydown', onKey);
    list.addEventListener('click', onClick);
    dialog.addEventListener(
      'close',
      () => {
        filter.removeEventListener('input', onInput);
        filter.removeEventListener('keydown', onKey);
        list.removeEventListener('click', onClick);
        resolve(dialog.returnValue === 'move' ? picked : undefined);
      },
      { once: true },
    );
  });
}

/**
 * Moves the bookmark or folder of `tile` to a folder chosen in the move dialog (047), to its end;
 * the toast can put it back where it was. The folders moved to last are offered first.
 */
async function moveToFolder(tile: HTMLElement): Promise<void> {
  const id = tile.dataset.folderId ?? tile.dataset.id;
  const node = id === undefined ? undefined : nodesById.get(id);
  if (!node || node.parentId === undefined || node.parentId === rootId || editing) return;
  const name = node.url !== undefined ? displayTitle(itemsById.get(node.id) ?? { url: node.url, title: node.title }) : folderName(node.title);
  let recent: string[] = [];
  try {
    recent = readRecent(localStorage.getItem(RECENT_FOLDERS_KEY));
  } catch {
    // Without storage, no folders are offered first.
  }
  const target = await askMoveTarget(name, folderChoices(nodesById, rootId, node.id, recent));
  if (target === undefined) return;
  const from = { parentId: node.parentId, index: node.index };
  try {
    await chrome.bookmarks.move(node.id, { parentId: target });
    try {
      localStorage.setItem(RECENT_FOLDERS_KEY, JSON.stringify(withRecent(recent, target)));
    } catch {
      // Not kept: it is offered in its place next time.
    }
    const folder = folderName(nodesById.get(target)?.title ?? '');
    showStatus(`‘${name}’을(를) ‘${folder}’ 폴더로 옮겼습니다.`, 'info', {
      label: '되돌리기',
      run: () =>
        void chrome.bookmarks.move(node.id, from).then(
          () => showStatus('되돌렸습니다.'),
          (error: unknown) => showStatus(`되돌리지 못했습니다: ${error instanceof Error ? error.message : String(error)}`, 'error'),
        ),
    });
  } catch (error) {
    showStatus(`옮기지 못했습니다: ${error instanceof Error ? error.message : String(error)}`, 'error');
  }
}

/** Deletes the bookmark or folder whose 🗑 was pressed, after asking. */
async function deleteFromButton(event: MouseEvent): Promise<void> {
  const button = (event.target as Element | null)?.closest('.card-delete');
  if (!button) return;
  const folderId = button.closest<HTMLElement>('.folder-card')?.dataset.folderId;
  const id = folderId ?? button.closest<HTMLElement>('.card')?.dataset.id;
  if (id === undefined || id === editingId) return;
  try {
    if (folderId !== undefined) {
      const folder = nodesById.get(folderId);
      if (!folder) return;
      const name = folderName(folder.title);
      const inside = countContents(folder, true);
      const parts = [
        inside.bookmarks > 0 ? `북마크 ${inside.bookmarks.toLocaleString('ko-KR')}개` : '',
        inside.folders > 0 ? `폴더 ${inside.folders.toLocaleString('ko-KR')}개` : '',
      ].filter(Boolean);
      const message = parts.length > 0 ? `‘${name}’ 폴더와 안의 ${parts.join(', ')}를 모두 지울까요?` : `‘${name}’ 폴더를 지울까요?`;
      if (!(await confirmDelete(message))) return;
      const [kept] = await chrome.bookmarks.getSubTree(folderId);
      await chrome.bookmarks.removeTree(folderId);
      if (kept) showStatus(`‘${name}’ 폴더를 지웠습니다.`, 'info', { label: '되돌리기', run: () => void restoreDeleted(kept) });
    } else {
      const item = itemsById.get(id);
      if (!item) return;
      if (!(await confirmDelete(`‘${displayTitle(item)}’ 북마크를 지울까요?`))) return;
      const [kept] = await chrome.bookmarks.getSubTree(id);
      await chrome.bookmarks.remove(id);
      if (kept) showStatus(`‘${displayTitle(item)}’ 북마크를 지웠습니다.`, 'info', { label: '되돌리기', run: () => void restoreDeleted(kept) });
    }
  } catch (error) {
    showStatus(`지우지 못했습니다: ${error instanceof Error ? error.message : String(error)}`, 'error');
    scheduleReload();
  }
}

/**
 * Opens the folder whose tile (or path step) was pressed in the folder window. Opened with the
 * keyboard (Enter or Space: a click without pointer, `detail` 0), focus goes into the panel, to its
 * first tile (or its close button when it is empty).
 */
function openFromTile(event: MouseEvent): void {
  const target = (event.target as Element | null)?.closest<HTMLElement>('.folder-open, .folder-path-step');
  const id = target?.closest<HTMLElement>('[data-folder-id]')?.dataset.folderId;
  if (id === undefined) return;
  if (cards.contains(target!)) panelOpenerId = id;
  openFolder(id);
  if (event.detail !== 0) return;
  if (!focusTile(focusableTiles(folderCards)[0])) document.getElementById('folder-close')?.focus();
}

/** The tiles of `container` that are shown and can take focus (not a link that cannot open), in order. */
function focusableTiles(container: HTMLElement): HTMLElement[] {
  return [...container.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && !child.hidden && child.matches('.card, .folder-card') && child.querySelector(TILE_FOCUS) !== null,
  );
}

/**
 * Focuses `tile` (its link or open button) and scrolls it into view: within the folder panel, or in
 * the page below the header that stays on top. False when there is no such tile.
 */
function focusTile(tile: HTMLElement | undefined): boolean {
  const target = tile?.querySelector<HTMLElement>(TILE_FOCUS);
  if (!tile || !target) return false;
  target.focus({ preventScroll: true });
  tile.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (cards.contains(tile)) {
    const covered = header.getBoundingClientRect().bottom + 8 - tile.getBoundingClientRect().top;
    if (covered > 0) window.scrollBy(0, -covered);
  }
  return true;
}

/** Focuses the category or tag the tiles show (전체 when none is pressed). False when the rail has none. */
function focusCategory(): boolean {
  const pressed =
    tagBar.querySelector<HTMLElement>('.tag-chip[aria-pressed="true"]:not([hidden])') ??
    tagBar.querySelector<HTMLElement>('.rail-category[aria-pressed="true"]') ??
    tagBar.querySelector<HTMLElement>('.tag-all');
  pressed?.focus();
  return pressed !== null;
}

/** True for a key press the arrow keys of the gallery leave alone (with a modifier, or while composing). */
function isPlainKey(event: KeyboardEvent): boolean {
  return !event.defaultPrevented && !event.isComposing && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

/**
 * On a focused tile, the arrow keys, Home and End move to another tile of the same list (keyboard-nav.ts).
 * ArrowUp on the first row of the outer view goes to the categories. Enter opens the tile as a click does.
 */
function moveBetweenTiles(event: KeyboardEvent): void {
  if (!isPlainKey(event) || !MOVE_KEYS.has(event.key)) return;
  const container = event.currentTarget as HTMLElement;
  const target = event.target as Element | null;
  if (!target?.matches(TILE_FOCUS)) return;
  const tiles = focusableTiles(container);
  const index = tiles.indexOf(target.closest<HTMLElement>('.card, .folder-card')!);
  if (index < 0) return;
  // Where tiles are laid out, not where they show while they move (offsets ignore transforms).
  const to = tileTarget(
    tiles.map((tile) => ({ left: tile.offsetLeft, top: tile.offsetTop, width: tile.offsetWidth })),
    index,
    event.key,
  );
  event.preventDefault();
  if (to === 'above') {
    if (container === cards) focusCategory();
  } else if (to !== undefined) {
    focusTile(tiles[to]);
  }
}

/**
 * Keys on a tile (046): F2 renames it, Delete deletes it (after asking), Shift+F10 or the menu key
 * goes to the dock's first button (Escape there comes back). They press the tile's own buttons, so
 * they work whether its bar or the dock shows them.
 */
function tileKeys(event: KeyboardEvent): void {
  if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey || editing) return;
  const target = event.target as Element | null;
  if (!target?.matches(TILE_FOCUS)) return;
  const tile = target.closest<HTMLElement>('.card, .folder-card');
  if (!tile) return;
  const toDock = (event.key === 'F10' && event.shiftKey) || (event.key === 'ContextMenu' && !event.shiftKey);
  const control = event.shiftKey ? undefined : { F2: '.card-edit', Delete: '.card-delete' }[event.key];
  if (toDock) {
    const first = dockAside.querySelector<HTMLElement>('.dock-action');
    if (!first || first.offsetParent === null) return;
    event.preventDefault();
    first.focus();
  } else if (control !== undefined) {
    const button = tile.querySelector<HTMLElement>(control);
    if (!button) return;
    event.preventDefault();
    button.click();
  }
}

/** In the rail, ArrowLeft/ArrowRight, Home and End move along the categories and tags, ArrowDown goes to the first tile. */
function moveBetweenCategories(event: KeyboardEvent): void {
  if (!isPlainKey(event) || !MOVE_KEYS.has(event.key)) return;
  const target = event.target as Element | null;
  if (!target?.matches('.rail-category, .tag-chip')) return;
  // The categories, then every tag in its order (the wheel turns to show the one moved to).
  const tags = tagCounts().map(({ tag }) => tag);
  const buttons = [...tagBar.querySelectorAll<HTMLElement>('.rail-category')];
  const current = target.matches('.tag-chip') ? buttons.length + tags.indexOf((target as HTMLElement).dataset.tag ?? '') : buttons.indexOf(target as HTMLElement);
  const to = categoryTarget(buttons.length + tags.length, current, event.key);
  if (to === undefined) {
    if (event.key !== 'ArrowUp') event.preventDefault();
    return;
  }
  event.preventDefault();
  if (to === 'below') {
    focusTile(focusableTiles(cards)[0]);
  } else if (to < buttons.length) {
    buttons[to]?.focus();
  } else {
    const tag = tags[to - buttons.length]!;
    const next = startShowing(tags.length, wheelStart, to - buttons.length);
    if (next !== wheelStart) {
      wheelStart = next;
      renderTagBar();
    }
    [...tagBar.querySelectorAll<HTMLElement>('.tag-chip')].find((chip) => chip.dataset.tag === tag)?.focus();
  }
}

/** ArrowDown in the search field goes to the first tile shown (the first result while searching). */
function searchToTiles(event: KeyboardEvent): void {
  if (!isPlainKey(event) || event.isComposing) return;
  if (event.key === 'ArrowDown' && focusTile(focusableTiles(cards)[0])) event.preventDefault();
  // Enter opens the first (best) result, as Enter on it would (047).
  if (event.key === 'Enter' && searching) {
    const first = focusableTiles(cards)[0]?.querySelector<HTMLElement>('a.card-link');
    if (!first) return;
    event.preventDefault();
    first.click();
  }
}

/**
 * Asks for a new folder's name: resolves the trimmed name when create is pressed (or Enter), or
 * undefined on cancel or Escape. The field starts as "새 폴더", selected, so typing replaces it.
 */
function askFolderName(): Promise<string | undefined> {
  nameInput.value = '새 폴더';
  nameCreate.disabled = false;
  nameDialog.returnValue = '';
  nameDialog.showModal();
  nameInput.select();
  return new Promise((resolve) => {
    nameDialog.addEventListener(
      'close',
      () => resolve(nameDialog.returnValue === 'create' ? nameInput.value.trim() : undefined),
      { once: true },
    );
  });
}

/** Asks for a name, then makes the folder at the end of `parentId` and shows its tile. */
async function newFolder(parentId: string | undefined): Promise<void> {
  if (parentId === undefined) return;
  const title = await askFolderName();
  if (title === undefined) return;
  try {
    const created = await chrome.bookmarks.create({ parentId, title });
    await editDone;
    await load();
    const tile = tileOf(created.id, 'folder');
    if (tile) {
      tile.scrollIntoView({ block: 'nearest' });
      tile.querySelector<HTMLElement>('.folder-open')?.focus();
    } else {
      // Searching hides folder tiles, so say where it went.
      showStatus(`‘${title}’ 폴더를 북마크바에 만들었습니다.`);
    }
  } catch (error) {
    showStatus(`폴더를 만들지 못했습니다: ${error instanceof Error ? error.message : String(error)}`, 'error');
  }
}

for (const container of [cards, folderCards]) {
  container.addEventListener('click', editFromButton);
  container.addEventListener('click', (event) => void deleteFromButton(event));
  container.addEventListener('click', openFromTile);
  container.addEventListener('click', openWithTabsApi);
  container.addEventListener('auxclick', openWithTabsApi);
}
folderPath.addEventListener('click', openFromTile);
const dragOptions = {
  draggableId,
  placement: dropPlacement,
  drop: (id: string, target: HTMLElement, placement: Placement) => void dropTile(id, target, placement),
  start: () => (dragging = true),
  // In Chrome's order, tiles make room for the dragged one as it moves (drag.ts).
  live: () => sortOrder === 'bookmark' && !searching,
  redraw: () => render(),
  end: () => {
    dragging = false;
    if (reloadPending && !editing) {
      reloadPending = false;
      scheduleReload();
    }
  },
};
enableDrag(cards, '.card, .folder-card', dragOptions, true);
enableDrag(folderCards, '.card, .folder-card', dragOptions, true);
enableDrag(folderPath, '.folder-path-step', dragOptions);
sortSelect.replaceChildren(
  ...SORT_ORDERS.map(({ value, label }) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    return option;
  }),
);
sortSelect.value = sortOrder;
sortSelect.addEventListener('change', changeSort);
viewSelect.replaceChildren(
  ...VIEWS.map(({ value, label }) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    return option;
  }),
);
viewSelect.value = view;
document.body.dataset.view = view;
viewSelect.addEventListener('change', () => {
  if (!isView(viewSelect.value)) return;
  view = viewSelect.value;
  saveView(view);
  document.body.dataset.view = view;
});
// The palette: choosing the theme and the backdrop while seeing them (palette.ts).
startPalette();
// Keyboard shortcuts of the page, changeable in their window (shortcuts.ts).
const shortcutsWindow = startShortcuts({
  ready: () => !editing,
  run: (action) => {
    if (action === 'search') {
      search.focus();
      search.select();
    } else if (action === 'palette') {
      document.getElementById('palette-button')!.click();
    } else if (action === 'view') {
      const index = VIEWS.findIndex((entry) => entry.value === view);
      viewSelect.value = VIEWS[(index + 1) % VIEWS.length]!.value;
      viewSelect.dispatchEvent(new Event('change'));
      showStatus(`보기: ${VIEWS.find((entry) => entry.value === viewSelect.value)!.label}`);
    } else if (action === 'newFolder') {
      void newFolder(folderWindow.open ? openFolderId : barId);
    } else {
      document.getElementById('shortcuts-button')!.click();
    }
  },
});
searchModes.addEventListener('click', chooseSearchMode);
noResults.addEventListener('click', (event) => {
  if ((event.target as Element | null)?.closest('.search-empty-all')) setSearchMode('all');
});
searchModes.addEventListener('keydown', moveSearchMode);
showSearchMode();
nameInput.addEventListener('input', () => (nameCreate.disabled = nameInput.value.trim() === ''));
// Enter creates (the form's first button is cancel, so implicit submit would cancel).
nameInput.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.isComposing) return;
  event.preventDefault();
  if (!nameCreate.disabled) nameDialog.close('create');
});
document.getElementById('new-folder')!.addEventListener('click', () => void newFolder(barId));
document.getElementById('folder-new')!.addEventListener('click', () => void newFolder(openFolderId));
document.getElementById('folder-close')!.addEventListener('click', (event) => {
  closingByKeyboard = event.detail === 0;
  folderWindow.close();
});
document.addEventListener('keydown', closePanelOnEscape);
folderWindow.addEventListener('close', () => {
  // Closed from the keyboard, focus goes back to the outer folder tile the panel was opened from.
  const opener = panelOpenerId === undefined ? null : tileOf(panelOpenerId, 'folder');
  if (closingByKeyboard && opener) focusTile(opener);
  closingByKeyboard = false;
  panelOpenerId = undefined;
  openFolderId = undefined;
  delete folderCards.dataset.folderId;
  folderCards.replaceChildren();
  // A tile chosen in the panel is gone: the dock moves to the same one in the gallery, else the library.
  dock.refresh();
});
search.addEventListener('input', applyFilter);
search.addEventListener('keydown', searchToTiles);
tagBar.addEventListener('click', filterByChip);
tagBar.addEventListener('keydown', moveBetweenCategories);
cards.addEventListener('keydown', moveBetweenTiles);
folderCards.addEventListener('keydown', moveBetweenTiles);
cards.addEventListener('keydown', tileKeys);
folderCards.addEventListener('keydown', tileKeys);

store.onChange(onTagsChanged);
thumbnailStore.onChange(onThumbnailsChanged);
// The mouse wheel over the tag wheel turns it.
tagBar.addEventListener(
  'wheel',
  (event) => {
    if (!(event.target as Element | null)?.closest('.tag-wheel')) return;
    const total = tagBar.querySelectorAll('.tag-chip').length;
    if (total <= WHEEL_SIZE) return;
    const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (delta === 0) return;
    event.preventDefault();
    turnTagWheel(delta > 0 ? 1 : -1);
  },
  { passive: false },
);
startClock();
// Where the dock starts on the page, again when it may have moved.
window.addEventListener('resize', syncDockTop);
// The header grows once the bookmarks and tags are in; the page grows and shrinks with the tiles.
const dockObserver = new ResizeObserver(syncDockTop);
dockObserver.observe(header);
dockObserver.observe(document.body);
syncDockTop();
// A page captured as a thumbnail (037, by the service worker): read its photo and show it.
chrome.runtime.onMessage.addListener((message: unknown) => {
  const changed = message as Partial<PhotosChanged> | null;
  if (changed?.type !== 'photos-changed' || !Array.isArray(changed.keys)) return;
  const keys = changed.keys.filter((key): key is string => typeof key === 'string');
  void Promise.all(keys.map((key) => photos.refresh(key))).then(
    () => onThumbnailsChanged(keys),
    () => {},
  );
});
showPreviewState();
previewButton.addEventListener('click', togglePreviews);
chrome.permissions.onAdded.addListener(() => void syncPreviewPermission());
chrome.permissions.onRemoved.addListener(() => void syncPreviewPermission());
store.onError(onStoreError);
// Save pending tag edits before the tab goes away or into the background.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') void store.flush();
});
window.addEventListener('pagehide', () => void store.flush());

for (const event of [
  chrome.bookmarks.onCreated,
  chrome.bookmarks.onRemoved,
  chrome.bookmarks.onChanged,
  chrome.bookmarks.onMoved,
  chrome.bookmarks.onChildrenReordered,
] as chrome.events.Event<() => void>[]) {
  event.addListener(scheduleReload);
}
chrome.bookmarks.onImportBegan.addListener(() => {
  importing = true;
});
chrome.bookmarks.onImportEnded.addListener(() => {
  importing = false;
  scheduleReload();
});

if (!store.isReady()) {
  storageProblems.set('unreadable', '다른 기기에서 저장한 태그를 읽는 중이거나 읽을 수 없어, 지금은 태그를 저장하지 않습니다.');
  showStorageWarnings();
}
void load();
void checkUsage();
