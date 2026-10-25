// Gallery page script: loads every bookmark and shows it as a card, and reloads when bookmarks
// change in Chrome (including changes synced from other PCs).
import { flattenBookmarks, opensAsLink, type BookmarkItem } from './bookmarks';
import { startRename } from './rename';
import { createCard, renderCards } from './render';

/** Bookmark events often come in bursts (imports, folder moves); reload once per burst. */
const RELOAD_DELAY_MS = 150;
/** How long a status message (such as a failed rename) stays visible. */
const STATUS_MS = 6000;

const cards = document.getElementById('cards')!;
const count = document.getElementById('count')!;
const status = document.getElementById('status')!;

let importing = false;
/** While a card is being renamed, reloads wait so the field is not wiped out by a re-render. */
let editing = false;
let reloadPending = false;
/** Settles when the current rename has ended (including its save). */
let renameDone: Promise<void> = Promise.resolve();
/** Bookmark id of the card being renamed. */
let editingId: string | undefined;
/** The card whose rename button was pressed last; only it opens once the previous rename ends. */
let requestedId: string | undefined;
/** Set on pointerdown: the press is on the button of the card being renamed. */
let pressOnEditingCard = false;
let statusTimer: ReturnType<typeof setTimeout> | undefined;
const itemsById = new Map<string, BookmarkItem>();
let reloadTimer: ReturnType<typeof setTimeout> | undefined;
/** Increases with every load; a load that finishes after a newer one started is dropped. */
let loadSeq = 0;

async function load(): Promise<void> {
  const seq = ++loadSeq;
  const tree = await chrome.bookmarks.getTree();
  if (seq !== loadSeq) return;
  const items = flattenBookmarks(tree);
  itemsById.clear();
  for (const item of items) itemsById.set(item.id, item);
  renderCards(cards, items);
  count.textContent = `북마크 ${items.length.toLocaleString('ko-KR')}개`;
  document.body.dataset.ready = 'true';
}

function scheduleReload(): void {
  if (importing) return;
  if (editing) {
    reloadPending = true;
    return;
  }
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    if (editing) reloadPending = true;
    else void load();
  }, RELOAD_DELAY_MS);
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

function showStatus(message: string): void {
  status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => (status.textContent = ''), STATUS_MS);
}

function editButtonCardId(event: Event): string | undefined {
  const button = (event.target as Element | null)?.closest('.card-edit');
  return button?.closest<HTMLElement>('.card')?.dataset.id;
}

/**
 * Pressing the field's own card button only saves and closes the field (it loses focus on
 * press). The press is checked on pointerdown, before the field closes. A press that ends without
 * a click (dragged off the button, a touch turned into scrolling) leaves the mark set, so any key
 * press clears it: a button pressed with the keyboard never comes through notePress.
 */
function notePress(event: PointerEvent): void {
  const id = editButtonCardId(event);
  pressOnEditingCard = id !== undefined && id === editingId;
}

function renameFromButton(event: MouseEvent): void {
  const id = editButtonCardId(event);
  const ownCard = pressOnEditingCard;
  pressOnEditingCard = false;
  if (!id) return;
  if (ownCard) {
    // The last press closed the field; it also cancels opening a card pressed before it.
    requestedId = undefined;
    return;
  }
  void openRename(id);
}

/**
 * Opens the rename field on the card of bookmark `id`. Pressing another card's button while a
 * field is open first saves and closes that field (it loses focus), then opens the new one. If
 * several buttons are pressed while a save is still running, the last one pressed opens.
 */
async function openRename(id: string): Promise<void> {
  requestedId = id;
  await renameDone;
  if (requestedId !== id) return;
  requestedId = undefined;
  const card = cards.querySelector<HTMLElement>(`.card[data-id="${CSS.escape(id)}"]`);
  const item = itemsById.get(id);
  if (!card || !item || editing) return;
  editing = true;
  editingId = id;
  let savedTitle: string | undefined;
  renameDone = new Promise((resolve) => {
    startRename(card, item.title, {
      commit: async (title) => {
        await chrome.bookmarks.update(item.id, { title });
        savedTitle = title;
      },
      end: ({ committed, error }) => {
        editing = false;
        editingId = undefined;
        if (error !== undefined) {
          showStatus(`이름을 바꾸지 못했습니다: ${error instanceof Error ? error.message : String(error)}`);
        }
        if (committed && savedTitle !== undefined) {
          // Show the new name right away; the onChanged reload may wait for another rename.
          const renamed = { ...item, title: savedTitle };
          itemsById.set(id, renamed);
          if (card.isConnected) card.replaceWith(createCard(renamed));
          showStatus('');
        }
        if (reloadPending || error !== undefined) {
          reloadPending = false;
          scheduleReload();
        }
        resolve();
      },
    });
  });
}

cards.addEventListener('pointerdown', notePress);
document.addEventListener('keydown', () => (pressOnEditingCard = false), { capture: true });
cards.addEventListener('click', renameFromButton);
cards.addEventListener('click', openWithTabsApi);
cards.addEventListener('auxclick', openWithTabsApi);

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

void load();
