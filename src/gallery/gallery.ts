// Gallery page script: loads every bookmark and shows it as a card, and reloads when bookmarks
// change in Chrome (including changes synced from other PCs).
import { flattenBookmarks } from './bookmarks';
import { renderCards } from './render';

/** Bookmark events often come in bursts (imports, folder moves); reload once per burst. */
const RELOAD_DELAY_MS = 150;

const cards = document.getElementById('cards')!;
const count = document.getElementById('count')!;

let importing = false;
let reloadTimer: ReturnType<typeof setTimeout> | undefined;

async function load(): Promise<void> {
  const items = flattenBookmarks(await chrome.bookmarks.getTree());
  renderCards(cards, items);
  count.textContent = `북마크 ${items.length.toLocaleString('ko-KR')}개`;
  document.body.dataset.ready = 'true';
}

function scheduleReload(): void {
  if (importing) return;
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => void load(), RELOAD_DELAY_MS);
}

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
