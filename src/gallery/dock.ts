// The dock beside the tiles: the tile chosen last (by a press on it, or by focus) shown large, with
// its kind, name, address, folder and tags, and buttons for what can be done with it, which press
// the tile's own buttons (so the tile's editors open as before). With no tile chosen, it shows only a
// faint icon (051). A press on the page's background lets the chosen tile go (050).
// A press on a tile only chooses it (042); a press on the chosen tile opens it, as Enter, a middle
// press or a press with Ctrl, Cmd, Shift or Alt do at once.
import { t } from './i18n';

export interface DockInfo {
  kind: string;
  title: string;
  sub: string;
  path: string;
  tags: readonly string[];
}

export interface DockHooks {
  /** What `tile` is (undefined when it is not known any more). */
  describe: (tile: HTMLElement) => DockInfo | undefined;
  /** Moves `tile`'s bookmark or folder to another folder (047). */
  move: (tile: HTMLElement) => void;
  /** Opens `tile`'s folder in a new folder window (056). */
  openApart: (tile: HTMLElement) => void;
  /** Asks for `tile`'s folder color (057). */
  color: (tile: HTMLElement) => void;
}

/**
 * A dock action: its label, the key shown beside it, and the tile's own control it presses (or, for
 * `move` and `apart`, the control whose presence says it can be done; the dock does it itself).
 * `apart` (056) is offered for a folder tile in a folder window only (from the gallery, 열기 opens a
 * window of its own already).
 */
interface DockAction {
  label: string;
  key: string;
  control: string;
  move?: true;
  apart?: true;
  color?: true;
}

/** What a bookmark tile and a folder tile can do, in the dock's order (only those the tile has). */
const BOOKMARK_ACTIONS: readonly DockAction[] = [
  { get label() { return t('dock.openTab'); }, key: '⏎', control: 'a.card-link' },
  { get label() { return t('dock.rename'); }, key: 'F2', control: '.card-edit' },
  { get label() { return t('dock.tags'); }, key: '', control: '.card-tags-edit' },
  { get label() { return t('dock.thumb'); }, key: '', control: '.card-thumb-edit' },
  { get label() { return t('dock.move'); }, key: '', control: '.card-delete', move: true },
  { get label() { return t('dock.delete'); }, key: 'Del', control: '.card-delete' },
];
const FOLDER_ACTIONS: readonly DockAction[] = [
  { get label() { return t('dock.open'); }, key: '⏎', control: '.folder-open' },
  { get label() { return t('dock.openApart'); }, key: '', control: '.folder-open', apart: true },
  { get label() { return t('dock.rename'); }, key: 'F2', control: '.card-edit' },
  // Any folder (other bookmarks too): the color is the gallery's own, not Chrome's (057).
  { get label() { return t('dock.color'); }, key: '', control: '.folder-open', color: true },
  { get label() { return t('dock.move'); }, key: '', control: '.card-delete', move: true },
  { get label() { return t('dock.delete'); }, key: 'Del', control: '.card-delete' },
];

/** "b<id>" for a bookmark card, "f<id>" for a folder tile (as render.ts keys tiles). */
export function tileKey(tile: HTMLElement): string | undefined {
  if (tile.classList.contains('folder-card') && tile.dataset.folderId !== undefined) return `f${tile.dataset.folderId}`;
  if (tile.classList.contains('card') && tile.dataset.id !== undefined) return `b${tile.dataset.id}`;
  return undefined;
}

export function startDock(hooks: DockHooks): { refresh: () => void; chosenTile: () => HTMLElement | null } {
  const item = document.getElementById('dock-item')!;
  const library = document.getElementById('dock-library')!;
  const preview = document.getElementById('dock-preview')!;
  const kind = document.getElementById('dock-kind')!;
  const title = document.getElementById('dock-title')!;
  const sub = document.getElementById('dock-sub')!;
  const path = document.getElementById('dock-path')!;
  const tags = document.getElementById('dock-tags')!;
  const actions = document.getElementById('dock-actions')!;
  /** The chosen tile's key, while one is chosen. */
  let chosen: string | undefined;
  /** The list it was chosen in (`cards`, or a folder window's `folder-cards…`): the same bookmark or
      folder can show in several (a search, 폴더, windows) while folder windows are open (043, 056). */
  let chosenList: string | undefined;

  const listOf = (tile: HTMLElement) => tile.closest('.cards')?.id;
  /** The chosen tile: in the list it was chosen in, else (that list redrawn without it) anywhere. */
  const tileOf = (key: string): HTMLElement | null => {
    const id = CSS.escape(key.slice(1));
    const selector = key.startsWith('f') ? `.folder-card[data-folder-id="${id}"]` : `.card[data-id="${id}"]`;
    const list = chosenList === undefined ? null : document.getElementById(chosenList);
    return list?.querySelector<HTMLElement>(selector) ?? document.querySelector<HTMLElement>(selector);
  };
  const isChosen = (tile: HTMLElement) => chosen !== undefined && tileKey(tile) === chosen && listOf(tile) === chosenList;

  // With no tile chosen: the faint icon (051; its hint is for screen readers).
  const showLibrary = () => {
    item.hidden = true;
    library.hidden = false;
  };

  const refresh = () => {
    const tile = chosen === undefined ? null : tileOf(chosen);
    const info = tile && !tile.hidden ? hooks.describe(tile) : undefined;
    for (const shown of document.querySelectorAll('.tile--selected')) if (shown !== tile) shown.classList.remove('tile--selected');
    if (!tile || !info) {
      chosen = undefined;
      chosenList = undefined;
      showLibrary();
      return;
    }
    tile.classList.add('tile--selected');
    // Found in another list (its own was redrawn without it): chosen there from now on.
    chosenList = listOf(tile);
    library.hidden = true;
    item.hidden = false;
    // The tile's own picture, copied: its thumbnail or fallback art, or the folder with its papers.
    const picture = tile.querySelector('.card-thumb')?.cloneNode(true) as HTMLElement | undefined;
    if (picture) {
      picture.removeAttribute('id');
      picture.classList.add('dock-picture');
    }
    preview.replaceChildren(...(picture ? [picture] : []));
    kind.textContent = info.kind;
    title.textContent = info.title;
    sub.textContent = info.sub;
    path.textContent = info.path;
    path.hidden = info.path === '';
    tags.replaceChildren(
      ...info.tags.map((tag) => {
        const chip = document.createElement('li');
        chip.className = 'dock-tag';
        chip.textContent = `#${tag}`;
        return chip;
      }),
    );
    tags.hidden = info.tags.length === 0;
    const list = tile.classList.contains('folder-card') ? FOLDER_ACTIONS : BOOKMARK_ACTIONS;
    actions.replaceChildren(
      ...list
        .filter((action) => tile.querySelector(action.control) !== null && (!action.apart || tile.closest('.folder-window') !== null))
        .map((action, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = index === 0 ? 'dock-action dock-action--main' : 'dock-action';
          button.dataset.control = action.control;
          if (action.move) button.dataset.move = 'true';
          if (action.apart) button.dataset.apart = 'true';
          if (action.color) button.dataset.color = 'true';
          const label = document.createElement('span');
          label.textContent = action.label;
          button.append(label);
          if (action.key !== '') {
            const key = document.createElement('kbd');
            key.textContent = action.key;
            button.append(key);
          }
          button.setAttribute('aria-label', `${action.label}: ${info.title}`);
          return button;
        }),
    );
  };

  /** Chooses `tile` (when it is a tile the dock knows). */
  const choose = (tile: HTMLElement | null) => {
    const key = tile ? tileKey(tile) : undefined;
    if (!tile || key === undefined || isChosen(tile)) return;
    chosen = key;
    chosenList = listOf(tile);
    refresh();
  };

  const tileAt = (event: Event) => (event.target as Element | null)?.closest<HTMLElement>('.card, .folder-card') ?? null;
  /** Whether the tile pressed was chosen before the press (the press focuses it, which chooses it). */
  let pressedChosen = false;
  /** Whether the first press of the presses going on (a double press) already opened its tile. */
  let opened = false;
  // The gallery's tiles and every folder window's (056: windows come and go, so the page listens).
  const inList = (event: Event) => {
    const tile = tileAt(event);
    return tile !== null && tile.parentElement?.classList.contains('cards') === true ? tile : null;
  };
  {
    document.addEventListener('pointerdown', (event) => {
      const tile = inList(event);
      pressedChosen = tile !== null && isChosen(tile);
    }, true);
    // Before the gallery's own handlers (this listens while the press comes down to the tile): a
    // plain press on a tile that was not chosen only chooses it, and does not open it.
    document.addEventListener('click', (event) => {
      const tile = inList(event);
      if (!tile) return;
      const opener = (event.target as Element | null)?.closest('a.card-link, .folder-open');
      const plain = event.detail !== 0 && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
      if (event.detail <= 1) opened = false;
      // A double press opens once: on its second press when the tile was not chosen, else on its first.
      if (opener && plain && (!pressedChosen || opened)) {
        event.preventDefault();
        event.stopPropagation();
      } else if (opener && plain) {
        opened = true;
      }
      pressedChosen = false;
      choose(tile);
    }, true);
    document.addEventListener('focusin', (event) => choose(inList(event)));
  }

  // A dock button presses the chosen tile's own control.
  actions.addEventListener('click', (event) => {
    const button = (event.target as Element | null)?.closest<HTMLElement>('.dock-action');
    const control = button?.dataset.control;
    const tile = chosen === undefined ? null : tileOf(chosen);
    if (!control || !tile) return;
    if (button?.dataset.move === 'true') hooks.move(tile);
    else if (button?.dataset.apart === 'true') hooks.openApart(tile);
    else if (button?.dataset.color === 'true') hooks.color(tile);
    else tile.querySelector<HTMLElement>(control)?.click();
  });

  // Escape in the dock goes back to the tile it shows (046; Shift+F10 on a tile comes here, gallery.ts).
  actions.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.isComposing) return;
    const tile = chosen === undefined ? null : tileOf(chosen);
    const target = tile?.querySelector<HTMLElement>('a.card-link, .folder-open');
    if (!target) return;
    event.preventDefault();
    target.focus();
  });

  // A plain press on the page's background (not a tile, a control, a field, the dock or a window's
  // title bar) lets the chosen tile go (050). The key guide lets presses through to what is under it.
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    if (chosen === undefined || !target || event.button !== 0) return;
    if (!target.isConnected) return;
    const kept =
      '.card, .folder-card, #dock, button, a, input, select, textarea, label, summary, [contenteditable], .palette, .tag-bar, .folder-window-header, .gallery-status, dialog:not(.folder-window)';
    if (target.closest(kept)) return;
    chosen = undefined;
    chosenList = undefined;
    refresh();
  });

  showLibrary();
  return { refresh, chosenTile: () => (chosen === undefined ? null : tileOf(chosen)) };
}
