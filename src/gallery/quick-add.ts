// The quick add's small window (078, quick-add.html): opened by the service worker
// (background/quick-add.ts) for the bookmark it has just made (`new=1`) or found for the page, as the
// toolbar button's popup or as a small window of its own (`window=1`). The bookmark's name, its folder
// (the one it is in now, then the ones moved to last, then the rest, narrowed by what is typed: the
// gallery's move dialog, move-picker.ts) and its tags (the tag editor on its own, with the tags in use
// offered) are saved as soon as they change, so the window closing any way keeps them: the text still
// typed in the tag field too, written as the page goes (MetadataStore.saveNow). Open galleries show
// them at once (their bookmark and tag listeners); changes made elsewhere meanwhile show here (the
// bookmark gone or moved, folders made or renamed, its tags). A bookmark it made can be taken back with
// 북마크 취소, its tags put back as they were. 완료, ⌘/Ctrl+Enter and Escape close it (not while an input
// method is composing). It shows in the gallery's language and theme (theme-boot.ts in its head),
// without its backdrop picture.
import { MetadataStore, normalizeTags, type StoreError } from '../storage/metadata-store';
import { urlKey } from '../storage/url-key';
import { displayHost, displayTitle, flattenBookmarks, readBookmarkTree, topLevel, trimBlank } from './bookmarks';
import { folderName } from './folder-name';
import { applyI18n, t } from './i18n';
import { QUICK_ADD_CHOICE_KEY, QUICK_ADD_FOLDER_KEY, RECENT_FOLDERS_KEY, folderChoices, readRecent, startFolderPicker, withRecent } from './move-picker';
import { startTagField, type TagField } from './tag-editor';
import { sortGroups, tagGroups } from './tag-index';

type BookmarkNode = chrome.bookmarks.BookmarkTreeNode;

/** How long the name waits after the last key before it is saved (each save draws open galleries again). */
const NAME_SAVE_MS = 400;
/** How long the folders wait after a change elsewhere before they are listed again (changes come in bursts). */
const REFRESH_MS = 50;

applyI18n();
document.title = t('quickAdd.title');

const params = new URLSearchParams(location.search);
const id = params.get('id') ?? '';
const created = params.get('new') === '1';
// A window of its own (not the toolbar's popup): its folders take the height the window has left.
if (params.get('window') === '1') document.documentElement.dataset.mode = 'window';

const heading = document.getElementById('quick-add-title')!;
const host = document.getElementById('quick-add-host')!;
const nameField = document.getElementById('quick-add-name') as HTMLInputElement;
const tagsHost = document.getElementById('quick-add-tags')!;
const tagsNote = document.getElementById('quick-add-tags-note')!;
const filter = document.getElementById('quick-add-folder-filter') as HTMLInputElement;
const list = document.getElementById('quick-add-folders')!;
const status = document.getElementById('quick-add-status')!;
const removeButton = document.getElementById('quick-add-remove') as HTMLButtonElement;
const doneButton = document.getElementById('quick-add-done') as HTMLButtonElement;

/** The tag store, opening meanwhile: the tag field is locked until it is open and readable. */
const opening = MetadataStore.open();
/** The store once open (for the page going away, when nothing can be waited for). */
let tagStore: MetadataStore | undefined;
let tagField: TagField | undefined;
/** The page's metadata key (url-key.ts), and its tags when the window opened (북마크 취소 puts them back). */
let pageKey: string | undefined;
let tagsAtStart: string[] = [];
/** The tags in use, most used first (worked out once the window shows). */
let suggestions: string[] = [];

/** The bookmark tree, and its nodes by id, as last read. */
let nodesById = new Map<string, BookmarkNode>();
let rootId: string | undefined;
let barId: string | undefined;
/** The folders moved to last (localStorage, shared with the gallery's move dialog). */
let recent: string[] = [];
try {
  recent = readRecent(localStorage.getItem(RECENT_FOLDERS_KEY));
} catch {
  // Without storage, no folders are offered first.
}
/** How many folders were chosen here: a choice whose move fails puts nothing back once another followed it (079). */
let choices = 0;
/**
 * The move asked for last, until a reading of the tree asked for after it shows how it went: where the
 * bookmark is going meanwhile, and the answer a press of that folder again waits for (079).
 */
let lastMove: { folderId: string; moved: Promise<unknown> } | undefined;
/**
 * The folders moved to last as they were when the window opened, then as the last choice whose move went
 * through left them: one whose move fails puts them back (079).
 */
let settledRecent = recent;

/** The name as last saved (trimmed). */
let savedName = '';
let nameTimer: ReturnType<typeof setTimeout> | undefined;
/** True once the window is closing (완료, a key, 북마크 취소): nothing more is started. */
let closing = false;
/** True once the tag field is closed by the page (closing, going away, the bookmark gone): its end closes nothing then. */
let tagsStopped = false;
/** False once 북마크 취소 has put the tags back: the tag field saves nothing more. */
let tagsLive = true;

/** Says `message` in the status line under the folders. */
function say(message: string, kind: 'info' | 'error' = 'info'): void {
  status.textContent = message;
  status.dataset.kind = kind;
}

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Why tags given here are not kept (the store's errors, in the gallery's words for them). */
function storeErrorText(error: StoreError): string {
  if (error.type === 'quota') return t('storage.quota');
  if (error.type === 'write') return t('storage.retry', { error: error.message });
  return t('storage.newer');
}

/** Reads the bookmark tree again (it changed: the bookmark moved). */
async function readTree(): Promise<BookmarkNode[]> {
  const asked = lastMove;
  const tree = await readBookmarkTree();
  nodesById = new Map();
  const index = (node: BookmarkNode) => {
    nodesById.set(node.id, node);
    for (const child of node.children ?? []) index(child);
  };
  for (const node of tree) index(node);
  rootId = tree[0]?.id;
  barId = topLevel(tree).bar?.id;
  // Chrome answers in turn: the tree shows how the last move went, unless another was asked for while it was read (079).
  if (lastMove === asked) lastMove = undefined;
  return tree;
}

const picker = startFolderPicker({ filter, list, idPrefix: 'quick-add-folder', pick: (folderId) => void moveTo(folderId) });

/** Lists the folders: the one the bookmark is in now first (marked), then the ones moved to last, then the rest. */
function showFolders(): void {
  picker.show(folderChoices(nodesById, rootId, id, recent, { withCurrent: true }));
}

/** Keeps `folders` as the ones moved to last (localStorage, shared with the gallery's move dialog). */
function keepRecent(folders: string[]): void {
  recent = folders;
  try {
    localStorage.setItem(RECENT_FOLDERS_KEY, JSON.stringify(recent));
  } catch {
    // Not kept: they are offered in their place next time.
  }
}

/** Keeps `entry` in storage.local, for the service worker (not kept: the next quick add uses the folder kept before). */
const keepForWorker = (entry: Record<string, unknown>) => void chrome.storage.local.set(entry).catch(() => {});
/** The choice of folder `folderId` for this bookmark, now (QUICK_ADD_CHOICE_KEY). */
const choiceOf = (folderId: string) => ({ [QUICK_ADD_CHOICE_KEY]: { id, folderId, at: Date.now() } });

/**
 * Puts the bookmark in folder `folderId` (at its end), which becomes the folder of the next quick add
 * and is offered first next time, here and in the gallery. All of it is asked for in this turn, as the
 * window may close right after the press (079). The service worker keeps the folder for the next quick
 * add once Chrome says the bookmark is there, never for a move that fails; the folders offered first are
 * put back when one fails while the window is open.
 */
async function moveTo(folderId: string): Promise<void> {
  const node = nodesById.get(id);
  if (!node || closing) return;
  const choice = (choices += 1);
  try {
    // Compared with where it is going, else where it is: a folder pressed again before the tree shows how
    // its move went is not taken to be there, but waits for that move's answer (079).
    if (folderId !== (lastMove?.folderId ?? node.parentId)) {
      // Asked for before the move, so that it is there when Chrome tells the worker of the move.
      keepForWorker(choiceOf(folderId));
      lastMove = { folderId, moved: chrome.bookmarks.move(id, { parentId: folderId }) };
    } else if (!lastMove) {
      // There already: kept at once, the choice too, so that an earlier one is not taken up again.
      keepForWorker({ [QUICK_ADD_FOLDER_KEY]: folderId, ...choiceOf(folderId) });
    }
    const moved = lastMove?.moved;
    keepRecent(withRecent(recent, folderId));
    await moved;
    settledRecent = withRecent(settledRecent, folderId);
    await readTree();
    showFolders();
    const name = displayTitle({ title: nameField.value, url: node.url ?? '' });
    say(folderId === barId ? t('move.doneTop', { name }) : t('move.done', { name, folder: folderName(nodesById.get(folderId)?.title ?? '') }));
  } catch (error) {
    if (choice === choices) {
      keepRecent(settledRecent);
      // Not a choice to keep: a move of the bookmark there made elsewhere afterwards changes nothing.
      void chrome.storage.local.remove(QUICK_ADD_CHOICE_KEY).catch(() => {});
    }
    // Where it still is.
    await readTree().catch(() => {});
    say(t('move.failed', { error: errorText(error) }), 'error');
  }
}

/** Saves the name typed, when it changed. */
async function saveName(): Promise<void> {
  clearTimeout(nameTimer);
  nameTimer = undefined;
  const name = trimBlank(nameField.value);
  if (nameField.disabled || name === savedName) return;
  savedName = name;
  try {
    await chrome.bookmarks.update(id, { title: name });
  } catch (error) {
    say(t('edit.renameFailed', { error: errorText(error) }), 'error');
  }
}

/** Closes the tag field (the text still typed becomes tags, when they fit), the window staying open. */
function stopTags(): void {
  tagsStopped = true;
  tagField?.stop();
}

/** The bookmark is gone (taken away elsewhere): nothing is left to change here. */
function showGone(): void {
  heading.textContent = t('quickAdd.gone');
  for (const field of [nameField, filter]) field.disabled = true;
  stopTags();
  tagsHost.querySelectorAll('input').forEach((input) => (input.disabled = true));
  list.replaceChildren();
  removeButton.hidden = true;
}

/** Resolves once the window has been drawn (or after a moment, should drawing wait). */
function afterPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
    setTimeout(resolve, 200);
  });
}

/**
 * Starts the tag field once the store is open with what it keeps readable (until then it is locked,
 * and says why when it stays so: storage.unreadable), focused unless the user is in another field.
 */
async function startTags(url: string): Promise<void> {
  let store: MetadataStore;
  try {
    [store, pageKey] = await Promise.all([opening, urlKey(url)]);
  } catch {
    tagsNote.textContent = t('storage.unreadable');
    tagsNote.hidden = false;
    return;
  }
  tagStore = store;
  // Tags given here that cannot be kept (storage.sync full, a write refused, another PC's data of a
  // newer version): the window says so, as the gallery does, its chips showing what was given only.
  store.onError((error) => say(storeErrorText(error), 'error'));
  const key = pageKey;
  /** The page's tags as its chips show them: as saved from here, or as changed elsewhere (follow). */
  let shown: string[] = [];
  const begin = () => {
    if (tagField || closing || tagsStopped || !store.isReady() || !nodesById.has(id)) return;
    tagsNote.hidden = true;
    tagsAtStart = store.getTags(key);
    shown = tagsAtStart;
    tagsHost.replaceChildren();
    tagField = startTagField(tagsHost, {
      tags: tagsAtStart,
      suggestions,
      // Saved at once, the window may close any time (its popup when focus leaves it).
      save: (tags) => {
        if (!tagsLive) return;
        // As the store keeps them: its change, told back at once, is this one (follow).
        shown = normalizeTags(tags);
        store.setTags(key, tags);
        void store.flush();
      },
      // Enter in the empty field: 완료.
      end: () => {
        if (!tagsStopped) void close();
      },
    });
    // The first focus (unless the user is in another field already: the store opened late).
    const focused = document.activeElement;
    if (!focused || focused === document.body) tagField.focus();
  };
  // The page's tags changed elsewhere while the window is open (a tag renamed or deleted in the
  // gallery, another PC): its chips show them, so that what is given next is saved with that change
  // rather than over it, the tag renamed or deleted coming back (078).
  store.onChange(() => {
    if (!tagField || !tagsLive || tagsStopped) return;
    const kept = store.getTags(key);
    if (kept.join('\n') === shown.join('\n')) return;
    shown = kept;
    tagField.show(kept);
  });
  begin();
  if (!tagField) {
    tagsNote.textContent = t('storage.unreadable');
    tagsNote.hidden = false;
    // A readable snapshot may still arrive (one saved in parts, from another PC).
    store.onChange(begin);
  }
}

/** Offers the tags in use (tagGroups, as the gallery's rail lists them): every bookmark's key is worked out once, after the window shows. */
async function offerTags(tree: BookmarkNode[]): Promise<void> {
  await afterPaint();
  const items = flattenBookmarks(tree);
  const keys = new Map<string, string>();
  await Promise.all([...new Set(items.map((item) => item.url))].map(async (url) => keys.set(url, await urlKey(url))));
  const store = await opening;
  suggestions = sortGroups(tagGroups(items, (item) => store.getTags(keys.get(item.url) ?? '')), 'count').map((group) => group.name);
  tagField?.suggest(suggestions);
}

/** Closes the window once what was changed is saved: the text still in the tag field becomes tags, as when an editor closes. */
async function close(): Promise<void> {
  if (closing) return;
  closing = true;
  stopTags();
  await saveName();
  await opening.then((store) => store.flush()).catch(() => {});
  window.close();
}

/** 북마크 취소: the bookmark made by this quick add taken away, then its page's tags put back as they were when the window opened. */
async function removeBookmark(): Promise<void> {
  if (closing) return;
  closing = true;
  clearTimeout(nameTimer);
  try {
    await chrome.bookmarks.remove(id);
  } catch (error) {
    closing = false;
    say(t('delete.failed', { error: errorText(error) }), 'error');
    return;
  }
  tagsLive = false;
  const store = await opening.catch(() => undefined);
  if (store && pageKey !== undefined && tagField && store.getTags(pageKey).join('\n') !== tagsAtStart.join('\n')) {
    store.setTags(pageKey, tagsAtStart);
    await store.flush().catch(() => {});
  }
  window.close();
}

async function load(): Promise<void> {
  const tree = await readTree();
  const node = nodesById.get(id);
  if (!node || node.url === undefined) {
    showGone();
    return;
  }
  heading.textContent = t(created ? 'quickAdd.added' : 'quickAdd.already');
  host.textContent = displayHost(node.url) || node.url;
  host.title = node.url;
  savedName = trimBlank(node.title);
  nameField.value = node.title;
  nameField.disabled = false;
  filter.disabled = false;
  removeButton.hidden = !created;
  showFolders();
  void startTags(node.url);
  void offerTags(tree).catch(() => {
    // Without suggestions: tags are typed whole.
  });
}

nameField.addEventListener('input', () => {
  clearTimeout(nameTimer);
  nameTimer = setTimeout(() => void saveName(), NAME_SAVE_MS);
});
nameField.addEventListener('change', () => void saveName());
nameField.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.isComposing || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  void saveName();
});
doneButton.addEventListener('click', () => void close());
removeButton.addEventListener('click', () => void removeBookmark());
// Escape and ⌘/Ctrl+Enter close it from anywhere in it, before its fields see them; not while an input
// method composes (Korean): the key is the composition's then.
let composing = false;
window.addEventListener('compositionstart', () => (composing = true), true);
window.addEventListener('compositionend', () => (composing = false), true);
window.addEventListener(
  'keydown',
  (event) => {
    if (composing || event.isComposing || event.keyCode === 229) return;
    if (event.key !== 'Escape' && !(event.key === 'Enter' && (event.metaKey || event.ctrlKey))) return;
    event.preventDefault();
    event.stopPropagation();
    void close();
  },
  true,
);
// Going away another way (its popup losing focus, a window of its own shown another bookmark): what is
// still typed becomes tags, and what is not saved yet is written now, in this turn. Nothing the page
// waits for comes back once it is gone, as storage.sync's sizes a save measures first (078).
window.addEventListener('pagehide', () => {
  if (!closing) {
    stopTags();
    void saveName();
  }
  tagStore?.saveNow();
});
// Taken away or moved elsewhere (it, or a folder it was in: the gallery, another PC), or a folder gone
// or moved: the window says it is gone, or lists the folders as they are now, the one it is in now
// first (else a press on the one it was in would leave it where it went). Once a burst of changes is
// over (a folder's bookmarks deleted one by one), not for each.
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
const refresh = () => {
  if (closing) return;
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    void readTree()
      .then(() => {
        if (closing) return;
        if (nodesById.has(id)) showFolders();
        else showGone();
      })
      .catch(() => {});
  }, REFRESH_MS);
};
chrome.bookmarks.onRemoved.addListener(refresh);
chrome.bookmarks.onMoved.addListener(refresh);
// A folder made or renamed elsewhere: listed as it is now. Not a bookmark (this one's name is saved from here).
chrome.bookmarks.onCreated.addListener((_created, node) => {
  if (node.url === undefined) refresh();
});
chrome.bookmarks.onChanged.addListener((changed) => {
  const node = nodesById.get(changed);
  if (node && node.url === undefined) refresh();
});

void load().catch((error: unknown) => {
  say(errorText(error), 'error');
});
