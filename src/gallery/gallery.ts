// Gallery page script: shows the bookmark bar's folders and bookmarks as tiles (other folders open
// in folder windows over them, 044, 056) or what 보여 줄 것 chooses (078), every bookmark found while
// searching (in 태그, the tags), keeps tags in sync through the metadata store, and reloads when
// bookmarks or tags change in Chrome (including changes synced from other PCs). Folders and
// bookmarks are Chrome's own: creating, renaming, deleting and moving (dragging) here changes
// Chrome's bookmarks. Sorting only changes the view.
import { MAX_TAG_LENGTH, MetadataStore, newRevision, tagKey, type StoreError, type TagChange, type TagEdit } from '../storage/metadata-store';
import { ThumbnailStore } from '../storage/thumbnail-store';
import { FolderColorStore, FolderShapeStore } from '../storage/folder-color-store';
import { DEFAULT_FOLDER_SHAPE, type FolderShape } from './folder-shape';
import { FolderLookStore } from '../storage/folder-look-store';
import { folderKey, hueOf, type FolderColor } from './folder-colors';
import { FolderCarrier } from './folder-carry';
import { takeUpdate } from '../storage/update-note';
import { urlKey } from '../storage/url-key';
import {
  countContents,
  displayHost,
  displayTitle,
  flattenBookmarks,
  folderTrail,
  isChangeable,
  nodesOf,
  opensAsLink,
  readBookmarkTree,
  topLevel,
  type BookmarkItem,
} from './bookmarks';
import type { PhotosChanged } from '../background/capture';
import { enableDrag, gapPlacement, placementAt, type Placement } from './drag';
import { folderName } from './folder-name';
import { startInlineEdit, type FocusReturn } from './inline-edit';
import { categoryTarget, tileTarget } from './keyboard-nav';
import {
  BOOKMARK_FILTERS,
  CATEGORIES,
  SHOW_CHOICES,
  WHEEL_SIZE,
  duplicateGroups,
  isCategory,
  keepOne,
  pageLabel,
  shownChoice,
  startShowing,
  turnWheel,
  wheelWindow,
  type Category,
} from './rail';
import { startDock } from './dock';
import { check, moveInGroup, startPalette } from './palette';
import { SHORTCUT_HINT_KEY } from './shortcuts';
import { openGalleryKey, startShortcuts } from './shortcuts-window';
import { CHANGES_URL, startWelcome } from './welcome';
import { PhotoStore, importedPhoto, preparePhoto } from './photo-store';
import { opening, showStartFailure } from './start-failure';
import {
  FOLDER_PHOTO_PREFIX,
  IMPORT_DONE_KEY,
  backupFileName,
  backupText,
  blobToDataUrl,
  dataUrlToBlob,
  partCounts,
  planSyncImport,
  readFolders,
  readSettings,
  readTags,
  readThumbnails,
  settingsItems,
  writeSyncPlan,
  type BackupData,
  type BackupPart,
  type ParsedBackup,
} from './backup';
import { startBackupWindow } from './backup-window';
import { countKeys, keysInWords, leftOver, startStorageWindow, syncUse, type Keys } from './storage-space';
import { startOpenAll } from './open-all';
import { PlaylistThumbnails } from './playlist-thumbnails';
import { watchPreviews } from './preview-watch';
import {
  createCard,
  createFolderCard,
  createFolderPicture,
  drawFolderPicture,
  folderSummary,
  keyOfElement,
  previewFolderLook,
  previewLook,
  renderCards,
  renderTiles,
  setCardTags,
  setCardThumbnail,
  setCustomLook,
  setCustomThumbnail,
  setFolderCardTitle,
  setPaperThumbnail,
  setWebPreview,
  setYouTubeThumbnail,
  FOLDER_PREVIEWS,
  type FolderPreview,
  type ListEntry,
  type Tile,
} from './render';
import { SORT_KEY, SORT_ORDERS, isSortOrder, sortEntries, type SortKey, type SortOrder } from './sort';
import { RESET_DONE_KEY, isResetPart, resetSettings, type ResetPart } from './reset';
import { startTagEdit, type TagField } from './tag-editor';
import { TERM_SEPARATORS, parseTagName } from './tags';
import {
  TAG_ORDERS,
  TAG_SORT_KEY,
  isTagOrder,
  matchesTagQuery,
  sortGroups,
  tagGroups,
  tagTier,
  type TagFolder,
  type TagGroup,
  type TagOrder,
} from './tag-index';
import { startThumbnailEditor, type ThumbnailEditor, type ThumbnailEditorOptions } from './thumbnail-editor';
import { BOTTOM_EDGE, GUIDE_ROOM } from './folder-window';
import { restBackdrop } from './backdrop';
import { startFolderWindows, type FolderWin } from './folder-windows';
import { VIEWS, alongTile, isView, readFolderViews, readView, saveFolderViews, saveView, type View } from './view';
import { isTagQuery, parseSearch, ranked, searchScore, searchText, type SearchText, type Searchable } from './search';
import { RECENT_FOLDERS_KEY, folderChoices, readRecent, startFolderPicker, withRecent, type FolderChoice } from './move-picker';
import { TagsChanged, UndoKeeper } from './undo';
import { PREVIEW_ORIGINS, WebPreviews, isPublicWebUrl } from './web-previews';
import { parseYouTubeUrl, playlistOnlyId, youtubeThumbnailUrl } from './youtube';
import { applyI18n, locale, num, t } from './i18n';
import type { MessageKey } from './messages';

// The page's own words in its language (053), before anything else is drawn.
applyI18n();

/** Bookmark events often come in bursts (imports, folder moves); reload once per burst. */
const RELOAD_DELAY_MS = 150;
/** How long a status message (such as a failed rename) stays visible. */
const STATUS_MS = 6000;
/** How long a message that can be undone stays (046). */
const UNDO_MS = 8000;
/** Storage usage is checked this long after tags change, once the debounced save has run. */
const USAGE_CHECK_DELAY_MS = 2500;
/** The tag tiles coming in as 태그 is chosen (078) wait in turn up to the 13th, as the tiles do (render.ts). */
const TAG_ENTRANCE_STEPS = 12;
/** The open tag's folders shown at first (078): about two rows; 폴더 N곳 더 보기 shows the rest. */
const TAG_FOLDERS_SHOWN = 8;
/** Shown when a tile is dropped before or after another of its folder while the view is sorted. */
const SORTED_REORDER_MESSAGE = t('sort.reorderSorted');

/** `folder`: renaming a folder, `thumb`: a bookmark's thumbnail, `folderThumb`: a folder's look (064). */
type EditKind = 'rename' | 'tags' | 'folder' | 'thumb' | 'folderThumb';

/** Whether an edit of `kind` is of a folder (its tile is a folder tile). */
function isFolderKind(kind: EditKind): boolean {
  return kind === 'folder' || kind === 'folderThumb';
}
type BookmarkNode = chrome.bookmarks.BookmarkTreeNode;

const cards = document.getElementById('cards')!;
const dockAside = document.getElementById('dock')!;
const homeMain = document.querySelector<HTMLElement>('.home-main')!;
// Folder windows float over the gallery (044), several at once (056); they open and grow in the room
// left of the dock, made large down to the key guide along the bottom of the page where that shows (055),
// and below the top bar (061), which stays over them like a desktop's menu bar.
const keyLegend = document.getElementById('key-legend')!;
const windows = startFolderWindows(document.getElementById('folder-window') as HTMLDialogElement, {
  area: () => {
    const dockBox = dockAside.getBoundingClientRect();
    const guideShown = getComputedStyle(keyLegend).display !== 'none';
    return {
      x: 0,
      width: dockBox.width > 0 ? dockBox.left : window.innerWidth,
      bottom: guideShown ? GUIDE_ROOM : BOTTOM_EDGE,
      top: barBottom(),
    };
  },
  wire: (win) => wireWindow(win),
  closed: (win, next) => windowClosed(win, next),
});
const confirmDialog = document.getElementById('confirm') as HTMLDialogElement;
const confirmMessage = document.getElementById('confirm-message')!;
const confirmYes = confirmDialog.querySelector<HTMLElement>('.confirm-delete')!;
const nameDialog = document.getElementById('folder-name-dialog') as HTMLDialogElement;
const nameInput = document.getElementById('folder-name-input') as HTMLInputElement;
const nameCreate = document.getElementById('folder-name-create') as HTMLButtonElement;
const nameLabel = document.getElementById('folder-name-label')!;
/** Why the name typed cannot be one (078: a tag's), under the field. */
const nameError = document.getElementById('folder-name-error')!;
const count = document.getElementById('count')!;
const status = document.getElementById('status')!;
const search = document.getElementById('search') as HTMLInputElement;
/** The search pill (059): the field, and × while there are words (078). */
const searchBox = document.getElementById('search-box')!;
const searchClear = document.getElementById('search-clear')!;
/** 보여 줄 것 (078): 전체, 북마크, 폴더 and 태그, right of the search pill; and 북마크's filter over its tiles. */
const showSwitch = document.getElementById('show-switch')!;
const bookmarkFilter = document.getElementById('bookmark-filter')!;
const dragHint = document.getElementById('drag-hint')!;
const tagBar = document.getElementById('tag-bar')!;
const noResults = document.getElementById('no-results')!;
const resultStatus = document.getElementById('result-status')!;
const storageWarning = document.getElementById('storage-warning')!;
const sortSelect = document.getElementById('sort') as HTMLSelectElement;
/** 태그's order (078), in the sort menu's place there. */
const tagSortSelect = document.getElementById('tag-sort') as HTMLSelectElement;
const newFolderButton = document.getElementById('new-folder')!;
/**
 * 태그 (078): every tag as a tile, sized by use; under them, the open tag's details (its name and
 * numbers, 이름 바꾸기 and 지우기, the folders of its bookmarks), its bookmarks in the outer list.
 */
const tagCloud = document.getElementById('tag-cloud')!;
const tagDetail = document.getElementById('tag-detail')!;
const tagDetailTitle = document.getElementById('tag-detail-title')!;
const tagFolders = document.getElementById('tag-folders')!;
const viewSelect = document.getElementById('view') as HTMLSelectElement;
const header = document.querySelector<HTMLElement>('.gallery-header')!;
const sectionHeading = document.querySelector<HTMLElement>('.section-heading')!;
const sectionName = document.getElementById('section-name')!;
const sectionCount = document.getElementById('section-count')!;
/** 중복's rule of what counts as the same page, and its 모두 정리 (062). */
const duplicateRule = document.getElementById('duplicate-rule')!;
const cleanAllButton = document.getElementById('duplicates-clean') as HTMLButtonElement;
const syncLine = document.querySelector<HTMLElement>('.home-sync')!;

/** The part of a tile that takes focus: a card's link, or a folder tile's open button. */
const TILE_FOCUS = 'a.card-link, .folder-open';
/** Keys that move between tiles or tags (the page does not scroll by them there). */
const MOVE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

let importing = false;
/** While a card is being edited, reloads and tag updates wait so the field is not wiped out. */
let editing = false;
/** While a tile is dragged, reloads wait too, so the dragged tile is not replaced mid-drag. */
let dragging = false;
let reloadPending = false;
/** While several bookmarks are deleted or put back together (062), reloads wait too: one for all (changeTogether). */
let changingTogether = false;
/**
 * The tidy-up of 중복 under way (062: from its question to the drawing after, or a 되돌리기), if any:
 * 하나만 남기기 and 모두 정리 pressed meanwhile do nothing (tidyOnce).
 */
let tidying: Promise<void> | undefined;
let tagsPending = false;
/** Settles when the current edit has ended (including its save). */
let editDone: Promise<void> = Promise.resolve();
/** Bookmark id of the card being edited. */
let editingId: string | undefined;
/**
 * While the editor is not on the card (063: in the dock, or the thumbnail editor floating by it): the
 * tiles' pictures may be drawn again meanwhile (previews turned on from the editor, a thumbnail chosen
 * on another PC), the card edited keeping its place and its lock (refreshThumbnails).
 */
let editingApart = false;
/** The thumbnail editor open, if one is (063): told when previews go on or off. */
let thumbEditor: ThumbnailEditor | undefined;
/**
 * The tag editor open, if one is, and the URL key of the bookmark it edits (079): what is typed in it is
 * kept when the page goes away, and its chips show the tags changed elsewhere meanwhile (onTagsChanged).
 */
let tagEditor: { field: TagField; key: string } | undefined;
/** The card action pressed last; only it opens once the previous edit ends. */
let requested: EditAction | undefined;
/** The way back from the last change made in this tab (080): the toast's 되돌리기 and Ctrl+Z, ⌘Z. */
const undo = new UndoKeeper();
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
let view: View = readView();
/** The folders' own views (065), by folder id: their folder windows show them, the others `view`. */
const folderViews = readFolderViews();
/** True while there are search words: the outer list shows the tiles of the scope that match them. */
let searching = false;
/**
 * What the outer list shows (rail.ts), chosen in 보여 줄 것 and 북마크's filter (078; the search pill's
 * menu from 059, the rail's categories before): 전체 is the bookmark bar, or every bookmark while
 * searching; the others list tiles from all over, searched within. Not kept: the gallery opens on 전체.
 */
let scope: Category = 'all';
/** The first tag the tag wheel shows. */
let wheelStart = 0;
/**
 * The tags of the current bookmarks (tagGroups, 078), most used first, as the rail, the tag editor's
 * suggestions and moving along the rail list them: worked out when one of them asks, then kept until
 * the tags or the bookmarks change (onTagsChanged, loadAndDraw).
 */
let tagGroupCache: TagGroup[] | undefined;
/**
 * The texts each tile was searched by (079: made once, not at every letter typed), by its bookmark's or its
 * folder's id: until the bookmarks are loaded again, a name is saved here or a tag changes.
 */
const searchTexts = new Map<string, SearchText>();
/** The order 태그 lists the tags in (078), kept on this PC. */
let tagOrder: TagOrder = readTagOrder();
/**
 * The tag open in 태그 (078), by its key, and its name as last shown (to say it is gone): its details
 * and bookmarks show under the tags. Not kept: leaving 태그 closes it.
 */
let openTagKey: string | undefined;
let openTagName = '';
/** The tag tile last focused (078): the tags' one Tab stop while it shows. */
let cloudFocusKey: string | undefined;
/** While a rename or delete of a tag made here changes the store (078), its drawing waits for the end (changeTags). */
let changingTags = false;
/**
 * The renames and deletes of tags asked for here (078), one after another: each, from its question to
 * its drawing, ends this; one asked for meanwhile (a key pressed as a dialog closes) waits for it.
 */
let tagEditChain: Promise<void> = Promise.resolve();
/** True while the tags are drawn again for a change to them (refreshTags): an open tag gone then is said so. */
let redrawingTags = false;
/** True from 태그 chosen until its tiles are drawn (078): they come in one after another then, once. */
let tagsEntering = false;
/** The open tag whose folders all show (078: 폴더 N곳 더 보기 pressed), until another tag opens. */
let tagFoldersAll: string | undefined;
/**
 * The open tag last closed for being gone with a change of the tags (078), said so (renderTagView): a
 * rename or delete of it asked meanwhile in a dialog does not say it again (sayTagGone).
 */
let tagGoneSaid: { key: string } | undefined;
/** Metadata key of each bookmark URL (see url-key.ts), computed once per URL. */
const keysByUrl = new Map<string, string>();
let reloadTimer: ReturnType<typeof setTimeout> | undefined;
/** Increases with every load; a load that finishes after a newer one started is dropped. */
let loadSeq = 0;
/** Persistent storage problems shown above the tag bar, by kind. */
const storageProblems = new Map<'unreadable' | 'quota' | 'nearLimit', string>();

// Each store opened below that cannot be read says why in place of a blank page (076, start-failure.ts).
const store = await opening(MetadataStore.open());
const playlistThumbnails = new PlaylistThumbnails(chrome.storage.local);
try {
  await playlistThumbnails.load();
} catch {
  // Without the cache, playlists are asked again.
}
const webPreviews = new WebPreviews(chrome.storage.local);
try {
  await webPreviews.load();
} catch {
  // Without the cache, pages are asked again.
}
const previewButton = document.getElementById('web-previews') as HTMLButtonElement;
/** What previews do and need, told before Chrome asks for access (080); its 계속 asks. */
const previewsDialog = document.getElementById('previews-dialog') as HTMLDialogElement;
/**
 * True while the user granted access to websites: previews are on. One switch for every picture the
 * gallery fetches from the web (061): YouTube thumbnails (a video's, a playlist's) and web previews
 * are asked for and shown only then; thumbnails the user chose show either way.
 */
let previewsOn = await previewsGranted();
/**
 * How many changes that may take the access to websites away are under way (076, holdPreviews): giving
 * it back, or asking about it once Chrome said some was taken back. No preview is asked for meanwhile.
 */
let previewsHeld = 0;
setYouTubeThumbnail((url) => {
  if (!previewsOn) return undefined;
  const id = playlistOnlyId(url);
  return youtubeThumbnailUrl(url) ?? (id === undefined ? undefined : (playlistThumbnails.get(id) ?? undefined));
});
setWebPreview((url) => {
  const key = keysByUrl.get(url);
  return !previewsOn || key === undefined ? undefined : (webPreviews.get(key) ?? undefined);
});
const thumbnailStore = await opening(ThumbnailStore.open());
const photos = await opening(PhotoStore.open());
/** Folder colors (057), synced, under each folder's key. */
const folderColors = await opening(FolderColorStore.open());
/** Folder looks (064): the text or image address typed for a folder, synced, under the same keys. */
const folderLooks = await opening(FolderLookStore.open());
/** Folder shapes of their own (067), synced, under the same keys; without one, 기본 (069). */
const folderShapes = await opening(FolderShapeStore.open());
/** The key of each folder by its id (its place), from the last load. */
const folderKeys = new Map<string, string>();
/** Whether one of two folders is the account's and the other this device's (080: two sets since Chrome 134). */
const inOtherSet = (id: string, other: string) => nodesById.get(id)?.syncing !== nodesById.get(other)?.syncing;
// What a folder has goes with it when it is renamed or moved (folder-carry.ts): its color, its look and its
// shape, each by a record of its own on this PC. Colors keep 057's item, so what this PC kept then counts.
const colorCarrier = await FolderCarrier.open('folderColorIds', folderColors, folderKeys, inOtherSet);
const lookCarrier = await FolderCarrier.open('folderLookIds', folderLooks, folderKeys, inOtherSet);
const shapeCarrier = await FolderCarrier.open('folderShapeIds', folderShapes, folderKeys, inOtherSet);
/** The last load's carrying, which the next waits for, so that each reckons with what the last moved. */
let carrying: Promise<void> = Promise.resolve();
/** URL keys whose chosen thumbnail changed elsewhere while a card was edited; shown once it ends. */
const thumbnailsPending = new Set<string>();
// Chosen thumbnails come first: this PC's photo, then the synced address.
setCustomThumbnail((url) => {
  const key = keysByUrl.get(url);
  if (key === undefined) return [];
  return [photos.get(key), thumbnailStore.get(key)].filter((src) => src !== undefined);
});
/**
 * The key of a folder's photo among this PC's photos (064): its id here, which stays as it is when the
 * folder is renamed or moved (so the photo needs no carrying over), set apart from bookmarks' URL keys.
 */
function folderPhotoKey(id: string): string {
  return `f:${id}`;
}
// A look typed for a page (063), synced in the address's place: under this PC's photo, over the rest.
setCustomLook((url) => {
  const key = keysByUrl.get(url);
  return key === undefined ? undefined : thumbnailStore.getLook(key);
});

/** The dock beside the tiles (dock.ts): what the chosen tile is, and what can be done with it. */
const dock = startDock({
  describe: (tile) => {
    const folderId = tile.dataset.folderId;
    if (folderId !== undefined) {
      const folder = nodesById.get(folderId);
      if (!folder) return undefined;
      const inside = countContents(folder);
      const parts = [inside.bookmarks > 0 ? t('folder.bookmarks', { n: num(inside.bookmarks) }) : '', inside.folders > 0 ? t('folder.folders', { n: num(inside.folders) }) : ''].filter(Boolean);
      return { kind: t('kind.folder'), title: folderName(folder.title), sub: parts.length > 0 ? parts.join(' · ') : t('folder.empty'), path: pathAbove(folder).join(' › '), tags: [] };
    }
    const item = itemsById.get(tile.dataset.id ?? '');
    if (!item) return undefined;
    const video = parseYouTubeUrl(item.url);
    const kind = t(video?.videoId ? 'kind.video' : video ? 'kind.playlist' : 'kind.bookmark');
    return { kind, title: displayTitle(item), sub: displayHost(item.url) || item.url, path: item.folderPath.join(' › '), tags: tagsOf(item) };
  },
  move: (tile) => void moveToFolder(tile.dataset.folderId ?? tile.dataset.id),
  // A folder of a folder window in a new window of its own (056).
  openApart: (tile) => {
    const id = tile.dataset.folderId;
    if (id !== undefined) openFolder(id, { fresh: true });
  },
  // The folder a window shows (060), as its tile would show it.
  describeWindow: (dialog) => {
    const id = windows.of(dialog)?.folderId;
    const node = id === undefined ? undefined : nodesById.get(id);
    const [tile] = node && node.url === undefined ? tilesOf([node]) : [];
    if (!node || tile?.kind !== 'folder') return undefined;
    const { folder } = tile;
    return {
      id: node.id,
      kind: t('kind.openFolder'),
      title: folderName(folder.title),
      sub: folderSummary(folder.counts),
      path: pathAbove(node).join(' › '),
      tags: [],
      picture: createFolderPicture(folder),
      changeable: folder.changeable,
    };
  },
  windowAction: (dialog, action, byKeyboard) => {
    const win = windows.of(dialog);
    const id = win?.folderId;
    if (!win || id === undefined) return;
    if (action === 'close') {
      // As its close button: from the keyboard, focus goes into the window then in front.
      win.closingByKeyboard = byKeyboard;
      windows.close(win);
    } else if (action === 'rename') void renameFolder(id);
    // Its look, edited in the dock (064), focus coming back to the dock's button.
    else if (action === 'thumb') void openEditor({ id, kind: 'folderThumb', window: win.dialog, fromDock: 'thumb' });
    else if (action === 'move') void moveToFolder(id);
    else void deleteNode(id, true);
  },
});

/** 모두 열기 and 유튜브로 이어 보기 (080, open-all.ts), beside the heading while a search or a tag shows bookmarks. */
const openAll = startOpenAll({ shown: bookmarksToOpen, ask: askFirst, say: showStatus });

/** Keeps on this PC that the gallery's shortcut was shown (068: by the welcome's settings), so it is not offered again. */
function markShortcutOffered(): void {
  try {
    localStorage.setItem(SHORTCUT_HINT_KEY, 'shown');
  } catch {
    // Then it may be offered once more.
  }
}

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
    const run = () => {
      // First, so that focus is back there again once the window closes (080).
      focusBeforeToast();
      shortcutsWindow.open();
    };
    showStatus(t('shortcuts.hint'), 'info', { label: t('shortcuts.hintAction'), run });
  });
}

/** Says that this PC's photos could not be read (076: the gallery opened without them); whether it did. */
function sayPhotosUnread(): boolean {
  if (!photos.readFailed()) return false;
  showStatus(t('photo.readFailed'), 'error');
  return true;
}

/**
 * Says, once, that the extension was updated (080), with a way to what changed; whether it did. In a tab
 * loaded behind another (Chrome opens the last ones again as it starts) only once it is seen.
 */
async function sayUpdated(): Promise<boolean> {
  if (document.hidden) await new Promise((seen) => document.addEventListener('visibilitychange', seen, { once: true }));
  const version = await takeUpdate().catch(() => undefined);
  if (version === undefined) return false;
  const run = () => {
    focusBeforeToast();
    void chrome.tabs.create({ url: CHANGES_URL });
  };
  showStatus(t('update.done', { version }), 'info', { label: t('update.whatsNew'), run });
  return true;
}

/**
 * The clock and date at the top right (048), kept to the minute: the time large, its 오전/오후 small
 * beside it where the language puts it (오후 7:18, 7:18 PM), the date on a line under it (055).
 */
function startClock(): void {
  const time = document.getElementById('clock')!;
  const date = document.getElementById('clock-date')!;
  const show = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' }).formatToParts(now);
    const at = parts.findIndex((part) => part.type === 'dayPeriod');
    const digits = document.createElement('span');
    digits.className = 'home-clock-digits';
    digits.textContent = parts
      .filter((part) => part.type !== 'dayPeriod')
      .map((part) => part.value)
      .join('')
      .trim();
    if (at < 0) {
      time.replaceChildren(digits);
    } else {
      const period = document.createElement('span');
      period.className = 'home-clock-period';
      period.textContent = parts[at]!.value;
      const hourAt = parts.findIndex((part) => part.type === 'hour');
      time.replaceChildren(...(at < hourAt ? [period, digits] : [digits, period]));
    }
    date.textContent = new Intl.DateTimeFormat(locale(), { month: 'long', day: 'numeric', weekday: 'long' }).format(now);
  };
  show();
  setInterval(show, 15_000);
}

/** Works out (once) the key of each address of `list` not known yet (keysByUrl). */
async function keyUrls(list: readonly BookmarkItem[]): Promise<void> {
  await Promise.all(list.filter((item) => !keysByUrl.has(item.url)).map(async (item) => keysByUrl.set(item.url, await urlKey(item.url))));
}

function tagsOf(item: BookmarkItem): string[] {
  const key = keysByUrl.get(item.url);
  return key ? store.getTags(key) : [];
}

/**
 * Loads the bookmarks and draws them. The first drawing failing (076), whichever load makes it (one
 * overtaken by a load for a change meanwhile draws nothing), the page says why in place of a blank
 * page, and the error still reaches the console.
 */
async function load(): Promise<void> {
  try {
    await loadAndDraw();
  } catch (error) {
    if (document.body.dataset.ready !== 'true') showStartFailure(error);
    throw error;
  }
}

async function loadAndDraw(): Promise<void> {
  const seq = ++loadSeq;
  const tree = await readBookmarkTree();
  const loaded = flattenBookmarks(tree);
  await keyUrls(loaded);
  if (seq !== loadSeq) return;
  items = loaded;
  tagGroupCache = undefined;
  searchTexts.clear();
  itemsById.clear();
  for (const item of items) itemsById.set(item.id, item);
  nodesById.clear();
  nodesOf(tree, nodesById);
  rootId = tree[0]?.id;
  barId = topLevel(tree).bar?.id;
  // Each folder's key (its place), under which its color, look and shape are kept (057, 064, 067).
  folderKeys.clear();
  for (const node of nodesById.values()) {
    if (node.url !== undefined) continue;
    const key = folderKey(nodesById, node.id);
    if (key !== undefined) folderKeys.set(node.id, key);
  }
  // Colors, looks (064) and shapes (067) carried over to the folders renamed or moved, one load's
  // after another's.
  carrying = carrying.then(carryFolderLooks).catch(() => undefined);
  forgetFolderPhotos();
  buildOuterTiles();
  render(true);
  // The dock's height follows where it starts, which the first drawing set (045).
  syncDockTop();
  const first = document.body.dataset.ready !== 'true';
  document.body.dataset.ready = 'true';
  // The welcome after the first install (068), which shows the shortcut in its second step; else,
  // right after a reset (066) or an import (073), that is said; else, in the first drawing, that this
  // PC's photos could not be read (076), or that the extension was updated (080); the status line shows
  // one at a time, and the shortcut is offered the next time.
  if (!welcome.openIfAsked() && !sayResetDone() && !sayImportDone() && !(first && sayPhotosUnread())) {
    if (first) void sayUpdated().then((said) => said || offerShortcut());
    else offerShortcut();
  }
  // The tiles drawn anew are asked for as they come near the screen (076); these are the ones kept.
  requestPreviewsNear();
}

/**
 * Shows `src`, just fetched (a playlist's thumbnail, a web preview), on the bookmarks shown already
 * found by `name` (076: by their URL key or their playlist, not by going through every tile), unless
 * they have an image: their cards and (061) their papers on folder tiles, in the gallery, in the folder
 * windows and in the dock's picture of a window's folder. The dock's copy of the chosen tile's picture
 * is copied again once the image shows (render.ts).
 */
function showFetched(name: string, src: string, youtube: boolean): void {
  for (const shown of previewWatch.named(name)) {
    if (shown.classList.contains('folder-paper')) setPaperThumbnail(shown, src, youtube);
    else setCardThumbnail(shown, src, youtube);
  }
}

/** The outer view's tiles (the bookmark bar's contents, then the other top-level folders), from the last load. */
function buildOuterTiles(): void {
  const root = rootId === undefined ? undefined : nodesById.get(rootId);
  const { bar, others } = topLevel(root ? [root] : []);
  barTiles = tilesOf(bar?.children ?? []);
  otherTiles = tilesOf(others);
}

/** The color chosen for folder `id` (057), if any. */
function colorOf(id: string): FolderColor | undefined {
  const key = folderKeys.get(id);
  return key === undefined ? undefined : folderColors.get(key);
}

/** The shape folder `id` has of its own (067), if any. */
function ownShapeOf(id: string): FolderShape | undefined {
  const key = folderKeys.get(id);
  return key === undefined ? undefined : folderShapes.get(key);
}

/** The shape folder `id` is drawn in (067): its own, else 기본 (069). */
function shapeOf(id: string): FolderShape {
  return ownShapeOf(id) ?? DEFAULT_FOLDER_SHAPE;
}

/**
 * The text and images chosen for folder `id` (064): its text (synced), and its images, most preferred
 * first: this PC's photo, then the synced address.
 */
function folderLookOf(id: string): { text?: string; images: string[] } {
  const key = folderKeys.get(id);
  const look = key === undefined ? undefined : folderLooks.get(key);
  const images = [photos.get(folderPhotoKey(id)), look?.url].filter((src) => src !== undefined);
  return { ...(look?.text !== undefined && { text: look.text }), images };
}

/**
 * Removes the photos of folders gone from this PC (064): a folder's photo is kept by its id here, which
 * a folder put back by 되돌리기 does not get again.
 */
function forgetFolderPhotos(): void {
  for (const key of photos.keys()) {
    if (!key.startsWith('f:') || nodesById.has(key.slice(2))) continue;
    photos.delete(key).catch(() => {
      // Left for the next load to try again; a photo of a folder gone shows nowhere.
    });
  }
}

/**
 * Colors, looks (064) and shapes (067) carried over, each store by its own record (a move from a key
 * with nothing left under it does nothing). One failing says so on the status line.
 */
async function carryFolderLooks(): Promise<void> {
  const [colors, looks, shapes] = await Promise.all([colorCarrier.carry(), lookCarrier.carry(), shapeCarrier.carry()]);
  const failed = colors ?? looks ?? shapes;
  if (failed !== undefined) {
    showStatus(t('color.moveFailed', { error: failed.error instanceof Error ? failed.error.message : String(failed.error) }), 'error');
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
      color: colorOf(node.id),
      shape: shapeOf(node.id),
      ...folderLookOf(node.id),
      previews: (node.children ?? []).slice(0, FOLDER_PREVIEWS).flatMap((child): FolderPreview[] => {
        if (child.url === undefined) return [{ kind: 'folder', title: child.title, color: colorOf(child.id), shape: shapeOf(child.id) }];
        const item = itemsById.get(child.id);
        return item ? [{ kind: 'bookmark', item }] : [];
      }),
    };
    return [{ kind: 'folder', folder }];
  });
}

/** What the outer list says when the scope has nothing to show. */
function emptyText(): string {
  return CATEGORIES.find((entry) => entry.value === scope)!.empty;
}

function bookmarkTiles(list: readonly BookmarkItem[]): Tile[] {
  return list.map((item): Tile => ({ kind: 'bookmark', item }));
}

/**
 * A page more than one bookmark is of (중복, 062): its key (url-key.ts), its address as its header
 * shows it, its bookmarks in Chrome's order (the bookmark bar first, the account's before this device's),
 * and which of them 하나만 남기기 keeps and which it deletes (rail.ts keepOne: by that order, whatever the
 * sort).
 */
interface DuplicatePage {
  key: string;
  label: string;
  entries: BookmarkItem[];
  keep: BookmarkItem | undefined;
  remove: BookmarkItem[];
}

/** The pages of 중복 (062) among `list` (from the last load unless given), in Chrome's order. */
function duplicatePages(list: readonly BookmarkItem[] = items): DuplicatePage[] {
  return duplicateGroups(list, (item) => keysByUrl.get(item.url)).map(({ key, entries }) => ({
    key,
    label: pageLabel(entries[0]!.url),
    entries,
    ...keepOne(entries),
  }));
}

/**
 * 중복's list (062): each page's header, then its bookmarks, in the chosen sort (a page where its first
 * bookmark comes, its bookmarks in that order). `pages`: duplicatePages().
 */
function duplicateTiles(pages: readonly DuplicatePage[]): ListEntry[] {
  const byKey = new Map(pages.map((page) => [page.key, page]));
  return duplicateGroups(sorted(items, itemKey), (item) => keysByUrl.get(item.url)).flatMap(({ key, entries }): ListEntry[] => [
    {
      kind: 'group',
      header: {
        key,
        label: byKey.get(key)?.label ?? pageLabel(entries[0]!.url),
        urls: entries.map((item) => item.url),
        ids: entries.map((item) => item.id),
        removable: byKey.get(key)?.remove.length ?? 0,
      },
    },
    ...entries.map((item): ListEntry => ({ kind: 'bookmark', item, group: key })),
  ]);
}

/**
 * Every folder below the root (other bookmarks, and the folders in it and in the bookmark bar), in
 * tree order: not the bookmark bar itself, which is the outer view (054).
 */
function allFolders(): BookmarkNode[] {
  const folders: BookmarkNode[] = [];
  const visit = (node: BookmarkNode) => {
    for (const child of node.children ?? []) {
      if (child.url !== undefined) continue;
      if (child.id !== barId) folders.push(child);
      visit(child);
    }
  };
  const root = rootId === undefined ? undefined : nodesById.get(rootId);
  if (root) visit(root);
  return folders;
}

/** Shows scope `value` (078: chosen in 보여 줄 것 or 북마크's filter), searched by the words there are. */
function setScope(value: Category): void {
  if (value === scope) return;
  // 태그 chosen: its tiles come in as the tiles do, as they are first drawn (renderTagCloud).
  tagsEntering = value === 'tags';
  scope = value;
  render();
}

/**
 * True while the outer list is the bookmark bar as Chrome keeps it (scope 전체, no search words): the
 * only outer list whose order can change. Anything else is results (059).
 */
function atHome(): boolean {
  return scope === 'all' && !searching;
}

/** What `item` is searched by: its title, address, site, folder path and tags. */
function searchableOf(item: BookmarkItem): Searchable {
  return { title: displayTitle(item), url: item.url, host: displayHost(item.url), folders: item.folderPath, tags: tagsOf(item) };
}

/**
 * The names of the folders above `folder` from the top, as a bookmark's path is (음악 › 재즈): below
 * the bookmark bar, which is the outer view itself (054).
 */
function pathAbove(folder: BookmarkNode): string[] {
  const trail: string[] = [];
  for (let parent = folder.parentId; parent !== undefined && parent !== rootId && parent !== barId; parent = nodesById.get(parent)?.parentId) {
    const node = nodesById.get(parent);
    if (!node) break;
    trail.unshift(folderName(node.title));
  }
  return trail;
}

/**
 * What bookmark or folder `id` is searched by: a bookmark's searchableOf, or (in 폴더, 059) a folder's
 * name and the folders above it; a folder has no address or tags, so "#" words never match it.
 */
function searchTargetOf(id: string): Searchable | undefined {
  const item = itemsById.get(id);
  if (item) return searchableOf(item);
  const folder = nodesById.get(id);
  return folder ? { title: folderName(folder.title), url: '', host: '', folders: pathAbove(folder), tags: [] } : undefined;
}

/** searchTargetOf's texts, kept for the next letter typed (searchTexts). */
function searchTextOf(id: string): SearchText | undefined {
  const known = searchTexts.get(id);
  if (known) return known;
  const target = searchTargetOf(id);
  if (!target) return undefined;
  const text = searchText(target);
  searchTexts.set(id, text);
  return text;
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

/** The order of 태그 this PC chose last (078): most used first when none, or when storage is unavailable. */
function readTagOrder(): TagOrder {
  try {
    const saved = localStorage.getItem(TAG_SORT_KEY);
    return isTagOrder(saved) ? saved : 'count';
  } catch {
    return 'count';
  }
}

/** Lists the tags of 태그 in the order chosen in its menu (078), kept on this PC. */
function changeTagSort(): void {
  if (!isTagOrder(tagSortSelect.value)) return;
  tagOrder = tagSortSelect.value;
  try {
    localStorage.setItem(TAG_SORT_KEY, tagOrder);
  } catch {
    // Without storage, the choice lasts until the page closes.
  }
  render();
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
  return sortEntries(entries, keyOf, sortOrder);
}

function changeSort(): void {
  if (!isSortOrder(sortSelect.value)) return;
  sortOrder = sortSelect.value;
  try {
    localStorage.setItem(SORT_KEY, sortOrder);
  } catch {
    // Without storage, the choice lasts until the page closes.
  }
  render();
}

/** The folder whose tiles fill the view `element` is in: its folder window's folder, or the bookmark bar. */
function viewParentOf(element: Element): string | undefined {
  const win = windows.of(element);
  return win ? win.folderId : barId;
}

/** True when `id` is `ancestorId` or lies somewhere inside it. */
function isInside(id: string, ancestorId: string): boolean {
  for (let node = nodesById.get(id); node; node = node.parentId === undefined ? undefined : nodesById.get(node.parentId)) {
    if (node.id === ancestorId) return true;
  }
  return false;
}

/**
 * Tiles can be dragged in the outer list and the folder windows, not while editing. Results (a scope
 * other than 전체, or a search) can be dragged too (059), into a folder only (dropPlacement).
 */
function draggableId(tile: HTMLElement): string | undefined {
  const id = tile.dataset.folderId ?? tile.dataset.id;
  const node = id === undefined ? undefined : nodesById.get(id);
  if (editing || !node || !isChangeable(node, rootId)) return undefined;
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
  const isList = target === cards || target.classList.contains('folder-window-cards');
  // Results list tiles from all over, in an order of their own (059): a drop goes into a folder tile
  // there, never between tiles.
  const inResults = !atHome() && cards.contains(target);
  const canReorder = !inResults && !isStep && !isList && node.parentId !== undefined && node.parentId === viewParentOf(target);
  // Before or after: left or right in the grid, above or below in the list (view.ts), by the view of
  // the list it is in (a folder window's may differ, 065).
  const listView = target.closest<HTMLElement>('.cards')?.dataset.view;
  const { at, rect } = alongTile(isView(listView) ? listView : view, { x: event.clientX, y: event.clientY }, target.getBoundingClientRect());
  let placement: Placement | undefined;
  if (isStep || isList) placement = 'into';
  else if (!onTile) placement = canReorder ? gapPlacement(at, rect) : undefined;
  // While sorted, a folder tile takes the drop into it anywhere, as in 016.
  else placement = placementAt(at, rect, isFolder, canReorder && (sortOrder === 'bookmark' || !isFolder));
  if (placement === 'into' && (isInside(node.id, id) || node.unmodifiable !== undefined || dragged.parentId === node.id)) {
    return undefined;
  }
  // Beside a tile of the dragged folder itself or of one inside it (a folder window showing it) is
  // into itself too.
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
    keepMoveBack(dragged, await chrome.bookmarks.move(id, destination));
  } catch (error) {
    showStatus(t('move.failed', { error: error instanceof Error ? error.message : String(error) }), 'error');
    scheduleReload();
  }
}

/**
 * Draws the cards (the search view while there is a query, else the outer view), the open folder
 * window, the tag bar and the search result for the current bookmarks, tags and query. With what `changed`
 * (080: bookmarks, tags or looks, here or elsewhere), what shows stays where it is on the screen (keepPlaces).
 */
function render(changed = false): void {
  const restoreFocus = rememberFocus();
  const keep = changed ? keepPlaces() : undefined;
  searching = parseSearch(search.value).length > 0;
  // Every bookmark at once (a search's, 북마크's, or an open tag's, 078) comes in without the tiles' entrance.
  cards.classList.toggle('cards--instant', searching || scope === 'bookmarks' || scope === 'tags');
  const pages = scope === 'duplicates' ? duplicatePages() : [];
  // The outer list takes drops into the bookmark bar only while it shows the bookmark bar (drag.ts).
  if (barId === undefined || !atHome()) delete cards.dataset.folderId;
  else cards.dataset.folderId = barId;
  if (scope !== 'tags') hideTagView();
  // A scope's tiles, searched within while there are words (059; applyFilter hides the others).
  if (scope === 'folders') renderTiles(cards, sorted(tilesOf(allFolders()), tileKey), tagsOf, emptyText());
  else if (scope === 'untagged') renderTiles(cards, bookmarkTiles(sorted(items.filter((item) => tagsOf(item).length === 0), itemKey)), tagsOf, emptyText());
  // Each page's bookmarks together under its header (062), so the copies sit side by side.
  else if (scope === 'duplicates') renderTiles(cards, duplicateTiles(pages), tagsOf, emptyText());
  // 태그 (078): the tags as tiles, searched by their names; the open tag's bookmarks in the outer list.
  else if (scope === 'tags') renderTagView();
  // 북마크 (078) is every bookmark on its own, however deep in folders, and not the folders; a search
  // in 전체 looks through the same.
  else if (searching || scope === 'bookmarks') renderCards(cards, sorted(items, itemKey), tagsOf);
  else renderTiles(cards, [...sorted(barTiles, tileKey), ...otherTiles], tagsOf, t('empty.none'));
  // The chosen sort, which equal matches keep (applyFilter orders by how well they match, 047). In 태그
  // the words look for tags, not for the open tag's bookmarks.
  if (searching && scope !== 'tags') cards.querySelectorAll<HTMLElement>('.card, .folder-card').forEach((tile, at) => (tile.dataset.searchOrder = String(at)));
  showScope(pages);
  for (const win of windows.all()) renderFolderWindow(win);
  renderTagBar();
  applyFilter();
  keep?.();
  restoreFocus();
}

/**
 * 보여 줄 것 shows the scope (078: 북마크 for its filter's views, whose filter shows under the heading),
 * and the search pill an accent edge and × while there are search words: they are what × clears, and
 * the view chosen beside it is always in sight. In 중복 (062) the rule of what counts as the same page
 * shows under the heading, and 모두 정리 while a page has copies to delete (`pages`: duplicatePages()
 * there, whatever the search shows).
 */
function showScope(pages: readonly DuplicatePage[]): void {
  check(showSwitch, (choice) => choice.dataset.scope === shownChoice(scope));
  check(bookmarkFilter, (choice) => choice.dataset.scope === scope);
  bookmarkFilter.hidden = shownChoice(scope) !== 'bookmarks';
  searchBox.toggleAttribute('data-results', searching);
  searchClear.hidden = !searching;
  duplicateRule.hidden = scope !== 'duplicates';
  cleanAllButton.hidden = !pages.some((page) => page.remove.length > 0);
  // 태그 (078) has its own order in the sort menu's place, and no 새 폴더: no folder tile shows there
  // (N makes one only in a folder window in front).
  sortSelect.parentElement!.hidden = scope === 'tags';
  tagSortSelect.parentElement!.hidden = scope !== 'tags';
  newFolderButton.hidden = scope === 'tags';
}

/** × (078): clears the words only; the view chosen in 보여 줄 것 stays. */
function clearSearch(): void {
  search.value = '';
  applyFilter();
}

/** The tile of bookmark or folder `id` in `list`, if it shows there. */
function tileIn(list: Element, id: string, kind: EditKind): HTMLElement | null {
  return list.querySelector<HTMLElement>(isFolderKind(kind) ? `.folder-card[data-folder-id="${CSS.escape(id)}"]` : `.card[data-id="${CSS.escape(id)}"]`);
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
 * What focus was put back on without scrolling, from the toast's button (080). Drawing what was undone, a moment
 * later, does not scroll either: until the next key or press, or STILL_MS.
 */
let stillFocused: Element | null = null;
let stillTimer: ReturnType<typeof setTimeout> | undefined;
/** How long what was undone may take to be drawn (ms). */
const STILL_MS = 2000;
for (const type of ['keydown', 'pointerdown']) document.addEventListener(type, () => (stillFocused = null), true);

/**
 * Notes which tile button has focus (`active`), and returns a function that puts focus back on the same
 * button of the redrawn tile, so a redraw (a change made here or elsewhere) does not drop it. Put back only
 * later on (`still`), it never scrolls: the page may show something else by then.
 */
function rememberFocus(active: Element | null = document.activeElement, still = active === stillFocused): () => void {
  const restore = focusAgain(active, still);
  if (!still) return restore;
  return () => {
    restore();
    stillFocused = document.activeElement;
  };
}

/** What rememberFocus returns, without keeping `still` for the next redraw. */
function focusAgain(active: Element | null, still: boolean): () => void {
  // Focus on a dock button stands for the tile the dock shows (046).
  const inDock = active !== null && dockAside.contains(active);
  // Or for the window it shows (060): the same button again, or (that window closed: its folder gone)
  // the first button for the window the dock shows now, so focus stays in the dock.
  const shownWindow = inDock ? dock.chosenWindow() : null;
  if (shownWindow) {
    const action = active instanceof HTMLElement ? active.dataset.action : undefined;
    return () => {
      if (document.activeElement !== document.body && document.activeElement !== null) return;
      const now = dock.chosenWindow();
      if (!now) {
        // Let go of meanwhile (080: a press on the page's background), its window open still: into it.
        if (shownWindow.open) windows.of(shownWindow)?.close.focus();
        return;
      }
      const same = now === shownWindow && action !== undefined ? dockAside.querySelector<HTMLElement>(`.dock-action[data-action="${action}"]`) : null;
      (same ?? dockAside.querySelector<HTMLElement>('.dock-action'))?.focus();
    };
  }
  // In 태그 (078): a tag's tile, a folder of the open tag's or 폴더 N곳 더 보기 (none left: the last folder),
  // the same again once drawn; gone (or hidden), the open tag's tile, the one in its place or the Tab stop.
  if (active instanceof HTMLElement && (tagCloud.contains(active) || tagDetail.contains(active))) {
    const key = active.closest<HTMLElement>('.tag-tile')?.dataset.tagKey;
    const folderAgain = !tagFolders.contains(active) ? undefined : active.matches('.tag-folders-more') ? '.tag-folders-more, .tag-folder:last-child' : `.tag-folder[data-folder-id="${CSS.escape(active.dataset.folderId ?? '')}"]`;
    const index = key === undefined ? -1 : shownTagTiles().findIndex((tile) => tile.dataset.tagKey === key);
    return () => {
      const now = document.activeElement;
      if (now !== null && now !== document.body && now.isConnected && now.closest('[hidden]') === null) return;
      const chip = folderAgain === undefined || tagDetail.hidden ? null : tagFolders.querySelector<HTMLElement>(folderAgain);
      const shown = shownTagTiles();
      const target = tagTileOf(key) ?? chip ?? tagTileOf(openTagKey) ?? (index < 0 ? undefined : shown[Math.min(index, shown.length - 1)]) ?? cloudTabStop();
      target?.focus({ preventScroll: true });
    };
  }
  // A step of a folder window's path (080), which is drawn anew: the same folder's again.
  const step = active?.closest<HTMLElement>('.folder-path-step');
  const path = step?.parentElement;
  if (step && path) {
    return () => {
      if (focusLost()) path.querySelector<HTMLElement>(`[data-folder-id="${CSS.escape(step.dataset.folderId ?? '')}"]`)?.focus();
    };
  }
  // A page's 하나만 남기기 in 중복 (062): the same page's again, if it is still there.
  const pageKey = active?.closest<HTMLElement>('.dup-group')?.dataset.groupKey;
  if (pageKey !== undefined) {
    return () => {
      if (document.activeElement !== document.body && document.activeElement !== null) return;
      cards.querySelector<HTMLElement>(`.dup-group[data-group-key="${CSS.escape(pageKey)}"]:not([hidden]) .dup-keep-one:not([hidden])`)?.focus({ preventScroll: true });
    };
  }
  const tile = inDock ? dock.chosenTile() : active?.closest<HTMLElement>('.folder-card, .card');
  // The dock button, to focus again when the dock still shows the same tile (060).
  const dockAction = inDock && active instanceof HTMLElement ? active.dataset.action : undefined;
  // Every class, since the action buttons share `card-action` and differ in the next one.
  const selector = inDock ? '' : [...(active?.classList ?? [])].map((name) => `.${CSS.escape(name)}`).join('');
  if (!tile || (!inDock && !selector)) return () => {};
  const id = tile.dataset.folderId ?? tile.dataset.id;
  const kind: EditKind = tile.dataset.folderId !== undefined ? 'folder' : 'rename';
  const list = tile.parentElement;
  const index = list ? placeIn(list, tile) : -1;
  // Scrolled away from it (080), the page stays where it is: it may be changed on another PC meanwhile.
  const seen = !still && inSight(tile);
  return () => {
    // From the dock, focus may still be on its button, which is hidden now that the tile is gone.
    const lost = focusLost() || (inDock && dockAside.contains(document.activeElement));
    if (id === undefined || !lost) return;
    // In its own list: the same item can show in the gallery and in a folder window. Gone (deleted,
    // out of 태그 없음 once tagged, or found no more by the search, which only hides it: 080): the
    // tile now in its place.
    const target = focusTarget(list, index, id, kind);
    // In 태그 (078), none left in its place: the open tag went with it (its last bookmark untagged or
    // deleted) and its details closed, so to the tags' Tab stop, not to nowhere.
    if (!target && !inDock && list === cards && scope === 'tags') {
      const stop = cloudTabStop();
      if (stop) {
        stop.focus({ preventScroll: true });
        if (!still) reveal(stop);
      }
      return;
    }
    if (!target || target.hidden) return;
    const same = (target.dataset.folderId ?? target.dataset.id) === id;
    if (same && !inDock) target.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    else if (same && dockAction !== undefined && dock.chosenTile() === target) {
      dockAside.querySelector<HTMLElement>(`.dock-action[data-action="${dockAction}"]`)?.focus();
      // Or the dock let go of it meanwhile (080: a press on the page's background).
    } else if (!same || focusLost()) focusTile(target, seen);
  };
}

/** The top bar's height measured last (061): open folder windows are placed again when it changes. */
let barHeight = 0;

/**
 * How tall the top bar is (061, --bar-height: where the dock sticks, styles/dock.css, and where scrolling
 * while dragging starts, drag.ts), and where the dock starts on the page (below the bar), for its
 * height (styles/dock.css, 045): kept while scrolling, so it does not change size then.
 */
function syncDockTop(): void {
  // Rounded up, so the dock sticking 16px below it never reaches under its bottom edge.
  const height = Math.ceil(header.getBoundingClientRect().height);
  document.documentElement.style.setProperty('--bar-height', `${height}px`);
  // Grown while the page is open (a storage warning shown in it), the bar would come over the top of
  // a window right under it: the windows move down below it (and back up when it shrinks again).
  if (height !== barHeight) {
    barHeight = height;
    for (const win of windows.all()) win.frame.fit();
  }
  // Measured by the column beside it, which starts where it does but is not sticky: the dock itself
  // sits 16px below the bar once scrolled.
  const top = Math.max(16, Math.round(homeMain.getBoundingClientRect().top + window.scrollY));
  document.documentElement.style.setProperty('--dock-top', `${top}px`);
}

/** Where the top bar ends on the screen (061): it stays at the top, so this is its height. */
function barBottom(): number {
  return Math.max(0, Math.ceil(header.getBoundingClientRect().bottom));
}

/** Draws the path and tiles of the folder `win` shows; closes the window when the folder is gone. */
function renderFolderWindow(win: FolderWin): void {
  if (win.folderId === undefined) return;
  const folder = nodesById.get(win.folderId);
  if (!folder || folder.url !== undefined) {
    windows.close(win);
    return;
  }
  // The window's list takes drops into its folder (drag.ts); its icon is in the folder's shape (067).
  win.cards.dataset.folderId = folder.id;
  win.bar.dataset.shape = shapeOf(folder.id);
  showWindowView(win);
  // The window's folder icon in the folder's color (057).
  const color = colorOf(folder.id);
  if (color) {
    win.dialog.dataset.color = color;
    win.dialog.style.setProperty('--folder-hue', String(hueOf(color)));
  } else {
    delete win.dialog.dataset.color;
    win.dialog.style.removeProperty('--folder-hue');
  }
  const trail = folderTrail(nodesById, folder.id, barId);
  win.path.replaceChildren(
    ...trail.map((node, index) => {
      const name = folderName(node.title);
      if (index === trail.length - 1) {
        const current = document.createElement('span');
        current.id = win.titleId;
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
  renderTiles(win.cards, sorted(tilesOf(folder.children ?? []), tileKey), tagsOf, t('empty.folder'));
  // A tile chosen in the window may be gone (another folder shown): the dock follows (043).
  dock.refresh();
}

/** The view of the folder window showing folder `id` (065): the folder's own, else the home view. */
function viewOfFolder(id: string | undefined): View {
  return (id === undefined ? undefined : folderViews.get(id)) ?? view;
}

/** Lays `win`'s tiles out by its folder's view (065), its menu showing the folder's own (홈과 같게: none). */
function showWindowView(win: FolderWin): void {
  win.cards.dataset.view = viewOfFolder(win.folderId);
  win.view.value = (win.folderId === undefined ? undefined : folderViews.get(win.folderId)) ?? '';
}

/**
 * Gives the folder `win` shows the view chosen in its menu (065), or none of its own (홈과 같게), kept on
 * this PC; folders gone since are let go of then.
 */
function chooseWindowView(win: FolderWin): void {
  const id = win.folderId;
  if (id === undefined) return;
  const chosen = win.view.value;
  if (isView(chosen)) folderViews.set(id, chosen);
  else folderViews.delete(id);
  for (const kept of [...folderViews.keys()]) if (!nodesById.has(kept)) folderViews.delete(kept);
  saveFolderViews(folderViews);
  // Every window showing the folder (one may have gone into it from another, 056).
  for (const other of windows.all()) if (other.folderId === id) showWindowView(other);
}

/**
 * Shows folder `id` in a folder window, in front (056): in `into` (a window going into a folder of
 * its own), else in the window already showing it, else in a new one (`fresh`: a new one always).
 * Windows are not modal, so the gallery under them stays usable: tiles can be dragged between all.
 */
function openFolder(id: string, { into, fresh = false }: { into?: FolderWin; fresh?: boolean } = {}): FolderWin {
  const shown = into ?? (fresh ? undefined : windows.showing(id));
  const win = shown ?? windows.open();
  if (shown) windows.raise(shown);
  win.folderId = id;
  renderFolderWindow(win);
  win.cards.scrollTop = 0;
  // The dock shows the folder it shows now (060; focus going to one of its tiles then chooses that).
  dock.showWindow(win.dialog);
  return win;
}

/**
 * Escape closes the active folder window (056: not when the gallery was pressed since), unless an
 * editor, picker or dialog took it, an input method is composing, or it was pressed in a field
 * (Escape in the search field clears the search only).
 */
function closePanelOnEscape(event: KeyboardEvent): void {
  const win = windows.active();
  if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !win) return;
  // Any window over the page is what it closes (080: 초기화, 백업 and the like too, not only a question).
  if (editing || document.querySelector('dialog:modal')) return;
  if ((event.target as Element | null)?.closest('input, textarea, select')) return;
  win.closingByKeyboard = win.dialog.contains(document.activeElement);
  windows.close(win);
}

/** The gallery's handlers on a folder window's parts (each window, once). */
function wireWindow(win: FolderWin): void {
  wireList(win.cards);
  win.path.addEventListener('click', openFromTile);
  win.path.addEventListener('auxclick', openFromTile);
  enableDrag(win.cards, '.card, .folder-card', dragOptions, true);
  enableDrag(win.path, '.folder-path-step', dragOptions);
  win.newFolder.addEventListener('click', () => void newFolder(win.folderId));
  // The folder's own view (065): 홈과 같게, then the views.
  win.view.replaceChildren(
    ...[{ value: '', label: t('view.home') }, ...VIEWS].map(({ value, label }) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      return option;
    }),
  );
  win.view.addEventListener('change', () => chooseWindowView(win));
  win.close.addEventListener('click', (event) => {
    win.closingByKeyboard = event.detail === 0;
    windows.close(win);
  });
}

/**
 * A folder window closed. Closed from the keyboard, focus goes into the window now in front and
 * active (`next`, 056), or, with none, back to the gallery's folder tile it was opened from.
 */
function windowClosed(win: FolderWin, next: FolderWin | undefined): void {
  // The window now in front and active, in the dock (060), unless focus goes to one of its tiles.
  if (next) dock.showWindow(next.dialog);
  if (win.closingByKeyboard && next) {
    if (!focusTile(focusableTiles(next.cards)[0])) next.close.focus();
  } else if (win.closingByKeyboard) {
    const opener = win.openerId === undefined ? null : tileOf(win.openerId, 'folder');
    if (opener) focusTile(opener);
    // Opened from a folder of a tag's details (078): back to it.
    else if (win.openerId !== undefined) tagFolders.querySelector<HTMLElement>(`.tag-folder[data-folder-id="${CSS.escape(win.openerId)}"]`)?.focus();
  }
  delete win.cards.dataset.folderId;
  win.cards.replaceChildren();
  // A tile chosen in the window is gone: the dock moves to the same one in the gallery, else the library.
  dock.refresh();
}

/**
 * Shows changed tags without redrawing the cards: only the chip rows of the cards whose tags
 * changed are replaced (thumbnails stay loaded), then the tag bar and the search result.
 */
function refreshTags(): void {
  // 태그 없음 lists bookmarks by their tags, and 태그 (078) the tags: draw it again (tiles kept as they
  // are come back as they were). An open tag gone with the change is closed, and said so.
  if (scope === 'untagged' || scope === 'tags') {
    redrawingTags = true;
    try {
      render(true);
    } finally {
      redrawingTags = false;
    }
    return;
  }
  // The dock draws its buttons again: focus stays on the one it was on (080: 태그, after ⌘Z or 완료).
  const restoreFocus = rememberFocus();
  // A tile gets taller with its first tag, and one may come into a search's results or leave them.
  const keep = keepPlaces();
  showTagTexts();
  applyFilter();
  keep();
  restoreFocus();
}

/**
 * The tags on the tiles and in the rail as they are now, whatever tiles are listed. While something is edited,
 * what is typed does not move the tile under it (080): a tile with the field in it gets its tags as that closes
 * (a tag editor says them itself), and the rail comes with the first tag, or goes with the last, then too.
 */
function showTagTexts(): void {
  for (const card of document.querySelectorAll<HTMLElement>('.card')) {
    if (editing && card.classList.contains('card--editing')) continue;
    const item = itemsById.get(card.dataset.id ?? '');
    if (item) setCardTags(card, tagsOf(item));
  }
  if (!editing || (!tagBar.hidden && currentTagGroups().length > 0)) renderTagBar();
}

/**
 * Tags of the current bookmarks with the number of bookmarks carrying each, most used first, then
 * by name (tagGroupCache). Spellings that differ only in letter case are one tag, named by its most
 * used spelling (078). Bookmarks of the same page share tags, so each of them counts; tags left over
 * from deleted bookmarks are not listed.
 */
function currentTagGroups(): readonly TagGroup[] {
  tagGroupCache ??= sortGroups(tagGroups(items, tagsOf), 'count');
  return tagGroupCache;
}

/** Tags to offer in the tag editor (047): every tag, one name for all its spellings, as the rail lists them. */
function suggestedTags(): string[] {
  return currentTagGroups().map((group) => group.name);
}

/** A tag chip shows as pressed when the search is exactly that tag (its words, in order), in tags. */
function isChipActive(tag: string, terms: ReturnType<typeof parseSearch>): boolean {
  return isTagQuery(tag, terms);
}

/**
 * The rail under the header (rail.ts): the tags as a wheel that shows WHEEL_SIZE of them, each with
 * its number of uses; ‹ and › (or the mouse wheel over it) turn it. The categories went into the
 * search pill in 059 (and beside it, 보여 줄 것, in 078): with no tags there is no rail.
 */
function renderTagBar(): void {
  // The tag with focus (a press, or a move by the keyboard) keeps it in the new row.
  const restoreFocus = rememberRail(document.activeElement);
  // 태그 (078) shows every tag itself: no rail over it.
  if (scope === 'tags') {
    tagBar.hidden = true;
    tagBar.replaceChildren();
    return;
  }
  const terms = parseSearch(search.value);
  const all = currentTagGroups();
  tagBar.hidden = all.length === 0;
  const parts: HTMLElement[] = [];
  if (all.length > 0) {
    wheelStart = turnWheel(all.length, wheelStart, 0);
    const shown = wheelWindow(all.length, wheelStart);
    const chips = all.map(({ key, name: tag, count: uses }) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tag-chip';
      // The tag (all its spellings, 078) is found by its key; its name is what a press looks for.
      chip.dataset.tagKey = key;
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
    wheel.setAttribute('aria-label', t('rail.wheel', { n: num(all.length) }));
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
    wheel.append(turn(-1, t('rail.previous')), window, turn(1, t('rail.next')));
    parts.push(wheel);
  }
  tagBar.replaceChildren(...parts);
  restoreFocus?.();
}

/**
 * As rememberFocus, for the rail (`active` in it): the same tag's again, or ‹ or › (a press leaves focus on that
 * button, so the next press turns the wheel again). A tag no longer listed (or turned out of the wheel) hands
 * focus to the first tag shown, else the search field.
 */
function rememberRail(active: Element | null): (() => void) | undefined {
  if (!(active instanceof HTMLElement) || !tagBar.contains(active)) return undefined;
  const { tagKey: key, turn } = active.dataset;
  return () => {
    const again =
      turn !== undefined
        ? tagBar.querySelector<HTMLElement>(`.tag-wheel-turn[data-turn="${turn}"]:not([hidden])`)
        : [...tagBar.querySelectorAll<HTMLElement>('.tag-chip')].find((chip) => chip.dataset.tagKey === key && !chip.hidden);
    (again ?? tagBar.querySelector<HTMLElement>('.tag-chip:not([hidden])') ?? search).focus({ preventScroll: true });
  };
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
 * 태그 (078): every tag as a tile, most used first or by name (its menu), the tags used most in bigger
 * letters (tagTier, among every tag, whatever the search words show); with one open, its details under
 * them and its bookmarks in the outer list. With no tags at all, what to do, and the way to the
 * bookmarks without tags. An open tag gone with a change of the tags is closed and said so
 * (refreshTags); one gone with its bookmarks (deleted here, the way back offered) closes without a word.
 */
function renderTagView(): void {
  const groups = currentTagGroups();
  if (openTagKey !== undefined && !groups.some((group) => group.key === openTagKey)) {
    // Not over a toast whose 되돌리기 is being pressed (080): held for long, it is still to be let go.
    if (redrawingTags && !toastHeld()) {
      showStatus(t('tagView.gone', { tag: openTagName }));
      tagGoneSaid = { key: openTagKey };
    }
    openTagKey = undefined;
  }
  renderTagCloud(groups);
  renderTagDetail(groups);
}

/** Leaving 태그 (078): its tags and details go, and its open tag closes. */
function hideTagView(): void {
  openTagKey = undefined;
  tagFoldersAll = undefined;
  tagCloud.hidden = true;
  tagCloud.replaceChildren();
  tagDetail.hidden = true;
  tagFolders.replaceChildren();
}

/**
 * The tags' tiles (078), each in the size of its tier (data-tier); applyFilter hides those the words
 * leave out. As 태그 is chosen, they come in one after another as the bookmarks' tiles do (render.ts
 * markEntrance: the 13th on together); drawn again (a sort, a change of the tags, a tag opened or
 * closed, a search), or chosen with search words, they show at once.
 */
function renderTagCloud(groups: readonly TagGroup[]): void {
  // With search words, at once: results come in so (render: cards--instant).
  const entering = tagsEntering && !searching;
  tagsEntering = false;
  let least = Infinity;
  let most = 0;
  for (const { count: uses } of groups) {
    least = Math.min(least, uses);
    most = Math.max(most, uses);
  }
  tagCloud.hidden = groups.length === 0;
  // With a tag open, the tags scroll within a part of the window, its details under them (styles/tag-view.css).
  tagCloud.toggleAttribute('data-open', openTagKey !== undefined);
  tagCloud.toggleAttribute('data-enter', entering);
  tagCloud.replaceChildren(
    ...sortGroups(groups, tagOrder).map((group, index) => {
      const item = tagTile(group, tagTier(group.count, least, most));
      if (entering) item.style.setProperty('--i', String(Math.min(index, TAG_ENTRANCE_STEPS)));
      return item;
    }),
  );
}

/** A tag's tile (078): its name and number, in the size of `tier`; read as '#태그, 북마크 N개'. */
function tagTile(group: TagGroup, tier: number): HTMLElement {
  const item = document.createElement('li');
  item.className = 'tag-cloud-item';
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'tag-tile';
  tile.dataset.tagKey = group.key;
  tile.dataset.tier = String(tier);
  tile.tabIndex = -1;
  tile.setAttribute('aria-expanded', String(group.key === openTagKey));
  tile.setAttribute('aria-controls', tagDetail.id);
  tile.setAttribute('aria-label', `#${group.name}, ${t('tagView.bookmarks', { n: num(group.count) })}`);
  const name = document.createElement('span');
  name.className = 'tag-tile-name';
  name.textContent = `#${group.name}`;
  const uses = document.createElement('span');
  uses.className = 'tag-tile-count';
  uses.textContent = num(group.count);
  tile.append(name, uses);
  item.append(tile);
  return item;
}

/**
 * The open tag's details (078): '#이름 · 북마크 N개 · 폴더 M곳', the folders its bookmarks are in, and
 * its bookmarks (every spelling of it, that tag only) in the outer list, in the chosen sort.
 */
function renderTagDetail(groups: readonly TagGroup[]): void {
  const group = openTagKey === undefined ? undefined : groups.find((entry) => entry.key === openTagKey);
  tagDetail.hidden = group === undefined;
  if (!group) {
    tagFolders.replaceChildren();
    if (groups.length > 0) cards.replaceChildren();
    else if (!cards.querySelector('.tag-empty')) cards.replaceChildren(tagsEmpty());
    return;
  }
  openTagName = group.name;
  tagDetailTitle.textContent = [`#${group.name}`, t('tagView.bookmarks', { n: num(group.count) }), t('tagView.folders', { n: num(group.folders.length) })].join(' · ');
  // The folders holding most of its bookmarks first (tagGroups); past TAG_FOLDERS_SHOWN, the rest
  // behind 폴더 N곳 더 보기, so that a tag in many folders leaves its bookmarks in sight.
  const all = tagFoldersAll === group.key || group.folders.length <= TAG_FOLDERS_SHOWN;
  tagFolders.replaceChildren(
    ...(all ? group.folders : group.folders.slice(0, TAG_FOLDERS_SHOWN)).map(tagFolderChip),
    ...(all ? [] : [moreTagFolders(group.folders.length - TAG_FOLDERS_SHOWN)]),
  );
  const list = group.bookmarkIds.map((id) => itemsById.get(id)).filter((item): item is BookmarkItem => item !== undefined);
  renderCards(cards, sorted(list, itemKey), tagsOf);
}

/**
 * A folder of the open tag's bookmarks (078): its path and how many of them; pressed, it opens in a
 * folder window (openTagFolder). The bookmark bar's own are 맨 위, which goes to 전체, the bar's view
 * (the bar has no window of its own).
 */
function tagFolderChip(folder: TagFolder): HTMLElement {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'tag-folder';
  chip.dataset.folderId = folder.id;
  const top = folder.id === barId;
  const trail = top ? [] : folderTrail(nodesById, folder.id, barId);
  const path = trail.length === 0 ? t('move.top') : trail.map((node) => folderName(node.title)).join(' › ');
  if (top) {
    chip.dataset.top = '';
    chip.title = t('tagView.top');
  }
  chip.setAttribute('aria-label', `${path}, ${t('tagView.bookmarks', { n: num(folder.count) })}`);
  const name = document.createElement('span');
  name.className = 'tag-folder-name';
  name.textContent = path;
  const uses = document.createElement('span');
  uses.className = 'tag-folder-count';
  uses.textContent = num(folder.count);
  chip.append(name, ' · ', uses);
  return chip;
}

/** 폴더 N곳 더 보기 (078): shows the open tag's other `hidden` folders, after the ones shown first. */
function moreTagFolders(hidden: number): HTMLElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tag-folders-more';
  button.textContent = t('tagView.moreFolders', { n: num(hidden) });
  return button;
}

/** 태그 with no tags at all (078): what to do, and the way to the bookmarks without tags (북마크's 태그 없음). */
function tagsEmpty(): HTMLElement {
  const box = document.createElement('div');
  box.className = 'cards-empty tag-empty';
  const text = document.createElement('p');
  text.className = 'tag-empty-text';
  text.textContent = t('category.tagsEmpty');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tool-button tag-empty-untagged';
  button.textContent = t('tagView.showUntagged');
  box.append(text, button);
  return box;
}

/** The tag tiles shown (078: those the search words leave), in order. */
function shownTagTiles(): HTMLElement[] {
  return [...tagCloud.querySelectorAll<HTMLElement>('.tag-tile')].filter((tile) => !tile.parentElement!.hidden);
}

/** The tile of tag `key` (078), if it shows. */
function tagTileOf(key: string | undefined): HTMLElement | undefined {
  return key === undefined ? undefined : shownTagTiles().find((tile) => tile.dataset.tagKey === key);
}

/** The tags' one Tab stop (078): the tile focused last, else the open tag's, else the first shown. */
function cloudTabStop(): HTMLElement | undefined {
  const shown = shownTagTiles();
  return shown.find((tile) => tile.dataset.tagKey === cloudFocusKey) ?? shown.find((tile) => tile.dataset.tagKey === openTagKey) ?? shown[0];
}

/** Makes cloudTabStop the only tag tile Tab reaches (078); the arrow keys move between them. */
function setCloudTabStop(): void {
  const stop = cloudTabStop();
  for (const tile of tagCloud.querySelectorAll<HTMLElement>('.tag-tile')) tile.tabIndex = tile === stop ? 0 : -1;
}

/** The tag of the current bookmarks with key `key` (078), if there is one. */
function tagGroupOf(key: string | undefined): TagGroup | undefined {
  return key === undefined ? undefined : currentTagGroups().find((group) => group.key === key);
}

/**
 * 태그's search (078): the tags whose name has every word show (matchesTagQuery: letter case and "#"
 * do not matter), each in its size; the heading and a screen reader say how many of all the tags, or
 * that none matched. The open tag stays open, shown or not.
 */
function filterTags(terms: ReturnType<typeof parseSearch>): void {
  const query = search.value;
  const tiles = [...tagCloud.querySelectorAll<HTMLElement>('.tag-tile')];
  let shown = 0;
  for (const tile of tiles) {
    const visible = matchesTagQuery({ key: tile.dataset.tagKey ?? '' }, query);
    tile.parentElement!.hidden = !visible;
    if (visible) shown += 1;
  }
  count.textContent = t('count.bookmarks', { n: num(items.length) });
  const empty = terms.length > 0 && shown === 0 && tiles.length > 0;
  noResults.hidden = !empty;
  noResults.textContent = empty ? t('empty.noMatchTags', { query: query.trim() }) : '';
  const found = t('count.foundIn', { scope: CATEGORIES.find((entry) => entry.value === 'tags')!.label, total: num(tiles.length), n: num(shown) });
  announceResult(terms.length > 0 ? (empty ? noResults.textContent : found) : '');
  setCloudTabStop();
  showSection(terms, shown);
  openAll.refresh();
  dock.refresh();
}

/**
 * Opens tag `key` in 태그 (078): its details and bookmarks under the tags, its tile marked open and in
 * sight, and a screen reader told what it holds. Its tile takes focus when `focus` (Enter in the
 * search field).
 */
function openTag(key: string, focus = false): void {
  const group = tagGroupOf(key);
  if (!group) return;
  openTagKey = key;
  tagFoldersAll = undefined;
  cloudFocusKey = key;
  render();
  const tile = tagTileOf(key);
  if (tile && focus) tile.focus({ preventScroll: true });
  if (tile) reveal(tile);
  announceResult(`#${group.name}: ${t('tagView.bookmarks', { n: num(group.count) })}, ${t('tagView.folders', { n: num(group.folders.length) })}`);
}

/** Closes the open tag (078); with `focusBack` (Escape, 닫기), focus goes back to its tile. */
function closeTag(focusBack = false): void {
  const key = openTagKey;
  if (key === undefined) return;
  openTagKey = undefined;
  render();
  announceResult('');
  if (!focusBack) return;
  const tile = tagTileOf(key) ?? cloudTabStop();
  if (!tile) return;
  tile.focus({ preventScroll: true });
  reveal(tile);
}

/**
 * Keys on a tag tile (078): the arrow keys, Home and End move between the tags shown (keyboard-nav.ts;
 * ArrowUp on the first row goes to 보여 줄 것, ArrowDown on the last to the open tag's first bookmark);
 * F2 renames the tag and Delete deletes it (after asking), as on a bookmark's tile. Enter and Space
 * open it (it is a button), Escape closes it (closeTagOnEscape).
 */
function tagTileKeys(event: KeyboardEvent): void {
  const tile = (event.target as Element | null)?.closest<HTMLElement>('.tag-tile');
  const key = tile?.dataset.tagKey;
  if (!tile || key === undefined || !isPlainKey(event)) return;
  if (MOVE_KEYS.has(event.key)) {
    const shown = shownTagTiles();
    const at = shown.indexOf(tile);
    if (at < 0) return;
    // Where the tiles are laid out: each stands in an item as high as its row (styles/tag-view.css).
    const boxes = shown.map((entry) => {
      const item = entry.parentElement!;
      return { left: item.offsetLeft, top: item.offsetTop, width: item.offsetWidth };
    });
    const to = tileTarget(boxes, at, event.key);
    event.preventDefault();
    if (to === 'above') showSwitch.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    else if (to !== undefined) {
      shown[to]!.focus({ preventScroll: true });
      reveal(shown[to]!);
    } else if (event.key === 'ArrowDown' && openTagKey !== undefined) focusTile(focusableTiles(cards)[0]);
    return;
  }
  if (event.key === 'F2') {
    event.preventDefault();
    void renameTagNamed(key);
  } else if (event.key === 'Delete') {
    event.preventDefault();
    void deleteTagNamed(key);
  }
}

/**
 * Escape closes the open tag (078), focus going back to its tile: from the tags, its details, or its
 * bookmarks (unless a folder window is active, whose Escape closes it: closePanelOnEscape, which runs
 * after this). Not while an editor or a dialog takes it, an input method is composing, or in a field.
 */
function closeTagOnEscape(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || scope !== 'tags' || openTagKey === undefined) return;
  if (editing || confirmDialog.open || nameDialog.open) return;
  const target = event.target as Element | null;
  if (!target || target.closest('input, textarea, select')) return;
  const inTags = tagCloud.contains(target) || tagDetail.contains(target);
  if (!inTags && !(cards.contains(target) && !windows.active())) return;
  event.preventDefault();
  closeTag(true);
}

/**
 * A folder of the open tag's bookmarks pressed (078): opened in a folder window, focus going into it
 * from the keyboard as from a folder tile (and back to the folder when it closes so: windowClosed); 맨
 * 위 shows 전체 without search words, the bookmark bar's view.
 */
function openTagFolder(event: MouseEvent): void {
  const more = (event.target as Element | null)?.closest<HTMLElement>('.tag-folders-more');
  if (more) {
    showAllTagFolders(more);
    return;
  }
  const chip = (event.target as Element | null)?.closest<HTMLElement>('.tag-folder');
  const id = chip?.dataset.folderId;
  if (!chip || id === undefined) return;
  if (chip.dataset.top !== undefined) {
    search.value = '';
    setScope('all');
    if (event.detail === 0) focusTile(focusableTiles(cards)[0]);
    return;
  }
  const win = openFolder(id);
  win.openerId = id;
  if (event.detail === 0 && !focusTile(focusableTiles(win.cards)[0])) win.close.focus();
}

/**
 * 폴더 N곳 더 보기 pressed (078): the open tag's other folders show in its place, kept so while the tag
 * stays open; focus goes to the first of them.
 */
function showAllTagFolders(more: HTMLElement): void {
  const group = tagGroupOf(openTagKey);
  if (!group) return;
  tagFoldersAll = group.key;
  const rest = group.folders.slice(TAG_FOLDERS_SHOWN).map(tagFolderChip);
  more.replaceWith(...rest);
  rest[0]?.focus();
}

/** Why `text` cannot be a tag's name (078, tags.ts parseTagName), as the name dialog says it; none when it can. */
function tagNameProblem(text: string): string | undefined {
  const name = parseTagName(text);
  if (name.ok) return undefined;
  if (name.reason === 'tooLong') return t('tags.tooLong', { length: MAX_TAG_LENGTH });
  return t(name.reason === 'empty' ? 'tagView.nameEmpty' : 'tagView.nameSeparator');
}

/**
 * Changes the tags by `change` (078: a rename, a delete, or the way back), drawn once when it is done:
 * the change events of the store wait meanwhile (onTagsChanged). What it did.
 */
function changeTags(change: () => TagEdit): TagEdit {
  changingTags = true;
  try {
    return change();
  } finally {
    changingTags = false;
  }
}

/** Two edits of the tags one after the other as one (078: a merge), for one way back: each key's tags before the first and after the last. */
function joinTagChanges(first: readonly TagChange[], second: readonly TagChange[]): TagChange[] {
  const joined = new Map<string, TagChange>();
  for (const change of first) joined.set(change.key, { ...change });
  for (const change of second) {
    const earlier = joined.get(change.key);
    if (earlier) earlier.after = change.after;
    else joined.set(change.key, { ...change });
  }
  return [...joined.values()];
}

/**
 * Renames tag `key` (078: 이름 바꾸기 in its details, or F2 on its tile) to the name typed in the name
 * dialog, which says why a name cannot be one (tags.ts parseTagName). A tag editor open is saved and
 * closed first (pressing here took focus from it), and nothing is done while one is open. The name of
 * another tag joins the two, after asking; the tag joined takes the name typed too, every spelling of
 * it, so the tag is named as typed. The name it has brings its other spellings together (079). One save
 * for all of it (metadata-store.ts); the details show the tag under its new name (the one joined), and
 * 되돌리기 is offered for a while.
 */
async function renameTagNamed(key: string): Promise<void> {
  const end = await tagEditTurn();
  try {
    await editDone;
    const group = editing ? undefined : tagGroupOf(key);
    if (!group) return;
    const said = tagGoneSaid;
    const typed = await askName({ label: t('tagView.renameLabel', { tag: group.name }), button: t('name.renameButton'), value: group.name, check: tagNameProblem });
    const parsed = typed === undefined ? undefined : parseTagName(typed);
    if (!parsed?.ok) return;
    const name = parsed.tag;
    await editDone;
    if (editing) return;
    const from = tagGroupOf(key);
    if (!from) {
      sayTagGone(key, group.name, said);
      return;
    }
    const to = tagKey(name);
    const into = to === from.key ? undefined : tagGroupOf(to);
    if (into) {
      const mine = new Set(from.bookmarkIds);
      const both = into.bookmarkIds.filter((id) => mine.has(id)).length;
      const vars = { from: from.name, to: name, n: num(from.count + into.count - both), both: num(both) };
      if (!(await confirmDelete(t(both > 0 ? 'tagView.mergeConfirmBoth' : 'tagView.mergeConfirm', vars), t('tagView.merge')))) return;
      await editDone;
      if (editing) return;
      if (!tagGroupOf(key)) {
        sayTagGone(key, from.name, said);
        return;
      }
    }
    let edit: TagEdit;
    try {
      edit = changeTags(() => {
        const renamed = store.renameTag(from.name, name);
        if (!renamed.ok || !into) return renamed;
        const joined = store.renameTag(name, name);
        return joined.ok ? { ok: true, changes: joinTagChanges(renamed.changes, joined.changes) } : renamed;
      });
    } catch (error) {
      refreshTags();
      showStatus(t('edit.tagsFailed', { error: error instanceof Error ? error.message : String(error) }), 'error');
      return;
    }
    if (!edit.ok) {
      showStatus(t('tagView.notReady'), 'error');
      return;
    }
    // The same name, spelled so everywhere: nothing changed. The store tells (079): it knows the tags of
    // pages this PC has no bookmark of too.
    if (edit.changes.length === 0) return;
    // The tag under its new name (or the one it joined) shows open; its tile, focused (F2) or with
    // focus lost, takes it again. Its new name hidden by the search words, the tags' Tab stop, else
    // the search field, as after a delete.
    const focusTag = scope === 'tags' && focusOnTagOrLost();
    if (scope === 'tags') {
      openTagKey = to;
      cloudFocusKey = to;
    }
    refreshTags();
    if (focusTag) (tagTileOf(to) ?? cloudTabStop() ?? search).focus();
    const { changes } = edit;
    const done = into ? 'tagView.merged' : name === from.name ? 'tagView.respelled' : 'tagView.renamed';
    const what = t('undo.rename', { name: `#${from.name}` });
    const way = undo.keep(what, (said) => void undoTagEdit(changes, said, { back: from.key, after: to, reopen: true }));
    showStatus(t(done, { from: from.name, to: name }), 'info', way);
  } finally {
    keepTagFocus();
    end();
  }
}

/**
 * Deletes tag `key` (078: 지우기 in its details, or Delete on its tile) from every bookmark after asking
 * (the bookmarks stay); a tag editor open is saved and closed first, as for a rename. Its details close,
 * focus goes to the tile after it (else the one before), and 되돌리기 is offered for a while.
 */
async function deleteTagNamed(key: string): Promise<void> {
  const end = await tagEditTurn();
  try {
    await editDone;
    const group = editing ? undefined : tagGroupOf(key);
    if (!group) return;
    const said = tagGoneSaid;
    if (!(await confirmDelete(t('tagView.deleteConfirm', { tag: group.name, n: num(group.count) }), t('tagView.deleteButton')))) return;
    await editDone;
    if (editing) return;
    const gone = tagGroupOf(key);
    if (!gone) {
      sayTagGone(key, group.name, said);
      return;
    }
    const shown = shownTagTiles();
    const at = shown.findIndex((tile) => tile.dataset.tagKey === key);
    const nextKey = at < 0 ? undefined : (shown[at + 1] ?? shown[at - 1])?.dataset.tagKey;
    const edit = changeTags(() => store.deleteTag(gone.name));
    if (!edit.ok) {
      showStatus(t('tagView.notReady'), 'error');
      return;
    }
    const wasOpen = openTagKey === key;
    if (wasOpen) openTagKey = undefined;
    if (cloudFocusKey === key) cloudFocusKey = nextKey;
    refreshTags();
    if (scope === 'tags') (tagTileOf(nextKey) ?? cloudTabStop() ?? search).focus();
    const { changes } = edit;
    const what = t('undo.delete', { name: `#${gone.name}` });
    const way = undo.keep(what, (said) => void undoTagEdit(changes, said, { back: key, after: undefined, reopen: wasOpen }));
    showStatus(t('tagView.deleted', { tag: gone.name, n: num(gone.count) }), 'info', way);
  } finally {
    keepTagFocus();
    end();
  }
}

/**
 * Tag `key` (named `name`) went while a dialog about it was open (078): said so, unless its details
 * closed for it and said so meanwhile (`said`: tagGoneSaid as the dialog opened).
 */
function sayTagGone(key: string, name: string, said: typeof tagGoneSaid): void {
  if (tagGoneSaid !== said && tagGoneSaid?.key === key) return;
  showStatus(t('tagView.gone', { tag: name }));
}

/**
 * Focus lost as a rename or delete of a tag ends (078: its dialog closed, the button or tile that opened
 * it gone meanwhile with the tag, on another PC), or with the toast of its 되돌리기 (079: nothing left to
 * undo, the tags not read; 080: undone after leaving 태그), or with the last tag there, undone with the edit
 * that gave it (080): to the tags' Tab stop in 태그, else the search field.
 */
function keepTagFocus(): void {
  if (focusLost()) ((scope === 'tags' ? cloudTabStop() : undefined) ?? search).focus();
}

/**
 * Whether focus is nowhere (078): on nothing, or on what no longer shows, as in a dialog just closed
 * whose opener went meanwhile (Chrome lets go of it only a moment later).
 */
function focusLost(): boolean {
  const active = document.activeElement;
  return active === null || active === document.body || !active.checkVisibility();
}

/** Waits for the rename or delete of a tag before this one to end (078, tagEditChain); call what it gives when this one ends. */
async function tagEditTurn(): Promise<() => void> {
  const before = tagEditChain;
  let end = () => {};
  tagEditChain = new Promise((resolve) => (end = resolve));
  await before;
  return end;
}

/** Whether focus is on a tag's tile, or nowhere (078: its element gone with what was drawn, or a toast's button pressed). */
function focusOnTagOrLost(): boolean {
  return focusLost() || tagCloud.contains(document.activeElement);
}

/**
 * Goes back from a rename or delete of a tag (078), or from an edit of a bookmark's tags (080): the keys
 * not changed again since get back what they had (metadata-store.ts revertTagEdit), in one save, and
 * `said` is said. For a tag (`tag`), in 태그: `back` opens again (`reopen`: after a rename, or a delete of
 * the tag open) when the tag open now is still the one the change left (`after`: the new name's, none
 * after a delete); focus, gone with the 되돌리기 pressed, goes to its tile. With every key changed again
 * since, it says there is nothing to undo, what is open as it is (079). For a bookmark's tags (080), focus
 * stays where it was; gone with the tag, it goes as keepTagFocus has it.
 */
async function undoTagEdit(
  changes: readonly TagChange[],
  said: string,
  tag?: { back: string; after: string | undefined; reopen: boolean },
): Promise<void> {
  // An editor open still (a photo that could not be read, the next one asked for while one was being saved)
  // holds the page: done as soon as it closes.
  do {
    await editDone;
  } while (editing);
  const keepFocus = tag ? keepTagFocus : focusBeforeToast;
  const edit = changeTags(() => store.revertTagEdit(changes));
  if (!edit.ok) {
    showStatus(t('tagView.notReady'), 'error');
    keepFocus();
    return;
  }
  if (edit.changes.length === 0) {
    showStatus(t('restore.changedSince'));
    keepFocus();
    return;
  }
  if (!tag) {
    // Focus first, on the dock's button it was on while that is there: drawn again, the same one has it. Said
    // last, over what the drawing says: the open tag may go with the edit, and be closed.
    keepFocus();
    const had = !focusLost();
    refreshTags();
    showStatus(said);
    if (had) keepTagFocus();
    return;
  }
  const focusTag = scope === 'tags' && focusOnTagOrLost();
  if (scope === 'tags') {
    if (tag.reopen && openTagKey === tag.after) openTagKey = tag.back;
    if (tag.after === undefined || cloudFocusKey === tag.after) cloudFocusKey = tag.back;
  }
  refreshTags();
  showStatus(said);
  if (focusTag) (tagTileOf(tag.back) ?? cloudTabStop() ?? search).focus();
  else keepFocus();
}

/**
 * Shows only the tiles that match the search words, and updates the count. Starting or clearing a
 * search draws the outer list again (in 전체, the bookmark bar or every bookmark).
 */
function applyFilter(): void {
  const terms = parseSearch(search.value);
  if ((terms.length > 0) !== searching) {
    render();
    return;
  }
  if (scope === 'tags') {
    filterTags(terms);
    return;
  }
  const all = searching ? [...cards.querySelectorAll<HTMLElement>('.card, .folder-card')] : [];
  // 중복 keeps its order, each page's copies side by side under its header (059, 062): only hidden there.
  const ordering = searching && scope !== 'duplicates';
  holdPage(ordering);
  // The best matches first (047), the chosen sort among equals (each tile's place in it, from render).
  const results = ranked(
    all.flatMap((card, at) => {
      const text = searchTextOf(card.dataset.folderId ?? card.dataset.id ?? '');
      return text ? [{ card, text, at: Number(card.dataset.searchOrder ?? at) }] : [];
    }),
    terms,
  ).map(({ card }) => card);
  const shown = results.length;
  const visible = new Set(results);
  for (const card of all) {
    if (card.hidden === visible.has(card)) card.hidden = !card.hidden;
  }
  if (ordering) orderResults(results);
  // A page's header goes with its last card shown (062).
  if (scope === 'duplicates') {
    const pagesShown = new Set([...cards.querySelectorAll<HTMLElement>('.card:not([hidden])')].map((card) => card.dataset.group));
    for (const header of cards.querySelectorAll<HTMLElement>('.dup-group')) header.hidden = !pagesShown.has(header.dataset.groupKey);
  }
  const total = num(items.length);
  // Always the whole library (050): a search does not change the header's width; the number found
  // is in the section heading and told to a screen reader.
  count.textContent = t('count.bookmarks', { n: total });
  // Within a scope (059), out of its tiles.
  const found =
    scope === 'all'
      ? t('count.found', { total, n: num(shown) })
      : t('count.foundIn', { scope: CATEGORIES.find((entry) => entry.value === scope)!.label, total: num(all.length), n: num(shown) });
  // Nothing matched among the tiles searched; a scope with nothing in it says so itself (its empty
  // text), not that nothing matched. Folders are searched in 폴더 with no bookmarks at all, too (059).
  const empty = terms.length > 0 && shown === 0 && all.length > 0;
  const query = search.value.trim();
  // In 폴더 it is folders that were looked for (059).
  const said = empty ? t(scope === 'folders' ? 'empty.noMatchFolders' : 'empty.noMatch', { query }) : '';
  announceResult(terms.length > 0 ? said || found : '');
  // No bookmark at all, but folders (080): how to make one, over them.
  const none = items.length === 0 && terms.length === 0 && scope === 'all' && cards.querySelector('.folder-card') !== null;
  noResults.textContent = none ? t('empty.none') : said;
  noResults.hidden = noResults.textContent === '';
  for (const chip of tagBar.querySelectorAll<HTMLElement>('.tag-chip')) {
    chip.setAttribute('aria-pressed', String(isChipActive(chip.dataset.tag ?? '', terms)));
  }
  showSection(terms, shown);
  openAll.refresh();
  dock.refresh();
}

/**
 * Whether the words typed now would leave nothing of the scope to show (080: searchAsTyped), told from
 * the bookmarks, not the tiles: the first letter of a search is typed over the outer view's.
 */
function findsNothing(): boolean {
  const terms = parseSearch(search.value);
  if (terms.length === 0) return false;
  if (scope === 'tags') return !currentTagGroups().some((group) => matchesTagQuery(group, search.value));
  const inScope = () => {
    if (scope === 'folders') return allFolders();
    if (scope === 'untagged') return items.filter((item) => tagsOf(item).length === 0);
    return scope === 'duplicates' ? duplicatePages().flatMap((page) => page.entries) : items;
  };
  return !inScope().some(({ id }) => {
    const text = searchTextOf(id);
    return text !== undefined && searchScore(text, terms) > 0;
  });
}

/**
 * The bookmarks 모두 열기 opens (080), in the order they show: what a search found, or the open tag's. None
 * in a scope without words (its folder windows and lists are for looking through), in 폴더 (folders show),
 * nor in 중복, where a page shows once for each copy.
 */
function bookmarksToOpen(): BookmarkItem[] {
  const found = searching && (scope === 'all' || scope === 'bookmarks' || scope === 'untagged');
  if (!found && (scope !== 'tags' || openTagKey === undefined)) return [];
  return [...cards.querySelectorAll<HTMLElement>('.card:not([hidden])')].flatMap((card) => itemsById.get(card.dataset.id ?? '') ?? []);
}

/** How long letters still being composed may find nothing before that is shown (080). */
const COMPOSING_MS = 500;
/** Until then; 0 when what shows is what the words find. */
let composingTimer = 0;

/**
 * Searches as it is typed. A Korean syllable on its way (음ㅇ, before 음악) is found nowhere, so the results
 * went and came back at every few keys: while it is being composed, words that would find nothing leave what
 * shows as it is (080), until they find something, the syllable is done (compositionend), or no key came for
 * COMPOSING_MS. That last, since an input method keeps the last syllable open for as long as it is not left.
 */
function searchAsTyped(event: Event): void {
  window.clearTimeout(composingTimer);
  composingTimer = 0;
  if (event instanceof InputEvent && event.isComposing && findsNothing()) composingTimer = window.setTimeout(showComposed, COMPOSING_MS);
  else applyFilter();
}

/** Shows what the words find, if a syllable being composed kept it waiting (080). */
function showComposed(): void {
  if (composingTimer === 0) return;
  window.clearTimeout(composingTimer);
  composingTimer = 0;
  applyFilter();
}

/** The frame in which the page is let go again (holdPage). */
let holdFrame = 0;

/**
 * Keeps the page where it is scrolled to while the results change places (079): Chrome would go along with a
 * tile on the screen to its new place, thousands of pixels away (scroll anchoring). Only until they are drawn,
 * the frame after the next: scrolled up into tiles not drawn yet, whose heights Chrome does not know, the page
 * needs it.
 */
function holdPage(hold: boolean): void {
  cancelAnimationFrame(holdFrame);
  cards.style.overflowAnchor = hold ? 'none' : '';
  if (!hold) return;
  holdFrame = requestAnimationFrame(() => {
    holdFrame = requestAnimationFrame(() => holdPage(false));
  });
}

/**
 * Keeps what shows of the page's list and of every open folder window's where it is on the screen (keepPlace) as
 * what changed is drawn (080: bookmarks, tags or looks), and returns what to call once it is.
 */
function keepPlaces(): () => void {
  const lists = [cards, ...windows.all().map((win) => win.cards)].map(keepPlace);
  return () => {
    for (const keep of lists) keep();
  };
}

/**
 * keepPlaces, for one list: the first row that shows stays, however many tiles come or go above it and however tall
 * those get. Chrome's own way (scroll anchoring) goes along with the first tile on the screen: a row up as one above
 * it goes, and by what a row grows whose end the header covers. It does so halfway too, as the tile with focus is
 * taken out. A list whose start shows is left to it, but not a search's results once scrolled at all: for most of
 * them it is off (holdPage). The words typed in 태그 look for tags, not for what this list holds. A list with none
 * of its tiles left is not scrolled.
 */
function keepPlace(list: HTMLElement): () => void {
  const page = list === cards;
  const scroller = page ? document.documentElement : list;
  const { scrollTop, clientHeight } = scroller;
  const shown = () => ([...list.children] as HTMLElement[]).filter((tile) => !tile.hidden);
  /** Tells how far down what is scrolled each tile is now, lifted by the pointer or not. */
  const places = () => {
    let from: number | undefined;
    return (tile: HTMLElement) => {
      from ??= (tile.offsetParent?.getBoundingClientRect().top ?? 0) + (page ? scroller.scrollTop : 0);
      return from + tile.offsetTop;
    };
  };
  const before = shown();
  const placeOf = places();
  /** The first tile that goes on under `edge`. */
  const under = (edge: number) => before.findIndex((tile) => placeOf(tile) + tile.offsetHeight > edge);
  const top = scrollTop + (page ? 0 : list.getBoundingClientRect().top);
  const first = under(page ? top + barBottom() : top);
  const results = page && searching && scope !== 'tags';
  if (first < 0 || (first === 0 && !(results && scrollTop > 0))) return () => undefined;
  scroller.style.overflowAnchor = 'none';
  const place = placeOf(before[first]!);
  const next = before.findIndex((tile, at) => at > first && tile.offsetTop !== before[first]!.offsetTop);
  const wide = (next < 0 ? before.length : next) - first;
  /** How many tiles there are from that row's start down to `edge` (less than none: up to it). */
  const count = (edge: number) => {
    const at = under(edge);
    return (at < 0 ? before.length : at) - first;
  };
  // What Chrome keeps drawn, by how many tiles: what shows of the list and one and a half of the tab's heights more
  // each way. Above, no fewer than fill that in rows as tall as this one: new ones may come in where there were none.
  // And a row more: with other tiles in it, the furthest one has only some of those.
  const far = 1.5 * window.innerHeight;
  const rows = Math.ceil((place - top + far) / before[first]!.offsetHeight);
  const columns = getComputedStyle(list).gridTemplateColumns.split(' ').length;
  const up = Math.max(-count(top - far), rows * columns) + columns;
  const down = count(top + clientHeight + far);
  const above = new Set(before.slice(0, first).map(keyOfElement));
  const others = new Set(before.slice(first).map(keyOfElement));
  return () => {
    // Where that row starts now: past as many of those above it, and as few of the others, as can be.
    const after = shown();
    const signs = after.map(keyOfElement).map((key) => (above.has(key) ? -1 : others.has(key) ? 1 : 0));
    let [start, least, sum] = [0, 0, 0];
    for (const [at, sign] of signs.entries()) {
      sum += sign;
      if (sum <= least) [start, least] = [at + 1, sum];
    }
    // By the tile in its middle: those at its ends may have gone a row up or down.
    const middle = after[Math.min(start + Math.floor(wide / 2), after.length - 1)];
    if (middle && list.checkVisibility() && signs.some(Boolean)) {
      drawNow(after.slice(Math.max(0, start - up), start + down));
      const there = scrollTop + places()(middle) - place;
      // Whole pixels (offsetTop): a single one too, for what is rounded off now to come back with the next change.
      if (Math.abs(there - scroller.scrollTop) > 0.5) scroller.scrollTop = there;
    }
    // From here on Chrome's way again, a search's results too: tiles further up get their heights as they are drawn.
    scroller.style.overflowAnchor = '';
    if (page) holdPage(false);
  };
}

/**
 * Gives `tiles` the heights they have, now: one built anew, or not on the screen yet, has one only assumed until it
 * is drawn (content-visibility). Let go of once it was, the frame after the next, it keeps the one it has.
 */
function drawNow(tiles: readonly HTMLElement[]): void {
  for (const tile of tiles) tile.style.contentVisibility = 'visible';
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      for (const tile of tiles) tile.style.contentVisibility = '';
    }),
  );
}

/**
 * Puts the tiles found in the order of `results`, moving only those out of their place among the tiles shown
 * (079: putting every tile back at each letter drew thousands again). The hidden ones stay where they are;
 * the drawing that ends the search puts all in order.
 */
function orderResults(results: readonly HTMLElement[]): void {
  let next = cards.firstElementChild as HTMLElement | null;
  for (const card of results) {
    while (next?.hidden) next = next.nextElementSibling as HTMLElement | null;
    if (next === card) next = card.nextElementSibling as HTMLElement | null;
    else cards.insertBefore(card, next);
  }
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

/**
 * The heading over the tiles: what they are (the scope, the tag or the search words, and in a scope
 * other than 전체 both, 059) and how many: the number found while searching, else scopeCount(). It
 * says it alone (054): no line above it names the kind.
 */
function showSection(terms: ReturnType<typeof parseSearch>, shown: number): void {
  const pressedTag = [...tagBar.querySelectorAll<HTMLElement>('.tag-chip')].find((chip) => chip.getAttribute('aria-pressed') === 'true')?.dataset.tag;
  const current = CATEGORIES.find((entry) => entry.value === scope)!;
  const query = search.value.trim();
  // A tag chip's words alone as the tag (in 전체 and 북마크, where a chip narrows the view, 078), else
  // the words as typed in quotes.
  const words = pressedTag !== undefined && (scope === 'all' || scope === 'bookmarks') ? `#${pressedTag}` : `‘${query}’`;
  sectionName.textContent = terms.length === 0 ? current.title : scope === 'all' ? words : `${current.label} · ${words}`;
  sectionCount.textContent = num(terms.length > 0 ? shown : scopeCount());
  keepHeadingRoom(current.title);
}

/**
 * The heading's number with no search words. In 전체 it is every bookmark, however deep in folders
 * (077): its tiles are the bookmark bar's folders and bookmarks, which `전체 북마크` does not count,
 * and the hidden count and a search's "N개 중" say the same number. In 태그 (078) it is the tags.
 * Elsewhere it is the scope's tiles, all of one kind (a page's header in 중복 is not one, 062).
 */
function scopeCount(): number {
  if (scope === 'all') return items.length;
  if (scope === 'tags') return currentTagGroups().length;
  return cards.querySelectorAll('.card, .folder-card').length;
}

/**
 * 모두 정리 (062) is one more tool beside the heading: while it shows, the heading keeps room for the
 * section's title and count (`title`, as with no search words, so typing moves nothing), and the
 * tools go to a line of their own rather than cut it. Elsewhere the heading gives up width first (052).
 */
function keepHeadingRoom(title: string): void {
  if (cleanAllButton.hidden) {
    sectionHeading.style.removeProperty('min-width');
    return;
  }
  const [name, count] = [sectionName.textContent, sectionCount.textContent];
  sectionName.textContent = title;
  sectionCount.textContent = num(scopeCount());
  // The words' own width, however wide the heading is now (cut or not).
  const room = sectionCount.getBoundingClientRect().right - sectionName.getBoundingClientRect().left;
  sectionName.textContent = name;
  sectionCount.textContent = count;
  sectionHeading.style.minWidth = `min(100%, ${Math.ceil(room)}px)`;
}

function scheduleReload(): void {
  if (importing) return;
  if (editing || dragging || changingTogether) {
    reloadPending = true;
    return;
  }
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    if (editing || dragging || changingTogether) reloadPending = true;
    else void load();
  }, RELOAD_DELAY_MS);
}

/**
 * Makes several bookmark changes at once (062: deleting copies, putting them back) with one drawing
 * for all: the reloads they cause wait while `change` runs, then the gallery loads once, now (after
 * an edit in progress ends; one started or a drag meanwhile reloads when it ends, as always).
 */
async function changeTogether(change: () => Promise<void>): Promise<void> {
  changingTogether = true;
  try {
    await change();
  } finally {
    changingTogether = false;
  }
  await editDone;
  if (editing || dragging) return;
  reloadPending = false;
  clearTimeout(reloadTimer);
  await load();
}

/** Checks how full storage.sync is, once what is kept there stops changing (080: thumbnails and folder looks too). */
function checkUsageSoon(): void {
  clearTimeout(usageTimer);
  usageTimer = setTimeout(() => void checkUsage(), USAGE_CHECK_DELAY_MS);
}

/** Tags changed (here or on another PC): show them now, or after the current edit. */
function onTagsChanged(): void {
  // Whatever lists the tags meanwhile (an editor's suggestions) works them out again (078), and so does a search.
  tagGroupCache = undefined;
  searchTexts.clear();
  checkUsageSoon();
  // The tag editor open shows its bookmark's tags as they are now (a tag renamed or deleted on another PC,
  // in another tab), so that what is given or typed next is saved with that change rather than over it, the
  // old name coming back (079, as the quick add's window does: 078). Its own changes are what it shows.
  tagEditor?.field.show(store.getTags(tagEditor.key));
  // A rename or delete of a tag made here (078) is drawn once, when it is done (changeTags).
  if (changingTags) return;
  showChangedTags();
}

/** How long a press is waited for (ms): a menu it opens, Chrome's own, may keep its end to itself. */
const PRESS_MS = 1000;
/** Set while something is pressed: from the pointer going down until its click is over. */
let pressTimer: ReturnType<typeof setTimeout> | undefined;
/** Whether tags changed meanwhile, to show once it is let go. */
let tagsWaiting = false;

/**
 * Shows the tags as they are now. While something is edited the tiles listed stay (the one edited among them)
 * until it ends; what they, the rail and the dock say of the tags does not wait (080). A press waited for: the
 * one that closes a tag editor makes a tag of the word typed, and what it is on, drawn again before the
 * pointer is let go, would get no click.
 */
function showChangedTags(): void {
  tagsWaiting = pressTimer !== undefined;
  if (tagsWaiting) return;
  tagsPending = editing;
  if (!editing) {
    refreshTags();
    return;
  }
  const keep = keepPlaces();
  showTagTexts();
  dock.refresh();
  keep();
}
/** The press is over: what waited for it shows. */
function endPress(): void {
  clearTimeout(pressTimer);
  pressTimer = undefined;
  if (tagsWaiting) showChangedTags();
}
/** The press is over in `wait` ms, if nothing ends it before. */
function endPressIn(wait: number): void {
  clearTimeout(pressTimer);
  pressTimer = setTimeout(endPress, wait);
}
document.addEventListener('pointerdown', () => endPressIn(PRESS_MS), true);
// Its click comes with the pointer's release, and ends it once all that listen to it have heard it. A press
// that makes no click ends right after the release (the middle button), or as it turns into a drag.
window.addEventListener('click', endPress);
for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, () => endPressIn(0), true);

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
  const held = status.contains(document.activeElement);
  statusCount += 1;
  status.textContent = message;
  status.classList.toggle('gallery-status--error', kind === 'error' && message !== '');
  if (action && message !== '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gallery-status-action';
    button.textContent = action.label;
    button.addEventListener('click', () => {
      dropToast();
      action.run();
    });
    status.append(button);
  }
  statusMs = action ? UNDO_MS : STATUS_MS;
  startStatusTimer();
  // Another toast came in place of the one whose button had focus (080).
  if (held) focusBeforeToast();
}

/** Takes the toast away as its button is pressed, or ⌘Z on it (080): what is undone puts focus back once it is. */
function dropToast(): void {
  const back = backFromToast;
  backFromToast = undefined;
  showStatus('');
  backFromToast = back;
}

/** How long the toast shown stays, from when nothing holds it. */
let statusMs = STATUS_MS;

/** Counts what the toast has shown (080), to tell what it showed as an edit began from what came since. */
let statusCount = 0;

/**
 * Hides the toast after its time, counted anew from when neither focus nor the pointer is on it (080): its
 * 되돌리기 does not go from under who is about to press it. Nor while the tab is not seen: 유튜브로 이어 보기
 * says how many it plays as its own tab comes in front.
 */
function startStatusTimer(): void {
  clearTimeout(statusTimer);
  if (status.textContent === '' || document.hidden || status.contains(document.activeElement) || status.matches(':hover')) return;
  statusTimer = setTimeout(() => showStatus(''), statusMs);
}

/** What focus is on its way to while an editor that it leaves closes (080): Tab takes it there only then. */
let focusGoing: HTMLElement | undefined;

/** Whether the toast's button has focus (080), pressed or not, or is about to. */
function toastHeld(): boolean {
  return status.contains(document.activeElement) || (focusGoing !== undefined && status.contains(focusGoing));
}

/** How focus goes back where it was before it came to the toast's button (080); none when it came from nowhere. */
let backFromToast: (() => void) | undefined;
/** The toast's button that is for. */
let toastButton: EventTarget | null | undefined;

/**
 * Focus gone with the toast's button (080: 되돌리기 pressed, or another toast in its place): back where it was
 * before it came there, so the keys go on from the same tile.
 */
function focusBeforeToast(): void {
  const back = backFromToast;
  backFromToast = undefined;
  if (!back || !focusLost()) return;
  back();
  stillFocused = document.activeElement;
  clearTimeout(stillTimer);
  stillTimer = setTimeout(() => (stillFocused = null), STILL_MS);
}

/**
 * How focus gets to `to` later on, which it left for the toast's button or was going to as an editor closed
 * (080): to it while it shows, else as any drawing has it (drawn anew or gone meanwhile). An editor (on a tile,
 * in the dock, floating) closes as focus leaves it, one on a tile with its field gone by now: to what was edited.
 * So do the settings: to their button. `still` as rememberFocus has it: the toast stays while focus is on it, and
 * the page may be scrolled meanwhile.
 */
function wayTo(to: HTMLElement, still = false): (() => void) | undefined {
  if (!to.isConnected || to.closest('.card--editing, .dock-editor, .editor-float')) return focusEdited;
  const drawn = to.closest('#palette') ? () => document.getElementById('palette-button')!.focus() : (rememberRail(to) ?? rememberFocus(to, still));
  return () => {
    if (to.isConnected && to.checkVisibility()) to.focus({ preventScroll: true });
    else drawn();
  };
}

function showStorageWarnings(): void {
  const messages = [...storageProblems.values()];
  storageWarning.hidden = messages.length === 0;
  storageWarning.textContent = messages.join(' ');
  // The header's sync line shows only while something is wrong (051), which the warning above explains.
  syncLine.hidden = messages.length === 0;
}

async function checkUsage(): Promise<void> {
  // Its size not told (storage.sync did not answer, as a save may not either: 079), the warning about it
  // stays as it was; nobody waits for this check, so nothing is left to reject.
  const usage = await store.usage().catch(() => undefined);
  if (usage?.nearLimit) {
    const percent = Math.min(100, Math.floor(usage.ratio * 100));
    storageProblems.set('nearLimit', t('storage.nearLimit', { percent }));
  } else if (usage) {
    storageProblems.delete('nearLimit');
  }
  if (store.isReady()) storageProblems.delete('unreadable');
  // Tags refused for want of room wait for the next edit of tags: room made by deleting anything else (080) is
  // tried here. Still too little, it is said again.
  if (storageProblems.has('quota') && !store.isSaved()) await store.flush().catch(() => undefined);
  if (store.isSaved()) storageProblems.delete('quota');
  showStorageWarnings();
}

function onStoreError(error: StoreError): void {
  if (error.type === 'unreadable') {
    storageProblems.set(
      'unreadable',
      t('storage.newer'),
    );
  } else if (error.type === 'quota') {
    storageProblems.set('quota', t('storage.quota'));
  } else {
    showStatus(t('storage.retry', { error: error.message }), 'error');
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
  previewButton.textContent = t(previewsOn ? 'tools.previewsOff' : 'tools.previewsOn');
  previewButton.setAttribute('aria-pressed', String(previewsOn));
}

/**
 * True for bookmarks a web preview is fetched for: public web pages (isPublicWebUrl) that are not
 * YouTube links (they have their own thumbnails, shown while previews are on too) and have no
 * thumbnail chosen on this PC (a photo, an address, or 063 a look typed).
 */
function wantsPreview(url: string): boolean {
  const key = keysByUrl.get(url);
  if (!isPublicWebUrl(url) || parseYouTubeUrl(url) || key === undefined) return false;
  return photos.get(key) === undefined && thumbnailStore.get(key) === undefined && thumbnailStore.getLook(key) === undefined;
}

/** The name the cards and papers of the bookmarks with URL key `key` are found by (076: a web preview's). */
function keyName(key: string): string {
  return `k:${key}`;
}

/** The name the cards and papers of the bookmarks of YouTube playlist `id` are found by (076). */
function playlistName(id: string): string {
  return `p:${id}`;
}

/** The address of the bookmark a card or a folder's paper shows. */
function shownUrl(element: HTMLElement): string | undefined {
  return element.classList.contains('folder-paper') ? element.dataset.url : itemsById.get(element.dataset.id ?? '')?.url;
}

/**
 * The tiles on the screen or near it (076, preview-watch.ts), which alone are asked for: bookmark cards,
 * folder tiles (for their papers) and papers not on a tile (the dock's picture of a window's folder, the
 * folder editor's), in the gallery and in the folder windows (each its own list, scrolled apart). And
 * the cards and papers a picture fetched goes on, by name (showFetched).
 */
const previewWatch = watchPreviews(document.body, {
  watch: '.card[data-id], .folder-card, .folder-paper[data-url]:not(.folder-card *)',
  shows: '.card[data-id], .folder-paper[data-url]',
  names: (element) => {
    const url = shownUrl(element);
    if (url === undefined) return [];
    const key = keysByUrl.get(url);
    const playlist = playlistOnlyId(url);
    return [...(key === undefined ? [] : [keyName(key)]), ...(playlist === undefined ? [] : [playlistName(playlist)])];
  },
  scroller: (element) => element.closest<HTMLElement>('.folder-window-cards'),
  cameNear: requestPreviewsOf,
});

/** The requests whose answer is shown when it comes: one asked for again while under way (a tile come near again) adds nothing. */
const awaited = new WeakSet<Promise<string | null | undefined>>();

/** Shows the picture `fetched` brings (none: nothing) on the cards and papers found by `name`, unless previews went off since. */
function showWhenFetched(fetched: Promise<string | null | undefined>, name: string, youtube: boolean): void {
  if (awaited.has(fetched)) return;
  awaited.add(fetched);
  void fetched.then((src) => {
    if (src && previewsOn) showFetched(name, src, youtube);
  });
}

/**
 * While previews are on (061), asks for the picture fetched for the bookmark at `url` unless it is
 * cached, while the browser is online: its playlist's thumbnail, not for a bookmark with a look typed
 * (063, which shows no picture fetched); else its web preview (wantsPreview). Shown on the bookmark's
 * cards and papers wherever they are shown when it comes.
 */
function requestPreview(url: string): void {
  const key = keysByUrl.get(url);
  const playlist = playlistOnlyId(url);
  if (playlist !== undefined) {
    if (!navigator.onLine || (key !== undefined && thumbnailStore.getLook(key) !== undefined) || playlistThumbnails.get(playlist) !== undefined) return;
    showWhenFetched(playlistThumbnails.request(playlist), playlistName(playlist), true);
  } else if (key !== undefined && navigator.onLine && wantsPreview(url) && webPreviews.get(key) === undefined) {
    showWhenFetched(webPreviews.request(key, url), keyName(key), false);
  }
}

/**
 * Asks for the pictures of what `element`, come on or near the screen (076), shows: a card's bookmark,
 * a folder tile's papers shown (not under the folder's own text or image, 064), a paper's bookmark.
 */
function requestPreviewsOf(element: HTMLElement): void {
  if (!previewsOn || previewsHeld > 0 || !element.isConnected) return;
  const shown = element.classList.contains('folder-card')
    ? [...element.querySelectorAll<HTMLElement>('.folder-paper[data-url]')].filter((paper) => paper.checkVisibility())
    : [element];
  for (const one of shown) {
    const url = shownUrl(one);
    if (url !== undefined) requestPreview(url);
  }
}

/**
 * Asks for the pictures of the tiles on or near the screen now (076), as when they came near: after a
 * load, previews turned on, a thumbnail chosen no more. Tiles drawn anew are asked for as they come near.
 * The playlists whose request failed are asked again from now (as each of these asked for all, before).
 */
function requestPreviewsNear(): void {
  if (!previewsOn) return;
  playlistThumbnails.forgetFailures();
  for (const element of previewWatch.near()) requestPreviewsOf(element);
}

/** Stops the requests waiting or under way (076), none of them cached: they are asked for again once asked for. */
function stopPreviewRequests(): void {
  webPreviews.cancelAll();
  playlistThumbnails.cancelAll();
}

/**
 * Runs `change`, which may take the access to websites away, with no preview asked for until it ends
 * (076): the requests waiting or under way stop first, and none goes out meanwhile, as one would go
 * without access, fail and be cached as failed for a day.
 */
async function holdPreviews<T>(change: () => Promise<T>): Promise<T> {
  previewsHeld += 1;
  stopPreviewRequests();
  try {
    return await change();
  } finally {
    previewsHeld -= 1;
  }
}

/**
 * Turns previews on or off as the permission now is: tiles are rebuilt with or without YouTube
 * thumbnails and web previews (061: the cards, the folder tiles' papers, in the gallery and in every
 * open folder window, and the dock's picture), and those not cached are asked for when turned on, for
 * the tiles on or near the screen (076). Turned off, the requests waiting or under way stop, none of
 * them cached: they are asked for again once previews are on.
 */
function setPreviewsOn(on: boolean): void {
  if (previewsOn === on) return;
  previewsOn = on;
  if (!on) stopPreviewRequests();
  showPreviewState();
  // The thumbnail editor's 자동 says so (063: it may have turned them on itself), and the welcome (068).
  thumbEditor?.previewsChanged(on);
  welcome.previewsChanged(on);
  onThumbnailsChanged([...new Set(items.map((item) => keysByUrl.get(item.url)).filter((key) => key !== undefined))]);
  requestPreviewsNear();
}

/** Says that previews could not be turned on or off, which stay as they were. */
function sayPreviewsFailed(error: unknown): void {
  showStatus(t('previews.failed', { error: error instanceof Error ? error.message : String(error) }), 'error');
}

/**
 * The preview button gives the access to websites back, or tells what previews do before asking for it
 * (080, askForPreviews). Access Chrome would not give back is said in the status line, as is an error of
 * the call. The requests stop first and none is asked for until it is done (076, holdPreviews); they are
 * asked for again if previews stay on.
 */
function togglePreviews(): void {
  if (!previewsOn) {
    previewsDialog.showModal();
    return;
  }
  holdPreviews(() => chrome.permissions.remove({ origins: PREVIEW_ORIGINS })).then(
    (removed) => {
      if (removed) setPreviewsOn(false);
      else {
        showStatus(t('previews.notReleased'), 'error');
        requestPreviewsNear();
      }
    },
    (error: unknown) => {
      sayPreviewsFailed(error);
      requestPreviewsNear();
    },
  );
}

/**
 * Asks for access to websites, which previews need: 계속 was pressed in the window that says what they do
 * (080), and Chrome takes the request in a press only. A refusal is said in the status line.
 */
function askForPreviews(): void {
  // Closed first: focus is back on the button that was pressed for them when Chrome answers.
  previewsDialog.close();
  chrome.permissions.request({ origins: PREVIEW_ORIGINS }).then((granted) => {
    if (granted) setPreviewsOn(true);
    else showStatus(t('previews.notGranted'), 'error');
  }, sayPreviewsFailed);
}

/** The permission changed elsewhere (chrome://extensions...): follow it. */
async function syncPreviewPermission(): Promise<void> {
  setPreviewsOn(await previewsGranted());
}

/**
 * Puts `rebuilt`, the same tile drawn anew, in the place of `tile`: hidden by the search or not as that was,
 * with its place in the search's order and the page it is listed under in 중복 (062).
 */
function putInPlaceOf(tile: HTMLElement, rebuilt: HTMLElement): void {
  rebuilt.hidden = tile.hidden;
  if (tile.dataset.searchOrder !== undefined) rebuilt.dataset.searchOrder = tile.dataset.searchOrder;
  if (tile.dataset.group !== undefined) rebuilt.dataset.group = tile.dataset.group;
  tile.replaceWith(rebuilt);
}

/**
 * Rebuilds the cards of the bookmarks whose URL key is in `keys`, and the folder tiles showing one of
 * them on their papers (061), so they show the thumbnail chosen now, with or without previews (tiles
 * keep their tags, whether the search hides them and their place in its order, and the focused
 * button); the dock then shows the chosen tile as it is now. A card being edited from the dock or a
 * floating editor (063) keeps its place and lock: only its picture is replaced.
 */
function refreshThumbnails(keys: Iterable<string>): void {
  const changed = new Set(keys);
  const restoreFocus = rememberFocus();
  const keep = keepPlaces();
  const replace = (tile: HTMLElement, rebuilt: HTMLElement) => {
    if (tile.classList.contains('card--editing-apart')) {
      const picture = rebuilt.querySelector('.card-thumb');
      if (picture) tile.querySelector('.card-thumb')?.replaceWith(picture);
      if (rebuilt.dataset.signature !== undefined) tile.dataset.signature = rebuilt.dataset.signature;
      return;
    }
    putInPlaceOf(tile, rebuilt);
  };
  for (const card of document.querySelectorAll<HTMLElement>('.card')) {
    const item = itemsById.get(card.dataset.id ?? '');
    const key = item ? keysByUrl.get(item.url) : undefined;
    if (!item || key === undefined || !changed.has(key)) continue;
    replace(card, createCard(item, tagsOf(item)));
  }
  for (const tile of document.querySelectorAll<HTMLElement>('.folder-card')) {
    const node = nodesById.get(tile.dataset.folderId ?? '');
    const [shown] = node && node.url === undefined ? tilesOf([node]) : [];
    if (shown?.kind !== 'folder') continue;
    const papers = shown.folder.previews.flatMap((preview) => (preview.kind === 'bookmark' ? [keysByUrl.get(preview.item.url)] : []));
    if (papers.some((key) => key !== undefined && changed.has(key))) replace(tile, createFolderCard(shown.folder));
  }
  dock.refresh();
  keep();
  restoreFocus();
  // A thumbnail chosen no more (063: a look, which asks for none) leaves the automatic one: asked for
  // now when it was not yet, on or near the screen (076: the tiles rebuilt as they come near, the card
  // edited apart, kept, now).
  requestPreviewsNear();
}

/**
 * Thumbnails chosen on another PC (or here): shown now, or after the current edit when its editor is
 * on the card (063: an editor apart from it lets them show now).
 */
function onThumbnailsChanged(keys: string[]): void {
  if (editing && !editingApart) for (const key of keys) thumbnailsPending.add(key);
  else refreshThumbnails(keys);
}

/** The edit a card or folder button starts (moving and deleting are not edits: moveFromButton, deleteFromButton). */
function actionFromEvent(event: Event): EditAction | undefined {
  const button = (event.target as Element | null)?.closest('.card-action');
  if (!button || button.matches('.card-delete, .card-move')) return undefined;
  const folderTile = button.closest<HTMLElement>('.folder-card');
  const folderId = folderTile?.dataset.folderId;
  if (folderTile && folderId !== undefined) {
    return { id: folderId, kind: button.classList.contains('card-thumb-edit') ? 'folderThumb' : 'folder', tile: folderTile };
  }
  const card = button.closest<HTMLElement>('.card');
  const id = card?.dataset.id;
  if (!card || !id) return undefined;
  if (button.classList.contains('card-thumb-edit')) return { id, kind: 'thumb', tile: card };
  return { id, kind: button.classList.contains('card-edit') ? 'rename' : 'tags', tile: card };
}

/** An edit asked for from a tile's button: the tile pressed (the same bookmark or folder can show
    in the gallery and in a folder window at once, 043), or else the first one shown; and the dock's
    button (its action) when that pressed the tile's (063). A folder's look (064) may be asked for from
    the dock showing a folder window's folder (`window`): edited in the dock without a tile. */
type EditAction = { id: string; kind: EditKind; tile?: HTMLElement; fromDock?: string; window?: HTMLDialogElement };

/** The first card or folder tile of `id` on the page. */
function tileOf(id: string, kind: EditKind): HTMLElement | null {
  const selector = isFolderKind(kind) ? `.folder-card[data-folder-id="${CSS.escape(id)}"]` : `.card[data-id="${CSS.escape(id)}"]`;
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
  action.fromDock = dock.pressing();
  void openEditor(action);
}

/**
 * A panel floating over the page by `tile` (063: the thumbnail editor where there is no dock): under
 * the tile, else above it, else as near it as fits, and never past the window's edges (8px from them)
 * nor over the top bar (061) while the window has room below it. Placed again as it changes size and
 * while the page or a folder window scrolls or the window changes size: with the tile scrolled out of
 * the window, it stays at the window's edge on the tile's side. Returns it, and the function that
 * removes it.
 */
function floatingPanel(tile: HTMLElement): { panel: HTMLElement; remove: () => void } {
  const panel = document.createElement('div');
  panel.className = 'editor-float';
  document.body.append(panel);
  const margin = 8;
  const place = () => {
    const at = tile.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = panel;
    const left = Math.max(margin, Math.min(at.left, window.innerWidth - margin - width));
    // The tops that keep it whole on the screen: from under the top bar, or from the window's top
    // edge when it is too tall for that (its height is at most the window's less the margins).
    const lowest = Math.max(margin, window.innerHeight - margin - height);
    const underBar = Math.max(margin, header.getBoundingClientRect().bottom + margin);
    const highest = underBar <= lowest ? underBar : margin;
    const fits = (top: number) => top >= highest && top <= lowest;
    const below = at.bottom + margin;
    const above = at.top - margin - height;
    const top = fits(below) ? below : fits(above) ? above : Math.min(Math.max(below, highest), lowest);
    panel.style.left = `${Math.round(left)}px`;
    panel.style.top = `${Math.round(top)}px`;
  };
  const resized = new ResizeObserver(place);
  resized.observe(panel);
  window.addEventListener('resize', place);
  document.addEventListener('scroll', place, { capture: true, passive: true });
  return {
    panel,
    remove: () => {
      resized.disconnect();
      window.removeEventListener('resize', place);
      document.removeEventListener('scroll', place, { capture: true });
      panel.remove();
    },
  };
}

/**
 * Puts focus, later on, on what was edited last (080): its tile, else the one now in its place; a window's
 * folder, into that window. Without scrolling, as the page may show something else by then.
 */
let focusEdited: (() => void) | undefined;

/**
 * Takes away the toast shown as an edit began (`shown`, by statusCount), now that it is saved. Not one shown since,
 * nor one whose 되돌리기 is being pressed (080): that press may have closed the editor, and is still to be let go.
 */
function clearStatus(shown: number): void {
  if (statusCount === shown && !toastHeld()) showStatus('');
}

/**
 * Opens an editor on a tile: its name or tag field, or its thumbnail editor (a folder's 폴더 설정,
 * 064, 069); tags and thumbnails in the dock while it shows (063). Pressing another card's button
 * while a field is open first saves and closes that field (it loses focus), then opens the new one.
 * If several buttons are pressed while a save is still running, the last one pressed opens.
 */
async function openEditor(action: EditAction): Promise<void> {
  requested = action;
  await editDone;
  if (requested !== action) return;
  requested = undefined;
  const { id, kind } = action;
  // A folder window's folder (064) is edited in the dock, with no tile: the window must still show it.
  const inWindow = action.window !== undefined;
  if (inWindow && (!action.window!.open || windows.of(action.window!)?.folderId !== id || !dock.shown())) return;
  const card = inWindow ? null : action.tile?.isConnected ? action.tile : tileOf(id, kind);
  const item = itemsById.get(id);
  const folder = nodesById.get(id);
  const forFolder = kind === 'folder';
  if ((!card && !inWindow) || (isFolderKind(kind) ? !folder : !item) || (kind === 'folderThumb' && !folderKeys.has(id)) || editing) return;
  editing = true;
  editingId = id;
  const openers: Record<EditKind, string> = {
    rename: '.card-edit',
    folder: '.card-edit',
    tags: '.card-tags-edit',
    thumb: '.card-thumb-edit',
    folderThumb: '.card-thumb-edit',
  };
  const opener = card?.querySelector<HTMLElement>(openers[kind]) ?? null;
  let savedTitle: string | undefined;
  /** Its name in Chrome before a rename (080: the way back from it). */
  const named = folder && { ...folder };
  /** What is changed of the bookmark's tags here (080: the way back from it). */
  const tagsChanged = new TagsChanged();
  // Where the tile is, for focus once the edit ends and the tile may be gone (046).
  const list = card?.parentElement ?? null;
  const place = list && card ? placeIn(list, card) : -1;
  // The toast shown now (080), which saving the edit takes away.
  const toast = statusCount;
  /** Shows the thumbnail or the folder's look now saved. */
  const applied = () => {
    clearStatus(toast);
    const key = item && keysByUrl.get(item.url);
    if (key !== undefined) onThumbnailsChanged([key]);
    // A folder's look (064): its tiles, the papers showing it, its windows and the dock.
    if (kind === 'folderThumb') showColors();
  };
  const sayNotSaved = (error: unknown) => {
    const failed: Record<EditKind, MessageKey> = {
      rename: 'edit.renameFailed',
      folder: 'edit.renameFailed',
      tags: 'edit.tagsFailed',
      thumb: 'edit.thumbFailed',
      folderThumb: 'edit.thumbFailed',
    };
    showStatus(t(failed[kind], { error: error instanceof Error ? error.message : String(error) }), 'error');
  };
  const toEdited = (scroll: boolean) => {
    if (card) {
      // The tile edited, else (redrawn or gone) the one for it in its list.
      const again = card.isConnected && !card.hidden ? card : focusTarget(list, place, id, kind);
      if (again && !again.hidden) focusTile(again, scroll);
    } else if (inWindow) {
      // A window's folder (064) has no tile: into the window still showing it, as when it is opened
      // from the keyboard (its first tile, else its close button). While it is being saved (080), its close
      // button: a tile there would have the dock go on to it, and close the editor.
      const win = windows.of(action.window!);
      if (win?.folderId === id && (editing || !focusTile(focusableTiles(win.cards)[0], scroll))) win.close.focus();
    }
  };
  focusEdited = () => toEdited(false);
  // Tags and thumbnails (and 064 folders' looks) are edited in the dock while it shows (063), from its
  // button or the tile's (pressed by a script: the tile's bar is hidden beside the dock); focus goes
  // back to that button. Without a dock, tags on the card as before and the thumbnail in a panel
  // floating by it.
  const docked = (kind === 'tags' || kind === 'thumb' || kind === 'folderThumb') && dock.shown();
  const fromDock = action.fromDock;
  /** Whether the editor closed by a key or a button, giving focus back (else focus went where it was put). */
  let focusBack = false;
  const back: FocusReturn = () => {
    focusBack = true;
    return docked && fromDock !== undefined ? dock.actionButton(fromDock) : opener;
  };
  /** Closes the editor apart from the card (063) when the dock moves on to something else. */
  let stopApart: (() => void) | undefined;
  const dockHost = docked ? dock.startEdit(action.window ?? card!, () => stopApart?.()) : null;
  // A window's folder only in the dock: nothing to edit when the dock could not take it.
  if (inWindow && dockHost === null) {
    editing = false;
    editingId = undefined;
    return;
  }
  const editingApartHere = dockHost !== null || kind === 'thumb' || kind === 'folderThumb';
  editingApart = editingApartHere;

  editDone = new Promise((resolve) => {
    let ended = false;
    const end = ({ committed, error, left }: { committed: boolean; error?: unknown; left?: HTMLElement }) => {
      ended = true;
      editing = false;
      editingId = undefined;
      editingApart = false;
      stopApart = undefined;
      tagEditor = undefined;
      // Scrolled away from the tile (080), the page stays where it is as focus goes back to it.
      const seen = !card || inSight(card);
      const goOn = left && wayTo(left);
      // Focus put back on the dock's button (063), which drawing the tiles again below may take away.
      const active = document.activeElement;
      const dockBack = dockHost && active instanceof HTMLElement && dockAside.contains(active) ? active.dataset.action : undefined;
      if (error !== undefined) sayNotSaved(error);
      const keep = keepPlaces();
      focusGoing = left;
      // The way back from what was edited here (080; a new name's is kept as it is saved): the tags the
      // bookmark had.
      if (kind === 'tags' && item) keepTagsBack(item, tagsChanged);
      // The search looks for the name saved from now on, not the one before (079).
      if (savedTitle !== undefined) searchTexts.clear();
      if (committed && forFolder && savedTitle !== undefined) {
        // Show the new name right away; the onChanged reload may wait for another edit.
        // The next edit, which may open before that reload, starts from the saved name too.
        if (folder) folder.title = savedTitle;
        if (card) {
          setFolderCardTitle(card, savedTitle);
          // The tile no longer shows what its signature says, so the next redraw rebuilds it from
          // Chrome's name, even if that name went back to the old one in the meantime.
          delete card.dataset.signature;
        }
        clearStatus(toast);
      } else if (committed && item && savedTitle !== undefined) {
        // Show the new name right away; the onChanged reload may wait for another edit. The move dialog and the
        // way back from the next rename take it from the node (080).
        if (folder) folder.title = savedTitle;
        const renamed = { ...item, title: savedTitle };
        itemsById.set(id, renamed);
        items = items.map((other) => (other.id === id ? renamed : other));
        if (card?.isConnected) putInPlaceOf(card, createCard(renamed, tagsOf(renamed)));
        clearStatus(toast);
      }
      if (tagsPending) {
        tagsPending = false;
        showChangedTags();
      }
      // Drawn again now (a photo has no change event of its own; the stores' changes waited for the end).
      if (committed && (kind === 'thumb' || kind === 'folderThumb')) applied();
      if (thumbnailsPending.size > 0) {
        refreshThumbnails(thumbnailsPending);
        thumbnailsPending.clear();
      }
      keep();
      focusGoing = undefined;
      if (reloadPending || error !== undefined) {
        reloadPending = false;
        scheduleReload();
      }
      if (dockBack !== undefined && (document.activeElement === document.body || document.activeElement === null)) {
        const shown = dock.chosenTile();
        const shownWindow = dock.chosenWindow();
        const shownId = shown ? (shown.dataset.id ?? shown.dataset.folderId) : shownWindow ? windows.of(shownWindow)?.folderId : undefined;
        if (shownId === id) dock.actionButton(dockBack)?.focus();
      }
      // Focus dropped with the editor (a saved name redraws the tile): back to the tile (046).
      // Gone from the list (태그 없음 once tagged): the tile now in its place, else the one before.
      // An editor apart from the tile (063) left by a press elsewhere (the page's background, which lets
      // the tile go) leaves focus where that press put it; given back to a button that cannot take
      // it (the tile's, hidden beside the dock), the tile; gone with the dock (the window made
      // narrow), the tile too.
      const dropped = !editingApartHere || focusBack || (dockHost !== null && !dock.shown());
      const nowhere = () => {
        const active = document.activeElement;
        // On nothing, or on its folder window itself (a press on the window's empty part, 080).
        return active === null || active === document.body || active === list?.closest('.folder-window');
      };
      const toTile = () => {
        if (dropped && nowhere()) toEdited(seen);
      };
      // An editor on the tile left for something else (080: the search field pressed, Tab) lets the focus on its
      // way there arrive: taken back meanwhile, the press was lost. Drawn anew by now, what it was going to again;
      // gone, the tile after all.
      if (goOn) {
        setTimeout(() => {
          if (nowhere()) goOn();
          toTile();
        });
      } else toTile();
      resolve();
    };

    /** What the editor of a thumbnail and of a folder's look tell of. */
    const told: PictureEditorEvents = {
      returnFocusTo: back,
      saving: () => {
        // It has no way back (080), nor then has what was done before it.
        const keepAfterAll = undo.forget();
        return (error) => {
          if (error !== undefined) keepAfterAll();
          // The editor closed meanwhile, and ended without a change.
          if (!ended) return;
          if (error === undefined) applied();
          else sayNotSaved(error);
        };
      },
      end,
    };

    if (kind === 'folder' && card) {
      startInlineEdit(card, {
        value: folder!.title,
        label: t('edit.folderName'),
        className: 'card-rename',
        returnFocusTo: opener,
        commit: async (title) => {
          const renamed = await chrome.bookmarks.update(id, { title });
          savedTitle = title;
          if (named) keepNameBack(named, renamed);
        },
        end,
      });
    } else if (kind === 'rename' && item && card) {
      startInlineEdit(card, {
        value: item.title,
        label: t('edit.bookmarkName'),
        className: 'card-rename',
        returnFocusTo: opener,
        commit: async (title) => {
          const renamed = await chrome.bookmarks.update(item.id, { title });
          savedTitle = title;
          if (named) keepNameBack(named, renamed);
        },
        end,
      });
    } else if (kind === 'folderThumb' && folder) {
      const editor = startFolderEditor(folder, card, dockHost, told);
      thumbEditor = editor;
      stopApart = editor.stop;
    } else if (kind === 'thumb' && item && card) {
      const key = keysByUrl.get(item.url)!;
      const floating = dockHost ? undefined : floatingPanel(card);
      const editor = startThumbnailEditor(dockHost ?? floating!.panel, card, {
        currentUrl: thumbnailStore.get(key),
        currentLook: thumbnailStore.getLook(key),
        hasPhoto: photos.get(key) !== undefined,
        previewsOn,
        // As the toolbar's button (061), what they do told first (080); it is offered only while they are off.
        turnOnPreviews: () => {
          if (!previewsOn) togglePreviews();
        },
        setUrl: async (url) => {
          await thumbnailStore.set(key, url);
          // This PC's photo would hide the address just chosen.
          await photos.delete(key);
        },
        setPhoto: async (file) => photos.put(key, await preparePhoto(file)),
        // In the address's place, and this PC's photo removed as for an address (063).
        setLook: async (look) => {
          await thumbnailStore.setLook(key, look);
          await photos.delete(key);
        },
        reset: async () => {
          await photos.delete(key);
          await thumbnailStore.set(key, undefined);
        },
        picture: () => card.querySelector('.card-thumb')!.cloneNode(true) as HTMLElement,
        drawLook: (picture, look) => previewLook(picture, item, look),
        ...(dockHost && { showPreview: (draw: ((picture: HTMLElement) => void) | undefined) => dock.setPreview(draw) }),
        closed: () => {
          thumbEditor = undefined;
          if (dockHost) dock.endEdit();
          floating?.remove();
        },
        ...told,
      });
      thumbEditor = editor;
      stopApart = editor.stop;
    } else if (item && card) {
      const key = keysByUrl.get(item.url)!;
      const field = startTagEdit(dockHost ?? card, card, {
        tags: store.getTags(key),
        suggestions: suggestedTags(),
        returnFocusTo: back,
        save: (tags) => {
          tagsChanged.saving(store.getTags(key));
          store.setTags(key, tags);
          tagsChanged.saved(store.getTags(key));
          // In the dock the tile's text shows: its tags and the dock's change at once (063).
          if (dockHost) showTagsNow(key);
        },
        ...(dockHost && { closed: () => dock.endEdit() }),
        end,
      });
      tagEditor = { field, key };
      if (dockHost) stopApart = field.stop;
    }
  });
}

/** Keeps the way back from an edit of `item`'s tags (080), unless they are as they were. */
function keepTagsBack(item: BookmarkItem, changed: TagsChanged): void {
  const key = keysByUrl.get(item.url)!;
  const edit = changed.edit(store.getTags(key));
  if (edit) undo.keep(t('undo.tags', { name: displayTitle(item) }), (said) => void undoTagEdit([{ key, ...edit }], said));
}

/** What openEditor gives the thumbnail editor for a bookmark's thumbnail and a folder's look alike. */
type PictureEditorEvents = Pick<ThumbnailEditorOptions, 'returnFocusTo' | 'saving' | 'end'>;

/**
 * Edits the look of folder `node` (064) with the thumbnail editor's folder mode: in the dock
 * (`dockHost`), else in a panel floating by its tile `card`. Its text and image address are synced
 * (folder-look-store.ts) and so is its color ("fc", 057); its photo stays on this PC, under its id.
 * Applying 글자·색 sets the color, and with text the text in place of the address and the photo
 * (without text, only the text goes); an image address takes the place of the text and the photo; a
 * photo removes nothing (it shows over the rest); 자동으로 removes them all.
 */
function startFolderEditor(
  node: BookmarkNode,
  card: HTMLElement | null,
  dockHost: HTMLElement | null,
  told: PictureEditorEvents,
): ThumbnailEditor {
  const key = folderKeys.get(node.id)!;
  const photoKey = folderPhotoKey(node.id);
  const look = folderLooks.get(key);
  const color = folderColors.get(key);
  const shape = folderShapes.get(key);
  const floating = dockHost ? undefined : floatingPanel(card!);
  /** The folder's picture as it is: its tile's, else (a window's folder, 060) drawn as its tile is. */
  const picture = (): HTMLElement => {
    const shown = card?.querySelector<HTMLElement>('.folder-thumb');
    if (shown) return shown.cloneNode(true) as HTMLElement;
    const [tile] = tilesOf([node]);
    return tile?.kind === 'folder' ? createFolderPicture(tile.folder) : document.createElement('div');
  };
  return startThumbnailEditor(dockHost ?? floating!.panel, card, {
    folder: true,
    currentUrl: look?.url,
    currentLook: look?.text !== undefined || color !== undefined ? { ...(look?.text !== undefined && { text: look.text }), ...(color !== undefined && { color }) } : undefined,
    hasPhoto: photos.get(photoKey) !== undefined,
    currentShape: shape,
    // Its own shape (067), or none (기본): apart from its picture, which stays as it is.
    setShape: async (chosen) => {
      await folderShapes.set(key, chosen);
      shapeCarrier.settle(node.id);
    },
    // Drawn again in the shape being chosen (069: the shapes show different numbers of its items).
    drawShape: (copy, chosen) => {
      const [tile] = tilesOf([node]);
      if (tile?.kind !== 'folder') return;
      drawFolderPicture(copy, { ...tile.folder, shape: chosen });
    },
    setUrl: async (url) => {
      await folderLooks.set(key, { url });
      lookCarrier.settle(node.id);
      // This PC's photo would hide the address just chosen (as for a bookmark, 020).
      await photos.delete(photoKey);
    },
    setPhoto: async (file) => photos.put(photoKey, await preparePhoto(file)),
    // The text first: its item may not fit (a new one counts against the sync quota), and then nothing
    // has changed, as the status line says. When the color cannot be written after it, the text goes
    // back as it was stored then (setText, in the looks' turn: after a move being written, as it ended),
    // so the folder never shows half of what was applied.
    setLook: async ({ text, color: chosen }) => {
      const textChanged = await folderLooks.setText(key, text, () => folderColors.set(key, chosen));
      if (textChanged) lookCarrier.settle(node.id);
      colorCarrier.settle(node.id);
      if (text !== undefined) await photos.delete(photoKey);
    },
    reset: async () => {
      await photos.delete(photoKey);
      await folderLooks.set(key, undefined);
      await folderColors.set(key, undefined);
      lookCarrier.settle(node.id);
      colorCarrier.settle(node.id);
    },
    picture,
    drawLook: (copy, chosen) => previewFolderLook(copy, node.title, chosen),
    ...(dockHost && { showPreview: (draw: ((picture: HTMLElement) => void) | undefined) => dock.setPreview(draw) }),
    closed: () => {
      thumbEditor = undefined;
      if (dockHost) dock.endEdit();
      floating?.remove();
    },
    ...told,
  });
}

/**
 * Folder tiles and windows drawn again with the colors (057) and looks (064) as they are now (or wait
 * for an edit or a drag to end): the tiles, the papers of folders inside others, the windows' icons
 * and the dock.
 */
function showColors(): void {
  if (editing || dragging) {
    reloadPending = true;
    return;
  }
  buildOuterTiles();
  render(true);
}

/**
 * Shows the tags of URL key `key` as they are now on every card of it and in the dock (063: tags
 * edited in the dock, the tag bar and the search following once the edit ends).
 */
function showTagsNow(key: string): void {
  const keep = keepPlaces();
  for (const card of document.querySelectorAll<HTMLElement>('.card')) {
    const item = itemsById.get(card.dataset.id ?? '');
    if (item && keysByUrl.get(item.url) === key) setCardTags(card, tagsOf(item));
  }
  dock.refresh();
  keep();
}

function filterByChip(event: MouseEvent): void {
  const target = event.target as Element | null;
  const turn = target?.closest<HTMLElement>('.tag-wheel-turn')?.dataset.turn;
  if (turn !== undefined) {
    turnTagWheel(Number(turn));
    return;
  }
  const chip = (event.target as Element | null)?.closest<HTMLElement>('.tag-chip');
  const tag = chip?.dataset.tag;
  if (tag === undefined) return;
  // A chip looks in tags (045): its words go in with "#" (tags only).
  const pressed = chip?.getAttribute('aria-pressed') === 'true';
  const words = tag.split(TERM_SEPARATORS).filter((word) => word !== '');
  search.value = pressed ? '' : words.map((word) => `#${word}`).join(' ');
  // A tag's bookmarks are found among every bookmark (059), as 전체 and 북마크 (078) search: there the
  // chip narrows the view shown; from the other views (폴더 and 태그 없음 have none with tags) it goes
  // to 전체.
  if (!pressed && scope !== 'all' && scope !== 'bookmarks') setScope('all');
  else applyFilter();
}

/** The reset window (066): what to put back, chosen by its boxes. */
const resetDialog = document.getElementById('reset-dialog') as HTMLDialogElement;
const resetBoxes = [...resetDialog.querySelectorAll<HTMLInputElement>('input[name="part"]')];
const resetChosen = resetDialog.querySelector<HTMLButtonElement>('.reset-chosen')!;

/** Opens the reset window from the settings (066), nothing chosen. */
function openReset(): void {
  for (const box of resetBoxes) box.checked = false;
  resetChosen.disabled = true;
  resetDialog.returnValue = '';
  resetDialog.showModal();
}

/**
 * Puts back what was chosen (066), or with `everything` all this extension keeps (asked once more
 * first), then opens the page again. The tags and thumbnails go through their stores, so nothing
 * waiting to be saved writes them back; when one fails, the page stays and says so.
 */
async function reset(parts: ReadonlySet<ResetPart>, everything: boolean): Promise<void> {
  try {
    if (everything || parts.has('tags')) {
      await store.clear();
      // 모두 goes on: storage.sync is emptied next, and a later save of these edits writes no tag.
      if (!store.isSaved() && !everything) throw new Error(t('reset.tagsFailed'));
    }
    if (everything || parts.has('thumbnails')) {
      await thumbnailStore.clear();
      await folderLooks.clear();
      await folderColors.clear();
      await folderShapes.clear();
      await photos.clear();
    }
    if (everything) {
      // What is left: the caches, the folders' records, the previews' permission, the language.
      await chrome.storage.sync.clear();
      // The previews come in and not written yet would be written after the clearing (076): dropped,
      // and none is asked for or written from now (the page opens again).
      webPreviews.close();
      playlistThumbnails.close();
      await chrome.storage.local.clear();
      await chrome.permissions.remove({ origins: PREVIEW_ORIGINS }).catch(() => false);
      localStorage.clear();
    } else if (parts.has('settings')) {
      resetSettings();
    }
  } catch (error) {
    showStatus(t('reset.failed', { message: (error as Error).message }), 'error');
    return;
  }
  try {
    sessionStorage.setItem(RESET_DONE_KEY, '1');
  } catch {
    // Without storage, the page opens again without saying so.
  }
  location.reload();
}

/** Says a reset was done, once, when the page opened again after it (066); whether it did. */
function sayResetDone(): boolean {
  try {
    if (sessionStorage.getItem(RESET_DONE_KEY) === null) return false;
    sessionStorage.removeItem(RESET_DONE_KEY);
  } catch {
    return false;
  }
  showStatus(t('reset.done'));
  return true;
}

resetDialog.addEventListener('change', () => (resetChosen.disabled = !resetBoxes.some((box) => box.checked)));
// Enter on a box ticks it, as Space does, instead of sending the form (its first button is 모두 초기화).
resetDialog.addEventListener('keydown', (event) => {
  const box = event.target;
  if (event.key !== 'Enter' || !(box instanceof HTMLInputElement) || box.type !== 'checkbox') return;
  event.preventDefault();
  box.click();
});
resetDialog.addEventListener('close', () => {
  const parts = new Set(resetBoxes.filter((box) => box.checked).map((box) => box.value).filter(isResetPart));
  if (resetDialog.returnValue === 'chosen' && parts.size > 0) void reset(parts, false);
  else if (resetDialog.returnValue === 'all') {
    void confirmDelete(t('reset.allConfirm')).then((yes) => {
      if (yes) return reset(parts, true);
    });
  }
});
document.getElementById('reset-button')!.addEventListener('click', openReset);

/**
 * The photos a backup has (073), by their keys on this PC: the bookmarks' (by URL key), and the folders'
 * by folder key, the first folder with the key (as their colors); a photo of a folder without one is left out.
 */
function photoGroups(keys: Iterable<string>): { bookmarks: string[]; folders: Map<string, string> } {
  const bookmarks: string[] = [];
  const folders = new Map<string, string>();
  for (const key of keys) {
    if (!key.startsWith(FOLDER_PHOTO_PREFIX)) {
      bookmarks.push(key);
      continue;
    }
    const folder = folderKeys.get(key.slice(FOLDER_PHOTO_PREFIX.length));
    if (folder !== undefined && !folders.has(folder)) folders.set(folder, key);
  }
  return { bookmarks, folders };
}

/** This PC's folders with each folder key, by id (073: a backup's folder photos and views go to all of them). */
function folderIdsByKey(): Map<string, string[]> {
  const ids = new Map<string, string[]>();
  for (const [id, key] of folderKeys) ids.set(key, [...(ids.get(key) ?? []), id]);
  return ids;
}

/** This PC's display settings as a backup has them (073): those saved, folders' views by folder key. */
function savedSettings() {
  return readSettings((item) => localStorage.getItem(item), (id) => folderKeys.get(id));
}

/** How much of each part this extension keeps now (073: the backup window); tags that cannot be read now, none. */
async function backupCounts(): Promise<Record<BackupPart, number>> {
  await store.flush();
  const items = await chrome.storage.sync.get(null);
  const tags = readTags(items);
  const photoKeys = photoGroups(photos.keys());
  return {
    ...partCounts({ thumbnails: readThumbnails(items), folders: readFolders(items), settings: savedSettings() }),
    tags: typeof tags === 'string' ? 0 : tags.size,
    photos: photoKeys.bookmarks.length + photoKeys.folders.size,
  };
}

/**
 * What this extension keeps of `parts` now, for a backup (073). Tag edits waiting to be saved are saved
 * first; tags that cannot be read now (a newer format, damaged, another PC's save arriving), and edits
 * storage.sync refused (080), stop it.
 */
async function backupData(parts: ReadonlySet<BackupPart>): Promise<BackupData> {
  const data: BackupData = {};
  if (parts.has('tags')) await store.flush();
  const items = await chrome.storage.sync.get(null);
  if (parts.has('tags')) {
    const tags = readTags(items);
    if (typeof tags === 'string') throw new Error(t('backup.tagsUnreadable'));
    // Refused (no room, too many writes): the file would be without them, and say nothing of it (080).
    if (!store.isSaved()) throw new Error(t('backup.tagsUnsaved'));
    data.tags = tags;
  }
  if (parts.has('thumbnails')) data.thumbnails = readThumbnails(items);
  if (parts.has('folders')) data.folders = readFolders(items);
  if (parts.has('photos')) {
    const blobs = await photos.entries();
    const groups = photoGroups(blobs.keys());
    const bookmarks = new Map<string, string>();
    for (const key of groups.bookmarks) bookmarks.set(key, await blobToDataUrl(blobs.get(key)!));
    const folders = new Map<string, string>();
    for (const [folder, key] of groups.folders) folders.set(folder, await blobToDataUrl(blobs.get(key)!));
    data.photos = { bookmarks, folders };
  }
  if (parts.has('settings')) data.settings = savedSettings();
  return data;
}

/** Saves `parts` of what this extension keeps to a backup file (073), downloaded as a link's file is. */
async function exportBackup(parts: ReadonlySet<BackupPart>): Promise<void> {
  try {
    const data = await backupData(parts);
    const now = new Date();
    const text = backupText(data, parts, { exportedAt: now.toISOString(), extensionVersion: chrome.runtime.getManifest().version });
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = backupFileName(now);
    link.click();
    // The download has read it long before.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    showStatus(t('backup.exportFailed', { message: (error as Error).message }), 'error');
    return;
  }
  showStatus(t('backup.exported'));
}

/** A backup's photo as it is stored (importedPhoto), or undefined when it is not a picture that can be. */
async function photoFrom(url: string): Promise<Blob | undefined> {
  const image = dataUrlToBlob(url);
  if (image === undefined) return undefined;
  try {
    return await importedPhoto(image);
  } catch {
    return undefined;
  }
}

/**
 * Imports `parts` of `backup` (073), then opens the page again, saying it was done and how many were
 * skipped (a key or value the file breaks the rules with, a photo that is no picture, a folder's photo
 * or view no folder here has the key of). Everything is read and checked first; the parts kept in
 * storage.sync are written in one set, which storage.sync takes whole or not at all (writeSyncPlan), and
 * when they would not fit (bytes as Chrome counts them) or the tags cannot be read now, nothing is
 * changed. Then the photos and the settings.
 */
async function importBackup(backup: ParsedBackup, parts: ReadonlySet<BackupPart>): Promise<void> {
  const { data } = backup;
  let skipped = [...parts].reduce((sum, part) => sum + backup.skipped[part], 0);
  try {
    // Tag edits waiting to be saved go first, so that they do not come after and write over the file's. Refused,
    // they would be gone with the page, which opens again whatever is imported (080).
    await store.flush();
    if (!store.isSaved()) throw new Error(t('backup.tagsUnsaved'));
    const idsByKey = folderIdsByKey();
    const photosToPut: [string, Blob][] = [];
    if (parts.has('photos') && data.photos) {
      for (const [key, url] of data.photos.bookmarks) {
        const photo = await photoFrom(url);
        if (photo === undefined) skipped += 1;
        else photosToPut.push([key, photo]);
      }
      for (const [folder, url] of data.photos.folders) {
        const ids = idsByKey.get(folder) ?? [];
        const photo = ids.length === 0 ? undefined : await photoFrom(url);
        if (photo === undefined) skipped += 1;
        else for (const id of ids) photosToPut.push([FOLDER_PHOTO_PREFIX + id, photo]);
      }
    }
    let settings: Record<string, string> = {};
    if (parts.has('settings') && data.settings) {
      const result = settingsItems(data.settings, idsByKey, readFolderViews());
      settings = result.items;
      skipped += result.skipped;
    }
    if (parts.has('tags') || parts.has('thumbnails') || parts.has('folders')) {
      const plan = planSyncImport(await chrome.storage.sync.get(null), data, parts, newRevision());
      if (!plan.ok) throw new Error(t(plan.reason === 'quota' ? 'backup.quota' : 'backup.tagsUnreadable'));
      await writeSyncPlan(chrome.storage.sync, plan);
    }
    for (const [key, photo] of photosToPut) await photos.put(key, photo);
    for (const [item, value] of Object.entries(settings)) localStorage.setItem(item, value);
  } catch (error) {
    showStatus(t('import.failed', { message: (error as Error).message }), 'error');
    return;
  }
  try {
    sessionStorage.setItem(IMPORT_DONE_KEY, String(skipped));
  } catch {
    // Without storage, the page opens again without saying so.
  }
  location.reload();
}

/** Says an import was done, and how many were skipped, once, when the page opened again after it (073); whether it did. */
function sayImportDone(): boolean {
  let skipped: number;
  try {
    const saved = sessionStorage.getItem(IMPORT_DONE_KEY);
    if (saved === null) return false;
    sessionStorage.removeItem(IMPORT_DONE_KEY);
    skipped = Number(saved);
  } catch {
    return false;
  }
  showStatus(skipped > 0 ? t('import.doneSkipped', { n: num(skipped) }) : t('import.done'));
  return true;
}

// 백업 (073): its window and 가져오기's (backup-window.ts).
startBackupWindow({
  counts: backupCounts,
  exportParts: exportBackup,
  importParts: importBackup,
  say: showStatus,
});

/** What this extension keeps for bookmarks and folders, by their keys (080); photos of folders gone go by themselves (forgetFolderPhotos). */
function keptKeys(): Keys {
  return {
    tags: store.keys(),
    thumbnails: thumbnailStore.keys(),
    photos: photos.keys().filter((key) => !key.startsWith(FOLDER_PHOTO_PREFIX)),
    folders: [...folderColors.keys(), ...folderShapes.keys(), ...folderLooks.keys()],
  };
}

/**
 * What of `kept` no bookmark or folder of this Chrome has (080: 저장 공간): bookmarks as Chrome has them now
 * (one just added has its tags), folders as last drawn, once the looks of those renamed are carried over
 * (a folder renamed since is known by its old place still, and so are its looks). Looks that could not be
 * carried yet are of folders here too.
 */
async function leftOf(kept: Keys): Promise<Keys> {
  const now = flattenBookmarks(await chrome.bookmarks.getTree());
  await keyUrls(now);
  let carried: Promise<unknown>;
  // Again when the bookmarks were read once more meanwhile: with new places, whose looks are on their way.
  do await (carried = carrying);
  while (carried !== carrying);
  const folders = new Set(folderKeys.values());
  for (const carrier of [colorCarrier, lookCarrier, shapeCarrier]) for (const key of carrier.waiting()) folders.add(key);
  return leftOver(kept, new Set(now.map((item) => keysByUrl.get(item.url)!)), folders);
}

/** 정리 (080): asks, then takes away what is left of bookmarks and folders gone, those asked about that are gone still. */
async function cleanStorage(): Promise<void> {
  let cleaned: Keys;
  try {
    const asked = await leftOf(keptKeys());
    if (countKeys(asked) === 0) {
      showStatus(t('space.leftNone'));
      return;
    }
    if (!(await confirmDelete(t('space.confirm', { what: keysInWords(asked) }), t('space.clean')))) return;
    cleaned = await leftOf(asked);
    // All of them came back while it was asked (another PC's sync): nothing goes, and what was done before can still be undone.
    if (countKeys(cleaned) === 0) {
      showStatus(t('space.leftNone'));
      return;
    }
    if (!store.isReady()) throw new Error(t('backup.tagsUnreadable'));
    // Not to be undone, and a deletion before it no longer comes back whole.
    undo.forget();
    store.forget(cleaned.tags);
    await thumbnailStore.forget(cleaned.thumbnails);
    await folderColors.forget(cleaned.folders);
    await folderShapes.forget(cleaned.folders);
    await folderLooks.forget(cleaned.folders);
    for (const key of cleaned.photos) await photos.delete(key);
    await store.flush();
    if (!store.isSaved()) throw new Error(t('reset.tagsFailed'));
  } catch (error) {
    showStatus(t('space.cleanFailed', { message: (error as Error).message }), 'error');
    return;
  } finally {
    void checkUsage();
  }
  showStatus(t('space.cleaned', { what: keysInWords(cleaned) }));
}

// 저장 공간 (080): how full the sync storage is, and 정리.
startStorageWindow({
  measure: async () => ({
    use: syncUse(await chrome.storage.sync.get(null)),
    photos: photos.keys().length,
    left: store.isReady() ? await leftOf(keptKeys()) : undefined,
  }),
  clean: () => void cleanStorage(),
});

/** The windows asking something (onceClosed), each with what tells who asked that it closed. */
const asking = new Map<HTMLDialogElement, () => void>();

/**
 * Resolves what `answer` says once `dialog`, about to be opened, closes again. Chrome tells of a closing a
 * frame late (080): opened again before that, as by keys pressed while the page was busy, the window tells
 * who asked last first, and does not take that closing for its own.
 */
function onceClosed<T>(dialog: HTMLDialogElement, answer: () => T): Promise<T> {
  asking.get(dialog)?.();
  return new Promise((resolve) => {
    const tell = () => {
      dialog.removeEventListener('close', onClose);
      asking.delete(dialog);
      resolve(answer());
    };
    const onClose = () => {
      if (!dialog.open) tell();
    };
    asking.set(dialog, tell);
    dialog.addEventListener('close', onClose);
  });
}

/**
 * Asks before deleting: resolves true only when the delete button is pressed. Focus starts on
 * cancel, and Escape cancels. `button` names the delete button for this question (078: 합치기, 태그
 * 떼기) and `look` its color (080); it is 지우기, in the warning color, again after.
 */
function confirmDelete(message: string, button = t('common.delete'), look: 'confirm-delete' | 'confirm-create' = 'confirm-delete'): Promise<boolean> {
  const yes = onceClosed(confirmDialog, () => {
    confirmYes.textContent = t('common.delete');
    confirmYes.className = 'confirm-delete';
    return confirmDialog.returnValue === 'delete';
  });
  confirmYes.textContent = button;
  confirmYes.className = look;
  confirmMessage.textContent = message;
  confirmDialog.returnValue = '';
  confirmDialog.showModal();
  return yes;
}

/** Asks as confirmDelete does about something that deletes nothing (080): its `button` in the accent, not the warning color. */
function askFirst(message: string, button: string): Promise<boolean> {
  return confirmDelete(message, button, 'confirm-create');
}

/**
 * Puts back a bookmark or folder deleted here (046): made again where it was (its folder, else the
 * bookmark bar), with everything that was inside, in order, then says `said`. Tags and thumbnails are
 * kept by address, so they come back with the bookmarks.
 */
async function restoreDeleted(node: BookmarkNode, said: string): Promise<void> {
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
    if (parentId === undefined) throw new Error(t('restore.nowhere'));
    await make(node, parentId, parentId === node.parentId ? node.index : undefined);
    showStatus(said);
  } catch (error) {
    sayNotRestored(error);
  }
  focusBeforeToast();
}

/** Keeps the way back from deleting `node` (as Chrome had it just before), and returns the toast's 되돌리기. */
function keepRestore(node: BookmarkNode): ReturnType<UndoKeeper['keep']> {
  return undo.keep(t('undo.delete', { name: nameOf(node) }), (said) => void restoreDeleted(node, said));
}

/** Says why a change could not be put back. */
function sayNotRestored(error: unknown): void {
  showStatus(t('restore.failed', { error: error instanceof Error ? error.message : String(error) }), 'error');
}

/** The name a bookmark or folder shows under. */
function nameOf(node: BookmarkNode): string {
  return node.url !== undefined ? displayTitle({ url: node.url, title: node.title }) : folderName(node.title);
}

/**
 * Keeps the way back from a move just made (080: a drop's or the move dialog's), unless it left `from` where
 * it was: `moved` is the same bookmark or folder as Chrome gave it after. Returns the toast's 되돌리기.
 */
function keepMoveBack(from: BookmarkNode, moved: BookmarkNode): ReturnType<UndoKeeper['keep']> | undefined {
  if (moved.parentId === from.parentId && moved.index === from.index) return undefined;
  return undo.keep(t('undo.move', { name: nameOf(from) }), (said) => void moveBack(from, moved, said));
}

/**
 * Where each bookmark or folder moved while the page is open went last, whoever moved it (080): Chrome tells
 * of moves and of a folder put in order, not of places that shift as others come and go.
 */
const lastMoves = new Map<string, { parentId: string; index: number }>();

/**
 * Puts a bookmark or folder moved here back where it was (`from`), or at the end of that folder when it
 * holds fewer by now, and says `said`; moved again since, in that folder or to another, it stays there.
 */
async function moveBack(from: BookmarkNode, moved: BookmarkNode, said: string): Promise<void> {
  const { parentId, index = 0 } = from;
  try {
    const [now] = await chrome.bookmarks.get(from.id);
    const last = lastMoves.get(from.id) ?? moved;
    if (!now || now.parentId !== moved.parentId || last.parentId !== moved.parentId || last.index !== moved.index) {
      showStatus(t('restore.changedSince'));
    } else {
      // Within one folder Chrome counts the place with the bookmark still in its old one.
      const place = now.parentId === parentId && (now.index ?? 0) < index ? index + 1 : index;
      await chrome.bookmarks.move(from.id, { parentId, index: place }).catch(() => chrome.bookmarks.move(from.id, { parentId }));
      showStatus(said);
    }
  } catch (error) {
    sayNotRestored(error);
  }
  focusBeforeToast();
}

/**
 * Keeps the way back from a new name (080), from a tile's field or the name dialog: `before` has the name it
 * had, `renamed` the one Chrome kept.
 */
function keepNameBack(before: BookmarkNode, renamed: BookmarkNode): void {
  if (renamed.title === before.title) return;
  undo.keep(t('undo.rename', { name: nameOf(before) }), (said) => void nameBack(before, renamed.title, said));
}

/** Gives a bookmark or folder the name it had again and says `said`, unless it is not `given` any more. */
async function nameBack(before: BookmarkNode, given: string, said: string): Promise<void> {
  try {
    const [now] = await chrome.bookmarks.get(before.id);
    if (now?.title !== given) {
      showStatus(t('restore.changedSince'));
    } else {
      await chrome.bookmarks.update(before.id, { title: before.title });
      showStatus(said);
    }
  } catch (error) {
    sayNotRestored(error);
  }
  focusBeforeToast();
}

/** Takes a folder made here away again (080) and says `said`; one with something in it by now stays. */
async function removeNewFolder(id: string, name: string, said: string): Promise<void> {
  try {
    if ((await chrome.bookmarks.getChildren(id)).length > 0) {
      showStatus(t('restore.folderInUse', { name }));
    } else {
      await chrome.bookmarks.remove(id);
      showStatus(said);
    }
  } catch (error) {
    sayNotRestored(error);
  }
  focusBeforeToast();
}

/** Ctrl+Z or ⌘Z (080): goes back from the last change made in this tab, its toast still there or not. */
function undoLast(): void {
  // Only focus on the toast goes with it.
  if (!status.contains(document.activeElement)) backFromToast = undefined;
  dropToast();
  if (undo.run()) return;
  showStatus(t('restore.nothing'));
  focusBeforeToast();
}

/** The folders moved to last (047, 078); none without storage. */
function recentFolders(): string[] {
  try {
    return readRecent(localStorage.getItem(RECENT_FOLDERS_KEY));
  } catch {
    return [];
  }
}

/**
 * Asks which folder to move bookmark or folder `id` to (047), the ones moved to last first: a field
 * narrowing them by name or path, ↑↓ to mark one (the first at first), Enter or a press to take it
 * (move-picker.ts, as the quick add's window does, 078). The window opens at once, so that it gets what is
 * typed next, with the folders the gallery has. Right after a change those are still the ones before it
 * (scheduleReload), so Chrome's are read too, once the move before this one is made (`before`), and shown
 * as they come (086). Resolves the folder's id, or undefined on cancel or Escape.
 */
function askMoveTarget(id: string, before: Promise<void>): Promise<string | undefined> {
  const dialog = document.getElementById('move-dialog') as HTMLDialogElement;
  const filter = document.getElementById('move-filter') as HTMLInputElement;
  const list = document.getElementById('move-list')!;
  let closed = false;
  const target = onceClosed(dialog, () => {
    closed = true;
    picker.stop();
    return dialog.returnValue === 'move' ? picked : undefined;
  });
  let picked: string | undefined;
  const picker = startFolderPicker({
    filter,
    list,
    idPrefix: 'move-option',
    pick: (folderId) => {
      picked = folderId;
      dialog.close('move');
    },
  });
  const offer = (nodes: ReadonlyMap<string, BookmarkNode>, show: (choices: FolderChoice[], title: () => void) => void) => {
    const node = nodes.get(id);
    // Gone meanwhile: moving it says so.
    if (closed || !node) return;
    show(folderChoices(nodes, rootId, id, recentFolders()), () => {
      document.getElementById('move-title')!.textContent = t('move.title', { name: nameOf(node) });
    });
  };
  filter.value = '';
  offer(nodesById, (choices, title) => {
    title();
    picker.show(choices);
  });
  dialog.returnValue = '';
  dialog.showModal();
  filter.focus();
  // Not read: the gallery's stay.
  void before.then(readBookmarkTree).then((tree) => offer(nodesOf(tree), picker.update), () => undefined);
  return target;
}

/** Done once every press of 폴더로 옮기기 so far has moved its bookmark or folder, or not (086). */
let lastMoveDone: Promise<void> = Promise.resolve();

/**
 * Moves bookmark or folder `id` to a folder chosen in the move dialog (047), to its end; the toast
 * can put it back where it was. An edit in progress ends (and is saved) first.
 */
function moveToFolder(id: string | undefined): Promise<void> {
  return (lastMoveDone = moveToChosen(id, lastMoveDone));
}

async function moveToChosen(id: string | undefined, before: Promise<void>): Promise<void> {
  await editDone;
  const node = id === undefined ? undefined : nodesById.get(id);
  if (!node || node.parentId === undefined || node.parentId === rootId || editing) return before;
  const target = await askMoveTarget(node.id, before);
  if (target === undefined) return before;
  try {
    // Its place and both names as they are now: something may have changed while the dialog was open.
    const [from = node, folder] = await chrome.bookmarks.get([node.id, target]);
    const moved = await chrome.bookmarks.move(node.id, { parentId: target });
    try {
      localStorage.setItem(RECENT_FOLDERS_KEY, JSON.stringify(withRecent(recentFolders(), target)));
    } catch {
      // Not kept: it is offered in its place next time.
    }
    const name = nameOf(from);
    // A top-level folder's name is the gallery's, which tells this device's from the account's (080).
    const own = nodesById.get(target);
    const title = (own && own.parentId === rootId ? own : folder)?.title ?? '';
    showStatus(target === barId ? t('move.doneTop', { name }) : t('move.done', { name, folder: folderName(title) }), 'info', keepMoveBack(from, moved));
  } catch (error) {
    showStatus(t('move.failed', { error: error instanceof Error ? error.message : String(error) }), 'error');
  }
}

/** Moves the bookmark or folder whose 폴더로 옮기기 was pressed (080: on its tile, where there is no dock). */
function moveFromButton(event: MouseEvent): void {
  const tile = (event.target as Element | null)?.closest('.card-move')?.closest<HTMLElement>('.card, .folder-card');
  if (tile) void moveToFolder(tile.dataset.folderId ?? tile.dataset.id);
}

/** Deletes the bookmark or folder whose 🗑 was pressed, after asking. */
async function deleteFromButton(event: MouseEvent): Promise<void> {
  const button = (event.target as Element | null)?.closest('.card-delete');
  if (!button) return;
  const folderId = button.closest<HTMLElement>('.folder-card')?.dataset.folderId;
  const id = folderId ?? button.closest<HTMLElement>('.card')?.dataset.id;
  if (id === undefined) return;
  await deleteNode(id, folderId !== undefined);
}

/** Deletes bookmark or folder `id` after asking (from its 🗑, or the dock for a window's folder, 060). */
async function deleteNode(id: string, isFolder: boolean): Promise<void> {
  if (id === editingId) return;
  const folderId = isFolder ? id : undefined;
  try {
    if (folderId !== undefined) {
      const folder = nodesById.get(folderId);
      if (!folder) return;
      const name = folderName(folder.title);
      const inside = countContents(folder, true);
      const parts = [
        inside.bookmarks > 0 ? t('delete.partBookmarks', { n: num(inside.bookmarks) }) : '',
        inside.folders > 0 ? t('delete.partFolders', { n: num(inside.folders) }) : '',
      ].filter(Boolean);
      const message = parts.length > 0 ? t('delete.folderWith', { name, parts: parts.join(t('delete.partsJoin')) }) : t('delete.folder', { name });
      if (!(await confirmDelete(message))) return;
      const [kept] = await chrome.bookmarks.getSubTree(folderId);
      await chrome.bookmarks.removeTree(folderId);
      if (kept) showStatus(t('delete.folderDone', { name }), 'info', keepRestore(kept));
    } else {
      const item = itemsById.get(id);
      if (!item) return;
      if (!(await confirmDelete(t('delete.bookmark', { name: displayTitle(item) })))) return;
      const [kept] = await chrome.bookmarks.getSubTree(id);
      await chrome.bookmarks.remove(id);
      if (kept) showStatus(t('delete.bookmarkDone', { name: displayTitle(item) }), 'info', keepRestore(kept));
    }
  } catch (error) {
    showStatus(t('delete.failed', { error: error instanceof Error ? error.message : String(error) }), 'error');
    scheduleReload();
  }
}

/**
 * Runs `tidy` (a tidy-up of 중복, 062) unless one is under way: then a press of 하나만 남기기 or 모두
 * 정리 does nothing, so no second question is asked on what the first is changing, and the first
 * one's message (with its 되돌리기) is not replaced while it runs.
 */
async function tidyOnce(tidy: () => Promise<void>): Promise<void> {
  if (tidying) return;
  let settle = () => {};
  tidying = new Promise((resolve) => (settle = resolve));
  try {
    await tidy();
  } finally {
    tidying = undefined;
    settle();
  }
}

/** The question 하나만 남기기 asks on `page` (and 모두 정리 when only that page has copies to delete). */
function keepOneQuestion(page: DuplicatePage): string {
  return t('dup.keepOneConfirm', { name: page.label, count: num(page.entries.length), n: num(page.remove.length) });
}

/**
 * 하나만 남기기 on the header of page `key` in 중복 (062): after asking, keeps one of its bookmarks (by
 * Chrome's order, rail.ts keepOne) and deletes the others, all of the page's whatever the search
 * shows. An edit in progress ends (and is saved) first. Focus then goes on (focusAfterKeepOne).
 */
async function keepOnePage(key: string): Promise<void> {
  await tidyOnce(async () => {
    await editDone;
    const page = duplicatePages().find((entry) => entry.key === key);
    if (!page || page.remove.length === 0) return;
    if (!(await confirmDelete(keepOneQuestion(page)))) return;
    // The pages in the order shown, to go on from this one.
    const order = [...cards.querySelectorAll<HTMLElement>('.dup-group')].map((row) => row.dataset.groupKey ?? '');
    const kept = await deleteDuplicates([page]);
    // An edit begun meanwhile keeps its field (and the list waits for it to end to be drawn again).
    if (!editing) focusAfterKeepOne(key, kept, order);
  });
}

/**
 * 모두 정리 (062): 하나만 남기기 on every page of 중복 at once, after asking once, whatever the search
 * shows. Focus then goes to the search field.
 */
async function cleanAllDuplicates(): Promise<void> {
  await tidyOnce(async () => {
    await editDone;
    const pages = duplicatePages().filter((page) => page.remove.length > 0);
    const [only] = pages;
    if (!only) return;
    // A page alone is asked about by its address, as its 하나만 남기기 does.
    const count = pages.reduce((sum, page) => sum + page.remove.length, 0);
    const question = pages.length === 1 ? keepOneQuestion(only) : t('dup.cleanAllConfirm', { pages: num(pages.length), n: num(count) });
    if (!(await confirmDelete(question))) return;
    await deleteDuplicates(pages);
    if (!editing) search.focus();
  });
}

/**
 * Does 하나만 남기기 on `pages` (062), as asked: on Chrome's bookmarks as they are now, read again
 * here, since the question was asked on the last drawing and a bookmark may have been deleted, moved
 * or added elsewhere meanwhile. Each page keeps the one keepOne picks now (never deleted, so a page
 * always keeps one), and only bookmarks the question counted are deleted (one added meanwhile stays).
 * One deleted elsewhere in the meantime is passed by. The deletes are done together, with one
 * drawing and one message whose 되돌리기 puts them all back (restoreAll); where each one was is taken
 * before any is deleted, so they go back to those places. One that cannot be deleted stops the rest:
 * the message says so (with 되돌리기 for those deleted before it). Returns the ids of the bookmarks
 * the pages keep.
 */
async function deleteDuplicates(pages: readonly DuplicatePage[]): Promise<Set<string>> {
  const keys = new Set(pages.map((page) => page.key));
  const asked = new Set(pages.flatMap((page) => page.remove.map((item) => item.id)));
  const kept = new Set<string>();
  const removed: BookmarkNode[] = [];
  let failed: { error: unknown } | undefined;
  // Ctrl+Z pressed while these go does not undo the change before them.
  undo.forget();
  await changeTogether(async () => {
    try {
      const tree = await readBookmarkTree();
      const now = flattenBookmarks(tree);
      await keyUrls(now);
      const nodes = nodesOf(tree);
      const pagesNow = duplicatePages(now).filter((page) => keys.has(page.key));
      for (const page of pagesNow) if (page.keep) kept.add(page.keep.id);
      // Not the bookmark being edited, as deleteNode.
      const remove = pagesNow.flatMap((page) => page.remove).filter((item) => asked.has(item.id) && item.id !== editingId);
      for (const item of remove) {
        try {
          await chrome.bookmarks.remove(item.id);
          removed.push(nodes.get(item.id)!);
        } catch (error) {
          // Already gone (deleted elsewhere just now): nothing left to do for it.
          const gone = await chrome.bookmarks.get(item.id).then(
            () => false,
            () => true,
          );
          if (!gone) throw error;
        }
      }
    } catch (error) {
      failed = { error };
    }
  });
  const way = removed.length > 0 ? undo.keep(t('undo.duplicates'), (said) => void restoreAll(removed, said)) : undefined;
  if (failed === undefined) showStatus(t('dup.done', { n: num(removed.length) }), 'info', way);
  else showStatus(t('delete.failed', { error: failed.error instanceof Error ? failed.error.message : String(failed.error) }), 'error', way);
  return kept;
}

/**
 * Where focus goes after 하나만 남기기 on page `key` (062): to the bookmark it kept (`kept`) while 중복
 * still shows it (a managed copy is left, or a delete failed). Usually the page is gone from 중복 then,
 * having one bookmark: focus goes to the 하나만 남기기 now nearest its place, so the keyboard goes on
 * from page to page: the same page's if it still has one, else the next page's shown (`order`: the
 * pages as shown before), else the one before. Nothing left to tidy: the search field.
 */
function focusAfterKeepOne(key: string, kept: ReadonlySet<string>, order: readonly string[]): void {
  for (const id of kept) {
    const tile = cards.querySelector<HTMLElement>(`.card[data-id="${CSS.escape(id)}"]`);
    if (tile && !tile.hidden && focusTile(tile)) return;
  }
  const at = order.indexOf(key);
  const nearest = at < 0 ? [] : [key, ...order.slice(at + 1), ...order.slice(0, at).reverse()];
  for (const other of nearest) {
    const row = cards.querySelector<HTMLElement>(`.dup-group[data-group-key="${CSS.escape(other)}"]:not([hidden])`);
    const button = row?.querySelector<HTMLElement>('.dup-keep-one:not([hidden])');
    if (row && button) {
      button.focus({ preventScroll: true });
      reveal(row);
      return;
    }
  }
  search.focus();
}

/**
 * Puts back bookmarks deleted together here (062; restoreDeleted for one): each made again in its
 * folder (else the bookmark bar) at its place, the lowest places first so that each lands where it
 * was, with one drawing and one message (`said`) for all.
 */
async function restoreAll(nodes: readonly BookmarkNode[], said: string): Promise<void> {
  // Pressed while another tidy-up runs (its 되돌리기 stays until that one's message comes): after it.
  while (tidying) await tidying;
  await tidyOnce(async () => {
    let failed: { error: unknown } | undefined;
    await changeTogether(async () => {
      try {
        for (const node of [...nodes].sort((a, b) => (a.index ?? 0) - (b.index ?? 0))) {
          const parentId = node.parentId !== undefined && nodesById.has(node.parentId) ? node.parentId : barId;
          if (parentId === undefined) throw new Error(t('restore.nowhere'));
          const details = { parentId, title: node.title, url: node.url };
          try {
            await chrome.bookmarks.create(parentId === node.parentId && node.index !== undefined ? { ...details, index: node.index } : details);
          } catch {
            await chrome.bookmarks.create(details);
          }
        }
      } catch (error) {
        failed = { error };
      }
    });
    if (failed === undefined) showStatus(said);
    else sayNotRestored(failed.error);
    focusBeforeToast();
  });
}

/**
 * Opens the folder whose tile (or path step) was pressed in a folder window (056): from the gallery,
 * in a window of its own (the one showing it, else a new one); from a window, in that window, or in
 * a new one with Ctrl, Cmd or Shift held or by the middle button. Opened with the keyboard (Enter or
 * Space: a click without pointer, `detail` 0), focus goes into the window, to its first tile (or its
 * close button when it is empty).
 */
function openFromTile(event: MouseEvent): void {
  if (event.type === 'auxclick' && event.button !== 1) return;
  const target = (event.target as Element | null)?.closest<HTMLElement>('.folder-open, .folder-path-step');
  const id = target?.closest<HTMLElement>('[data-folder-id]')?.dataset.folderId;
  if (!target || id === undefined) return;
  const from = windows.of(target);
  const apart = event.type === 'auxclick' || event.ctrlKey || event.metaKey || event.shiftKey;
  const win = from && !apart ? openFolder(id, { into: from }) : openFolder(id, { fresh: from !== undefined });
  if (!from) win.openerId = id;
  if (event.detail !== 0) return;
  if (!focusTile(focusableTiles(win.cards)[0])) win.close.focus();
}

/** The tiles of `container` that are shown and can take focus (not a link that cannot open), in order. */
function focusableTiles(container: HTMLElement): HTMLElement[] {
  return [...container.children].filter(takesFocus);
}

/** Whether `child` of a tile list is a tile shown that takes focus. */
function takesFocus(child: Element): child is HTMLElement {
  return child instanceof HTMLElement && !child.hidden && child.matches('.card, .folder-card') && child.querySelector(TILE_FOCUS) !== null;
}

/**
 * The place of `tile` among the tiles of `list` that take focus: how many come before it. The tile of a bookmark
 * that cannot be opened (a bookmarklet's) takes none itself, but its buttons do (080).
 */
function placeIn(list: HTMLElement, tile: HTMLElement): number {
  const all = [...list.children];
  return all.slice(0, all.indexOf(tile)).filter(takesFocus).length;
}

/** Whether any of `tile` is in sight (080): in its folder window's list, or in the page below the header that stays on top. */
function inSight(tile: HTMLElement): boolean {
  const { top, bottom } = tile.getBoundingClientRect();
  const list = tile.closest('.folder-window-cards')?.getBoundingClientRect();
  return bottom > (list?.top ?? barBottom()) && top < (list?.bottom ?? window.innerHeight);
}

/**
 * Focuses `tile` (its link or open button) and, unless told not to, scrolls it into view: within a folder
 * window's list, or in the page below the header that stays on top. False when there is no such tile.
 */
function focusTile(tile: HTMLElement | undefined, scroll = true): boolean {
  const target = tile?.querySelector<HTMLElement>(TILE_FOCUS);
  if (!tile || !target) return false;
  target.focus({ preventScroll: true });
  if (scroll) reveal(tile);
  return true;
}

/** Scrolls `element` (a tile, a page's header in 중복, 062, or a tag's tile, 078) into view, below the header that stays on top. */
function reveal(element: HTMLElement): void {
  element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (cards.contains(element) || tagCloud.contains(element)) {
    const covered = header.getBoundingClientRect().bottom + 8 - element.getBoundingClientRect().top;
    if (covered > 0) window.scrollBy(0, -covered);
  }
}

/**
 * Focuses the pressed tag, else the first tag shown, else (no tags, 059) the search field. 태그 (078) has
 * no rail: there the open tag's tile, else the tags' Tab stop.
 */
function focusRail(): void {
  if (scope === 'tags') {
    (tagTileOf(openTagKey) ?? cloudTabStop() ?? search).focus();
    return;
  }
  const chip = tagBar.querySelector<HTMLElement>('.tag-chip[aria-pressed="true"]:not([hidden])') ?? tagBar.querySelector<HTMLElement>('.tag-chip:not([hidden])');
  (chip ?? search).focus();
}

/** True for a key press the arrow keys of the gallery leave alone (with a modifier, or while composing). */
function isPlainKey(event: KeyboardEvent): boolean {
  return !event.defaultPrevented && !event.isComposing && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

/**
 * On a focused tile, the arrow keys, Home and End move to another tile of the same list (keyboard-nav.ts).
 * ArrowUp on the first row of the outer view goes to the tags (focusRail). Enter opens the tile as a click does.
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
    if (container === cards) focusRail();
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

/** In the rail, ArrowLeft/ArrowRight, Home and End move along the tags (the wheel turns), ArrowDown goes to the first tile. */
function moveAlongRail(event: KeyboardEvent): void {
  if (!isPlainKey(event) || !MOVE_KEYS.has(event.key)) return;
  const target = event.target as HTMLElement | null;
  if (!target?.matches('.tag-chip')) return;
  // Every tag in its order (the wheel turns to show the one moved to), by key (078).
  const keys = currentTagGroups().map((group) => group.key);
  const to = categoryTarget(keys.length, keys.indexOf(target.dataset.tagKey ?? ''), event.key);
  if (to === undefined) {
    if (event.key !== 'ArrowUp') event.preventDefault();
    return;
  }
  event.preventDefault();
  if (to === 'below') {
    focusTile(focusableTiles(cards)[0]);
    return;
  }
  const key = keys[to]!;
  const next = startShowing(keys.length, wheelStart, to);
  if (next !== wheelStart) {
    wheelStart = next;
    renderTagBar();
  }
  [...tagBar.querySelectorAll<HTMLElement>('.tag-chip')].find((chip) => chip.dataset.tagKey === key)?.focus();
}

/**
 * Escape in the search field (059): clears the words, or with none (spaces alone are none) goes back to
 * 전체 too (078: whatever 보여 줄 것 shows); with neither it does nothing (a folder window does not close
 * from the field, closePanelOnEscape).
 */
function clearSearchOnEscape(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.isComposing) return;
  event.preventDefault();
  const hadWords = parseSearch(search.value).length > 0;
  search.value = '';
  if (hadWords || scope === 'all') applyFilter();
  else setScope('all');
}

/** ArrowDown in the search field goes to the first tile shown (the first result while searching). */
function searchToTiles(event: KeyboardEvent): void {
  if (!isPlainKey(event) || event.isComposing) return;
  // In 태그 (078), the first tag shown; Enter, while searching, opens it.
  if (scope === 'tags') {
    const first = shownTagTiles()[0];
    const key = first?.dataset.tagKey;
    if (!first || key === undefined) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      first.focus();
    } else if (event.key === 'Enter' && searching) {
      event.preventDefault();
      openTag(key, true);
    }
    return;
  }
  if (event.key === 'ArrowDown' && focusTile(focusableTiles(cards)[0])) event.preventDefault();
  // Enter opens the first (best) result, as Enter on it would (047): a bookmark, or (in 폴더, 059) a
  // folder, in a window.
  if (event.key === 'Enter' && searching) {
    const first = focusableTiles(cards)[0]?.querySelector<HTMLElement>(TILE_FOCUS);
    if (!first) return;
    event.preventDefault();
    first.click();
  }
}

/** How the name dialog checks the name typed while it is open (078: a tag's): why it cannot be one, or none. */
let nameCheck: ((name: string) => string | undefined) | undefined;

/**
 * Asks for a name in the name dialog, under `label`: resolves the trimmed name when `button` is pressed
 * (or Enter), or undefined on cancel or Escape. The field starts as `value`, selected, so typing
 * replaces it. The button is off while the field is empty or `check` finds a problem with the name
 * (078), which shows under the field (checkName).
 */
function askName({ label, button, value, check }: { label: string; button: string; value: string; check?: (name: string) => string | undefined }): Promise<string | undefined> {
  const name = onceClosed(nameDialog, () => {
    nameCheck = undefined;
    return nameDialog.returnValue === 'create' ? nameInput.value.trim() : undefined;
  });
  nameLabel.textContent = label;
  nameCreate.textContent = button;
  nameInput.value = value;
  nameCheck = check;
  checkName();
  nameDialog.returnValue = '';
  nameDialog.showModal();
  nameInput.select();
  return name;
}

/** The name typed now: the dialog's button is off while it is empty or (078) not one the check takes, and why shows under it. */
function checkName(): void {
  const problem = nameCheck?.(nameInput.value);
  nameError.textContent = problem ?? '';
  if (problem === undefined) nameInput.removeAttribute('aria-invalid');
  else nameInput.setAttribute('aria-invalid', 'true');
  nameCreate.disabled = nameInput.value.trim() === '' || problem !== undefined;
}

/**
 * Asks for a folder's name (askName): for a new folder the field starts as "새 폴더"; to rename one
 * (060), as its name, under its own label and button.
 */
function askFolderName(rename?: { value: string }): Promise<string | undefined> {
  return askName({
    label: t(rename ? 'name.renameLabel' : 'name.label'),
    button: t(rename ? 'name.renameButton' : 'common.create'),
    value: rename ? rename.value : t('name.default'),
  });
}

/**
 * Renames folder `id` by the name dialog (060: the dock's 이름 바꾸기 for a window's folder, which has
 * no tile of its own to edit in place). The window and the dock show the new name once it is saved.
 */
async function renameFolder(id: string): Promise<void> {
  const folder = nodesById.get(id);
  if (!folder || !isChangeable(folder, rootId) || editing) return;
  const title = await askFolderName({ value: folder.title });
  // Unchanged once trimmed, as the name typed is (and as a tile's own name field compares).
  if (title === undefined || title === folder.title.trim()) return;
  try {
    const before = { ...folder };
    keepNameBack(before, await chrome.bookmarks.update(id, { title }));
  } catch (error) {
    showStatus(t('edit.renameFailed', { error: error instanceof Error ? error.message : String(error) }), 'error');
  }
}

/** Asks for a name, then makes the folder at the end of `parentId` and shows its tile. */
async function newFolder(parentId: string | undefined): Promise<void> {
  if (parentId === undefined) return;
  const title = await askFolderName();
  if (title === undefined) return;
  try {
    const created = await chrome.bookmarks.create({ parentId, title });
    undo.keep(t('undo.newFolder', { name: folderName(title) }), (said) => void removeNewFolder(created.id, folderName(title), said));
    await editDone;
    await load();
    const tile = tileOf(created.id, 'folder');
    if (tile) {
      tile.scrollIntoView({ block: 'nearest' });
      tile.querySelector<HTMLElement>('.folder-open')?.focus();
    } else {
      // Searching hides folder tiles, so say where it went.
      showStatus(t('folder.created', { name: title }));
    }
  } catch (error) {
    showStatus(t('folder.createFailed', { error: error instanceof Error ? error.message : String(error) }), 'error');
  }
}

/** The handlers of a list of tiles: the gallery's, or a folder window's. */
function wireList(list: HTMLElement): void {
  list.addEventListener('click', editFromButton);
  list.addEventListener('click', moveFromButton);
  list.addEventListener('click', (event) => void deleteFromButton(event));
  list.addEventListener('click', openFromTile);
  list.addEventListener('auxclick', openFromTile);
  list.addEventListener('click', openWithTabsApi);
  list.addEventListener('auxclick', openWithTabsApi);
  list.addEventListener('keydown', moveBetweenTiles);
  list.addEventListener('keydown', tileKeys);
}

wireList(cards);
// 하나만 남기기 on a page's header, and 모두 정리, in 중복 (062; folder windows have no headers).
cards.addEventListener('click', (event) => {
  const key = (event.target as Element | null)?.closest('.dup-keep-one')?.closest<HTMLElement>('.dup-group')?.dataset.groupKey;
  if (key !== undefined) void keepOnePage(key);
});
cleanAllButton.addEventListener('click', () => void cleanAllDuplicates());
const dragOptions = {
  draggableId,
  placement: dropPlacement,
  drop: (id: string, target: HTMLElement, placement: Placement) => void dropTile(id, target, placement),
  start: () => (dragging = true),
  // In Chrome's order, tiles make room for the dragged one as it moves (drag.ts); results never do
  // (dropPlacement offers no place between them).
  live: () => sortOrder === 'bookmark',
  redraw: () => render(),
  end: () => {
    dragging = false;
    dragHint.hidden = true;
    if (reloadPending && !editing) {
      reloadPending = false;
      scheduleReload();
    }
  },
};
enableDrag(cards, '.card, .folder-card', dragOptions, true);
/**
 * While a tile of the outer list is dragged where its order cannot change (059): why, in the section
 * heading's tools' place, until the drag ends: search results, a list of every bookmark or folder on
 * its own (078: 북마크, 폴더, 태그 없음, 중복, an open tag's bookmarks, whatever words find tags), or
 * the bookmark bar sorted. After drag.ts, which marks the drag started.
 */
cards.addEventListener('dragstart', () => {
  if (!dragging) return;
  // In 태그 the words find tags: the open tag's bookmarks below are no search results (render).
  const results = searching && scope !== 'tags';
  const hint = results ? t('drag.resultsHint') : !atHome() ? t('drag.viewHint') : sortOrder !== 'bookmark' ? SORTED_REORDER_MESSAGE : '';
  dragHint.textContent = hint;
  dragHint.hidden = hint === '';
});
wireWindow(windows.primary);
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
tagSortSelect.replaceChildren(
  ...TAG_ORDERS.map(({ value, label }) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    return option;
  }),
);
tagSortSelect.value = tagOrder;
tagSortSelect.addEventListener('change', changeTagSort);
// 태그 (078): a tag's tile opens it (or closes it, open), its keys, and its details' buttons and folders.
tagCloud.addEventListener('click', (event) => {
  const key = (event.target as Element | null)?.closest<HTMLElement>('.tag-tile')?.dataset.tagKey;
  if (key === undefined) return;
  if (key === openTagKey) closeTag();
  else openTag(key);
});
tagCloud.addEventListener('keydown', tagTileKeys);
tagCloud.addEventListener('focusin', (event) => {
  const key = (event.target as Element | null)?.closest<HTMLElement>('.tag-tile')?.dataset.tagKey;
  if (key === undefined) return;
  cloudFocusKey = key;
  setCloudTabStop();
});
tagFolders.addEventListener('click', openTagFolder);
document.getElementById('tag-rename')!.addEventListener('click', () => {
  if (openTagKey !== undefined) void renameTagNamed(openTagKey);
});
document.getElementById('tag-delete')!.addEventListener('click', () => {
  if (openTagKey !== undefined) void deleteTagNamed(openTagKey);
});
document.getElementById('tag-close')!.addEventListener('click', () => closeTag(true));
// Before the document's Escape (closePanelOnEscape): the open tag's, from the tags and what they show.
homeMain.addEventListener('keydown', closeTagOnEscape);
// With no tags (078): the bookmarks without tags, in 북마크; from the keyboard, focus to the first.
cards.addEventListener('click', (event) => {
  if (!(event.target as Element | null)?.closest('.tag-empty-untagged')) return;
  setScope('untagged');
  if (event.detail === 0 && !focusTile(focusableTiles(cards)[0])) bookmarkFilter.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
});
viewSelect.replaceChildren(
  ...VIEWS.map(({ value, label }) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    return option;
  }),
);
viewSelect.value = view;
cards.dataset.view = view;
viewSelect.addEventListener('change', () => {
  if (!isView(viewSelect.value)) return;
  view = viewSelect.value;
  saveView(view);
  cards.dataset.view = view;
  // Folder windows without a view of their own follow it (065).
  for (const win of windows.all()) showWindowView(win);
});
// The palette (palette.ts): the theme and the backdrop, chosen while seeing them, and the language.
startPalette();
// Keyboard shortcuts of the page, changeable in their window (shortcuts.ts).
const shortcutsWindow = startShortcuts({
  ready: () => !editing,
  undo: undoLast,
  // A menu has nothing of its own to undo, nor has the search field when focus was only put there.
  typedIn: (field) => !(field instanceof HTMLSelectElement) && !(field === search && search.value === '' && !searchTyped),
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
      showStatus(t('view.changed', { view: VIEWS.find((entry) => entry.value === viewSelect.value)!.label }));
    } else if (action === 'newFolder') {
      const front = windows.active();
      // 태그 (078) shows no folder tiles and has no 새 폴더: a new folder only in a folder window in front
      // (one of the open tag's folders), where it shows; else nothing, rather than one unseen at the top.
      if (scope === 'tags' && !front) return;
      void newFolder(front?.folderId ?? barId);
    } else {
      document.getElementById('shortcuts-button')!.click();
    }
  },
});
// The welcome after the first install (068): thanks, what to know, the first settings.
const welcome = startWelcome({
  galleryKey: openGalleryKey,
  onToolbar: async () => (await chrome.action.getUserSettings()).isOnToolbar,
  openShortcuts: () => shortcutsWindow.open(),
  previewsOn: () => previewsOn,
  // As the toolbar's button turns them on, the welcome saying a refusal itself (068).
  turnOnPreviews: () =>
    chrome.permissions.request({ origins: PREVIEW_ORIGINS }).then((granted) => {
      if (granted) setPreviewsOn(true);
      return granted;
    }),
  shortcutShown: markShortcutOffered,
  closed: () => {
    // Back on the gallery: its first tile, as when the page opened.
    if (!document.activeElement || document.activeElement === document.body) focusTile(focusableTiles(cards)[0]);
  },
});
nameInput.addEventListener('input', checkName);
// Enter creates (the form's first button is cancel, so implicit submit would cancel).
nameInput.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.isComposing) return;
  event.preventDefault();
  if (!nameCreate.disabled) nameDialog.close('create');
});
newFolderButton.addEventListener('click', () => void newFolder(barId));
document.addEventListener('keydown', closePanelOnEscape);
/** Whether something was typed in the search field since focus came to it (080: what Ctrl+Z there undoes). */
let searchTyped = false;
search.addEventListener('focus', () => (searchTyped = false));
search.addEventListener('input', () => (searchTyped = true));
search.addEventListener('input', searchAsTyped);
search.addEventListener('compositionend', showComposed);
search.addEventListener('keydown', searchToTiles);
search.addEventListener('keydown', clearSearchOnEscape);
/**
 * A choice of 보여 줄 것 or of 북마크's filter (078): a radio for scope `value` with its name, the name
 * also its label and title (`named`: in 보여 줄 것, where a narrow window shows only its icon).
 */
function scopeChoice(className: string, value: Category, label: string, named: boolean): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.dataset.scope = value;
  button.setAttribute('role', 'radio');
  if (named) {
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  const name = document.createElement('span');
  name.className = `${className}-name`;
  name.textContent = label;
  button.append(name);
  return button;
}
/** Wires a group of scope choices (078): a press or the arrow keys choose (palette.ts, as a radio group). */
function wireScopeChoices(group: HTMLElement): void {
  group.addEventListener('click', (event) => {
    const value = (event.target as Element | null)?.closest<HTMLElement>('[role="radio"]')?.dataset.scope;
    if (isCategory(value)) setScope(value);
  });
  moveInGroup(group, (choice) => {
    if (isCategory(choice.dataset.scope)) setScope(choice.dataset.scope);
  });
}
showSwitch.replaceChildren(...SHOW_CHOICES.map((value) => scopeChoice('show-choice', value, CATEGORIES.find((entry) => entry.value === value)!.label, true)));
bookmarkFilter.replaceChildren(...BOOKMARK_FILTERS.map(({ value, label }) => scopeChoice('filter-choice', value, label, false)));
wireScopeChoices(showSwitch);
wireScopeChoices(bookmarkFilter);
// Until the first drawing: 전체, the switch's one Tab stop.
check(showSwitch, (choice) => choice.dataset.scope === shownChoice(scope));
check(bookmarkFilter, (choice) => choice.dataset.scope === scope);
searchClear.addEventListener('click', () => {
  clearSearch();
  search.focus();
});
tagBar.addEventListener('click', filterByChip);
tagBar.addEventListener('keydown', moveAlongRail);

store.onChange(onTagsChanged);
// A color chosen here or on another PC: folder tiles and windows drawn again with it (057); so with a
// folder's text or image address (064).
folderColors.onChange(() => {
  colorCarrier.remember();
  showColors();
});
folderLooks.onChange(() => {
  lookCarrier.remember();
  showColors();
});
// So with a folder's own shape (067).
folderShapes.onChange(() => {
  shapeCarrier.remember();
  showColors();
});
thumbnailStore.onChange(onThumbnailsChanged);
for (const kept of [folderColors, folderLooks, folderShapes, thumbnailStore]) kept.onChange(checkUsageSoon);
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
// The picture behind stops while nobody is at the page (079).
restBackdrop(document.querySelector<HTMLElement>('.backdrop')!);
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
// The toast stays while focus or the pointer is on it (080).
status.addEventListener('focusin', (event) => {
  const from = event.relatedTarget;
  if (from instanceof HTMLElement) backFromToast = wayTo(from, true);
  // From nowhere: an edit is being saved, its fields disabled, and it left that editor. On the button it was on
  // already, the window is in front again: the way back is the one there was.
  else if (event.target !== toastButton) backFromToast = editing ? focusEdited : undefined;
  toastButton = event.target;
  startStatusTimer();
});
status.addEventListener('focusout', (event) =>
  setTimeout(() => {
    // Neither gone with its button (pressed) nor left with the window, which keeps focus on it: put elsewhere.
    if ((event.target as Element).isConnected && !status.contains(document.activeElement)) backFromToast = toastButton = undefined;
    startStatusTimer();
  }),
);
status.addEventListener('pointerenter', startStatusTimer);
status.addEventListener('pointerleave', startStatusTimer);
showPreviewState();
previewButton.addEventListener('click', togglePreviews);
document.getElementById('previews-go')!.addEventListener('click', askForPreviews);
chrome.permissions.onAdded.addListener(() => void syncPreviewPermission());
// Access taken back (chrome://extensions): the requests stop at once and none is asked for while the
// permission is asked about (076, holdPreviews); asked for again if previews are on still.
chrome.permissions.onRemoved.addListener(() => {
  void holdPreviews(syncPreviewPermission).then(requestPreviewsNear);
});
store.onError(onStoreError);
// Save pending tag edits as the tab goes into the background, where the toast waits for it to come back (080).
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') void store.flush();
  startStatusTimer();
});
// As the tab is closed or loaded again (079): what is still typed in the tag field becomes tags, and what
// is not saved yet is written now, in this turn, as the quick add's window does: nothing the page waits for
// comes back once it is gone (storage.sync's sizes, which a save measures first). The field stays open, as
// closing it draws the page again first (0.4 s with 3,000 bookmarks shown), and Chrome waits only so long.
window.addEventListener('pagehide', () => {
  tagEditor?.field.keepTyped();
  store.saveNow();
});
// The previews fetched and not written to their cache yet (076: written together), as the tab goes away.
window.addEventListener('pagehide', () => {
  void webPreviews.flush();
  void playlistThumbnails.flush();
});

chrome.bookmarks.onMoved.addListener((id, to) => lastMoves.set(id, to));
chrome.bookmarks.onChildrenReordered.addListener((parentId, { childIds }) => childIds.forEach((id, index) => lastMoves.set(id, { parentId, index })));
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
  storageProblems.set('unreadable', t('storage.unreadable'));
  showStorageWarnings();
}
// The first drawing (076: failing, it says why in place of a blank page).
void load();
void checkUsage();
