// Gallery page script: loads every bookmark and shows it as a card, and reloads when bookmarks
// change in Chrome (including changes synced from other PCs).
import { flattenBookmarks, opensAsLink } from './bookmarks';
import { renderCards } from './render';

/** Bookmark events often come in bursts (imports, folder moves); reload once per burst. */
const RELOAD_DELAY_MS = 150;

const cards = document.getElementById('cards')!;
const count = document.getElementById('count')!;

let importing = false;
let reloadTimer: ReturnType<typeof setTimeout> | undefined;
/** Increases with every load; a load that finishes after a newer one started is dropped. */
let loadSeq = 0;

async function load(): Promise<void> {
  const seq = ++loadSeq;
  const tree = await chrome.bookmarks.getTree();
  if (seq !== loadSeq) return;
  const items = flattenBookmarks(tree);
  renderCards(cards, items);
  count.textContent = `북마크 ${items.length.toLocaleString('ko-KR')}개`;
  document.body.dataset.ready = 'true';
}

function scheduleReload(): void {
  if (importing) return;
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => void load(), RELOAD_DELAY_MS);
}

/**
 * Opens cards whose URL a plain link cannot reach (chrome:, file:, data:...) through the tabs API.
 * A middle click or Ctrl/Cmd click opens the tab in the background, like a normal link.
 */
function openWithTabsApi(event: MouseEvent): void {
  const card = (event.target as Element | null)?.closest('a.card');
  const url = card?.getAttribute('href');
  if (!url || opensAsLink(url)) return;
  if (event.type === 'click' ? event.button !== 0 : event.button !== 1) return;
  event.preventDefault();
  const background = event.button === 1 || event.ctrlKey || event.metaKey;
  void chrome.tabs.create({ url, active: !background });
}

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
