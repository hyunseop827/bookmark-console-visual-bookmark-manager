// Gallery page script: loads every bookmark and shows it as a card, and reloads when bookmarks
// change in Chrome (including changes synced from other PCs).
import { flattenBookmarks, opensAsLink, type BookmarkItem } from './bookmarks';
import { startRename } from './rename';
import { renderCards } from './render';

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
  reloadTimer = setTimeout(() => void load(), RELOAD_DELAY_MS);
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

function renameFromButton(event: MouseEvent): void {
  const button = (event.target as Element | null)?.closest('.card-edit');
  const card = button?.closest<HTMLElement>('.card');
  const item = card && itemsById.get(card.dataset.id ?? '');
  if (!card || !item || editing) return;
  editing = true;
  startRename(card, item.title, {
    commit: async (title) => {
      await chrome.bookmarks.update(item.id, { title });
    },
    end: ({ committed, error }) => {
      editing = false;
      if (error !== undefined) {
        showStatus(`이름을 바꾸지 못했습니다: ${error instanceof Error ? error.message : String(error)}`);
      }
      // A successful rename comes back as bookmarks.onChanged; other changes may have waited.
      if (reloadPending || error !== undefined) {
        reloadPending = false;
        scheduleReload();
      }
      if (committed) showStatus('');
    },
  });
}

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
