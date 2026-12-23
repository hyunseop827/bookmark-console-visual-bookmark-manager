// 모두 열기 and 유튜브로 이어 보기 (080), in the section heading's tools: what a search found, or the open
// tag's bookmarks (gallery.ts says which), opened at once in the order they show. 모두 열기 makes a tab
// for each, behind the gallery, asking first from ASK_FROM on as Chrome's own "open all" does;
// 유튜브로 이어 보기 shows from two videos on and opens them as one list, in one tab (youtube.ts).
// Neither shows where nothing does: a scope without words, folders, or 중복 (the same page many times).
import { isOpenable, type BookmarkItem } from './bookmarks';
import { num, t } from './i18n';
import { MAX_WATCH_VIDEOS, videoIds, watchVideosUrl } from './youtube';

/** From this many tabs on, 모두 열기 asks first (Chrome's own number). */
export const ASK_FROM = 15;

/** A press this soon after the button's last one, or after the tabs it opened, does nothing (ms): pressed twice, or its key held, it opens them once. */
const AGAIN_MS = 1000;

interface OpenAllHooks {
  /** The bookmarks shown now, in their order; none where the buttons have no place. */
  shown(): readonly BookmarkItem[];
  /** Asks `message`; whether `button` was pressed. */
  ask(message: string, button: string): Promise<boolean>;
  say(message: string, kind?: 'info' | 'error'): void;
}

/** The addresses of `items` a tab can open, in order: not bookmarklets, which run in the page they are pressed on. */
export function openableUrls(items: readonly BookmarkItem[]): string[] {
  return items.map((item) => item.url).filter(isOpenable);
}

/** Wires the two buttons; `refresh` shows them for the bookmarks shown now. */
export function startOpenAll(hooks: OpenAllHooks): { refresh(): void } {
  const all = document.getElementById('open-all') as HTMLButtonElement;
  const watch = document.getElementById('watch-all') as HTMLButtonElement;

  /** Whether tabs were asked for, as by watchAll: not when the question before many is answered no. */
  async function openAll(): Promise<boolean> {
    const urls = openableUrls(hooks.shown());
    if (urls.length === 0) return false;
    if (urls.length >= ASK_FROM && !(await hooks.ask(t('openAll.confirm', { n: num(urls.length) }), t('openAll.open')))) return false;
    // Each asked for before the next, so the tabs stand in the order shown.
    let failed = 0;
    for (const url of urls) {
      await chrome.tabs.create({ url, active: false }).catch(() => (failed += 1));
    }
    if (failed > 0) hooks.say(t('openAll.failed', { n: num(failed) }), 'error');
    else hooks.say(t('openAll.done', { n: num(urls.length) }));
    return true;
  }

  async function watchAll(): Promise<boolean> {
    const ids = videoIds(hooks.shown().map((item) => item.url));
    if (ids.length < 2) return false;
    await chrome.tabs.create({ url: watchVideosUrl(ids) });
    if (ids.length > MAX_WATCH_VIDEOS) hooks.say(t('openAll.watchFirst', { total: num(ids.length), n: num(MAX_WATCH_VIDEOS) }));
    return true;
  }

  /** Runs `open` on a press of `button`: not while it is opening, nor for one more of the same press (AGAIN_MS), the same bookmarks shown. */
  function onPress(button: HTMLButtonElement, open: () => Promise<boolean>): void {
    let opening = false;
    let last = { shown: '', at: -Infinity };
    const press = async () => {
      if (opening) return;
      const shown = JSON.stringify(hooks.shown().map((item) => item.id));
      const again = shown === last.shown && performance.now() - last.at < AGAIN_MS;
      last = { shown, at: performance.now() };
      if (again) return;
      opening = true;
      let opened = false;
      try {
        opened = await open();
      } finally {
        opening = false;
        last.at = opened ? performance.now() : -Infinity;
      }
    };
    button.addEventListener('click', () => void press());
  }

  onPress(all, openAll);
  onPress(watch, watchAll);

  return {
    // At every letter searched, over every bookmark shown: how many there are is counted when pressed.
    refresh() {
      const items = hooks.shown();
      all.hidden = !items.some((item) => isOpenable(item.url));
      watch.hidden = videoIds(items.map((item) => item.url)).length < 2;
    },
  };
}
