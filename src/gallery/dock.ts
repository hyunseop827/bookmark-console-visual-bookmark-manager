// The dock beside the tiles: the tile chosen last (by a press on it, or by focus) shown large, with
// its kind, name, address, folder and tags, and buttons for what can be done with it, which press
// the tile's own buttons (so the tile's editors open as before). With no tile chosen, it shows only a
// faint icon (051). A press on the page's background lets the chosen tile go (050).
// A press on a tile only chooses it (042); a press on the chosen tile opens it, as Enter, a middle
// press or a press with Ctrl, Cmd, Shift or Alt do at once.
// A folder window is chosen too (060), as the folder it shows: by a press on it (any button) that is
// not on one of its tiles (its title bar, path, buttons or the room around its tiles), by focus coming
// into it from outside onto such a place (not by a press, which decides itself), and by the gallery
// when it opens a folder, shows another folder in a window or brings a window to the front in place
// of one closed (showWindow).
// A bookmark's tags and thumbnail are edited in the dock (063), in the place of its buttons, while the
// dock shows (a wide window): the gallery starts the edit (startEdit) for a press on the dock's button
// or the tile's own, and the dock keeps the editor while it draws the tile again; when it moves on to
// something else, the edit ends. So is a folder's look (064), from its tile or from the dock showing
// the folder of a folder window (that window then stays chosen while the edit goes on).
import { t } from './i18n';
import { THUMBNAIL_SHOWN } from './render';

export interface DockInfo {
  kind: string;
  title: string;
  sub: string;
  path: string;
  tags: readonly string[];
}

/** What can be done from the dock to the folder a window shows (060; 064 its look in place of its color). */
export type WindowAction = 'rename' | 'thumb' | 'move' | 'delete' | 'close';

export interface DockHooks {
  /** What `tile` is (undefined when it is not known any more). */
  describe: (tile: HTMLElement) => DockInfo | undefined;
  /** Moves `tile`'s bookmark or folder to another folder (047). */
  move: (tile: HTMLElement) => void;
  /** Opens `tile`'s folder in a new folder window (056). */
  openApart: (tile: HTMLElement) => void;
  /**
   * What the folder of the window `dialog` is (060), with its id, its picture and whether it may be
   * renamed, moved and deleted; undefined when the window shows no folder (closed, or its folder gone).
   */
  describeWindow: (dialog: HTMLElement) => (DockInfo & { id: string; picture: HTMLElement; changeable: boolean }) | undefined;
  /** Does `action` to the folder of the window `dialog` (060); `byKeyboard` when its button was pressed by a key. */
  windowAction: (dialog: HTMLElement, action: WindowAction, byKeyboard: boolean) => void;
}

/**
 * A dock action: its name (the button's `data-action`), label, the key shown beside it, and the
 * tile's own control it presses (or, for `move` and `apart`, the control whose presence says it can
 * be done; the dock does it itself). `apart` (056) is offered for a folder tile in a folder window only
 * (from the gallery, 열기 opens a window of its own already).
 */
interface DockAction {
  name: string;
  label: string;
  key: string;
  control: string;
  move?: true;
  apart?: true;
}

/** What a bookmark tile and a folder tile can do, in the dock's order (only those the tile has). */
const BOOKMARK_ACTIONS: readonly DockAction[] = [
  { name: 'open', get label() { return t('dock.openTab'); }, key: '⏎', control: 'a.card-link' },
  { name: 'rename', get label() { return t('dock.rename'); }, key: 'F2', control: '.card-edit' },
  { name: 'tags', get label() { return t('dock.tags'); }, key: '', control: '.card-tags-edit' },
  { name: 'thumb', get label() { return t('dock.thumb'); }, key: '', control: '.card-thumb-edit' },
  { name: 'move', get label() { return t('dock.move'); }, key: '', control: '.card-delete', move: true },
  { name: 'delete', get label() { return t('dock.delete'); }, key: 'Del', control: '.card-delete' },
];
const FOLDER_ACTIONS: readonly DockAction[] = [
  { name: 'open', get label() { return t('dock.open'); }, key: '⏎', control: '.folder-open' },
  { name: 'apart', get label() { return t('dock.openApart'); }, key: '', control: '.folder-open', apart: true },
  { name: 'rename', get label() { return t('dock.rename'); }, key: 'F2', control: '.card-edit' },
  // Any folder (other bookmarks too): its look is the gallery's own, not Chrome's (057's color; 064;
  // 069: 폴더 설정, its shape first).
  { name: 'thumb', get label() { return t('dock.folderSettings'); }, key: '', control: '.card-thumb-edit' },
  { name: 'move', get label() { return t('dock.move'); }, key: '', control: '.card-delete', move: true },
  { name: 'delete', get label() { return t('dock.delete'); }, key: 'Del', control: '.card-delete' },
];

/**
 * What a window's folder can do (060), in the dock's order: renaming, moving and deleting only for a
 * folder that may change (not the bookmark bar or other bookmarks), as its tile. None is the main
 * one: the folder is open already. Escape closes the active window (from anywhere but a field).
 */
const WINDOW_ACTIONS: readonly { name: WindowAction; label: string; key: string; changeable?: true }[] = [
  { name: 'rename', get label() { return t('dock.rename'); }, key: '', changeable: true },
  { name: 'thumb', get label() { return t('dock.folderSettings'); }, key: '' },
  { name: 'move', get label() { return t('dock.move'); }, key: '', changeable: true },
  { name: 'delete', get label() { return t('dock.delete'); }, key: '', changeable: true },
  { name: 'close', get label() { return t('dock.closeWindow'); }, key: 'Esc' },
];

/** "b<id>" for a bookmark card, "f<id>" for a folder tile (as render.ts keys tiles). */
export function tileKey(tile: HTMLElement): string | undefined {
  if (tile.classList.contains('folder-card') && tile.dataset.folderId !== undefined) return `f${tile.dataset.folderId}`;
  if (tile.classList.contains('card') && tile.dataset.id !== undefined) return `b${tile.dataset.id}`;
  return undefined;
}

export interface Dock {
  /** Shows what is chosen as it is now (or the library when it is gone). */
  refresh: () => void;
  /** The chosen tile, while a tile is chosen. */
  chosenTile: () => HTMLElement | null;
  /** The chosen folder window, while a window is chosen (060). */
  chosenWindow: () => HTMLDialogElement | null;
  /** Chooses the folder window `dialog`: the dock shows the folder it shows now (060). */
  showWindow: (dialog: HTMLDialogElement) => void;
  /** Whether the dock shows: a window wider than 1000px (gallery.css). */
  shown: () => boolean;
  /** While a dock button presses the tile's own control, that button's action (`data-action`, 063). */
  pressing: () => string | undefined;
  /**
   * Edits `tile` in the dock (063): chooses it and gives the place of the dock's buttons to an editor,
   * which goes in the element returned (null when the dock cannot show the tile). Until endEdit, the
   * dock draws the tile again keeping the editor, and calls `leave` when it moves on to something
   * else (another tile or window, or nothing), the edit then ending. `tile` may be a folder window
   * (064: its folder's look), which stays chosen: the edit ends when the window closes, shows another
   * folder or another tile or window is chosen.
   */
  startEdit: (tile: HTMLElement, leave: () => void) => HTMLElement | null;
  /** Ends the edit in the dock: its buttons are back, its picture as the tile's (or the window's folder's). */
  endEdit: () => void;
  /** While editing, draws with `draw` on each copy of the tile's picture it shows; undefined: none (063). */
  setPreview: (draw: ((picture: HTMLElement) => void) | undefined) => void;
  /** The dock's button for `action` (its `data-action`), if it shows one (063). */
  actionButton: (action: string) => HTMLElement | null;
}

export function startDock(hooks: DockHooks): Dock {
  const item = document.getElementById('dock-item')!;
  const library = document.getElementById('dock-library')!;
  const preview = document.getElementById('dock-preview')!;
  const kind = document.getElementById('dock-kind')!;
  const title = document.getElementById('dock-title')!;
  const sub = document.getElementById('dock-sub')!;
  const path = document.getElementById('dock-path')!;
  const tags = document.getElementById('dock-tags')!;
  const actions = document.getElementById('dock-actions')!;
  const aside = document.getElementById('dock')!;
  /** Where an editor goes while a tile is edited in the dock (063), in the place of its buttons. */
  const editorPlace = document.getElementById('dock-editor')!;
  /**
   * The edit on in the dock (063): the tile's key and list, and what to call when the dock moves on.
   * For a folder window's folder (064), the window's id and the folder's (`window`).
   */
  let edit: { key: string; list: string | undefined; leave: () => void; window?: { id: string; folder: string } } | undefined;
  /** What an editor draws on the copy of the tile's picture while editing (a look being chosen, 063). */
  let previewDraw: ((picture: HTMLElement) => void) | undefined;
  /** The action of the dock button pressing the tile's control (063), while it does. */
  let pressingAction: string | undefined;
  /** The chosen tile's key, while one is chosen. */
  let chosen: string | undefined;
  /** The list it was chosen in (`cards`, or a folder window's `folder-cards…`): the same bookmark or
      folder can show in several (a search, 폴더, windows) while folder windows are open (043, 056). */
  let chosenList: string | undefined;
  /** The id of the folder window chosen, while a window (not a tile) is chosen (060). */
  let chosenWindow: string | undefined;

  const listOf = (tile: HTMLElement) => tile.closest('.cards')?.id;
  /** The chosen tile: in the list it was chosen in, else (that list redrawn without it) anywhere. */
  const tileOf = (key: string): HTMLElement | null => {
    const id = CSS.escape(key.slice(1));
    const selector = key.startsWith('f') ? `.folder-card[data-folder-id="${id}"]` : `.card[data-id="${id}"]`;
    const list = chosenList === undefined ? null : document.getElementById(chosenList);
    return list?.querySelector<HTMLElement>(selector) ?? document.querySelector<HTMLElement>(selector);
  };
  const isChosen = (tile: HTMLElement) => chosen !== undefined && tileKey(tile) === chosen && listOf(tile) === chosenList;
  /** The chosen window, while it is open. */
  const windowOf = (): HTMLDialogElement | null => {
    const dialog = chosenWindow === undefined ? null : document.getElementById(chosenWindow);
    return dialog instanceof HTMLDialogElement && dialog.open ? dialog : null;
  };

  // With nothing chosen: the faint icon (051; its hint is for screen readers).
  const showLibrary = () => {
    chosen = undefined;
    chosenList = undefined;
    chosenWindow = undefined;
    item.hidden = true;
    library.hidden = false;
  };

  /** Shows `picture` (a tile's picture, copied, or a window's folder's) as the dock's. */
  const showPicture = (picture: HTMLElement | undefined) => {
    if (picture) {
      picture.removeAttribute('id');
      picture.classList.add('dock-picture');
      if (edit && previewDraw) previewDraw(picture);
    }
    preview.replaceChildren(...(picture ? [picture] : []));
  };

  /** The tile's own picture, copied: its thumbnail or fallback art, or the folder with its papers. */
  const pictureOf = (tile: HTMLElement) => tile.querySelector('.card-thumb')?.cloneNode(true) as HTMLElement | undefined;

  /** Shows `info` and `picture` with `buttons`. */
  const show = (info: DockInfo, picture: HTMLElement | undefined, buttons: HTMLButtonElement[]) => {
    library.hidden = true;
    item.hidden = false;
    showPicture(picture);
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
    actions.replaceChildren(...buttons);
  };

  /** A dock button: `label`, with `key` beside it when it has one, named for the screen reader by `name`. */
  const button = (action: string, label: string, key: string, name: string, main: boolean) => {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = main ? 'dock-action dock-action--main' : 'dock-action';
    element.dataset.action = action;
    const text = document.createElement('span');
    text.textContent = label;
    element.append(text);
    if (key !== '') {
      const kbd = document.createElement('kbd');
      kbd.textContent = key;
      element.append(kbd);
    }
    element.setAttribute('aria-label', `${label}: ${name}`);
    return element;
  };

  /** The picture of the folder the chosen window shows (060), drawn anew; undefined without one. */
  const windowPicture = () => {
    const dialog = windowOf();
    return dialog ? hooks.describeWindow(dialog)?.picture : undefined;
  };

  /** Ends the edit (063): the buttons are back in place of the editor, and the picture as the tile's. */
  const endEdit = () => {
    const was = edit !== undefined;
    edit = undefined;
    previewDraw = undefined;
    actions.hidden = false;
    editorPlace.hidden = true;
    editorPlace.replaceChildren();
    if (!was || item.hidden) return;
    const tile = chosen !== undefined ? tileOf(chosen) : null;
    if (tile) showPicture(pictureOf(tile));
    else if (chosenWindow !== undefined) showPicture(windowPicture());
  };

  const refresh = () => {
    /** The edit's own end (`leave`), when the dock moves on to something else: called once all is shown. */
    let left: (() => void) | undefined;
    const leave = () => {
      if (!edit) return;
      left = edit.leave;
      endEdit();
    };
    try {
      draw(leave);
    } finally {
      left?.();
    }
  };

  const draw = (leave: () => void) => {
    const dialog = windowOf();
    const tile = chosen === undefined ? null : tileOf(chosen);
    for (const shown of document.querySelectorAll('.tile--selected')) if (shown !== tile) shown.classList.remove('tile--selected');
    if (chosenWindow !== undefined) {
      const about = dialog ? hooks.describeWindow(dialog) : undefined;
      // The window's folder edited (064) goes on while the window shows it; anything else ends an edit.
      if (!about || edit?.window?.id !== chosenWindow || edit.window.folder !== about.id) leave();
      if (!about) {
        showLibrary();
        return;
      }
      const buttons = WINDOW_ACTIONS.filter((action) => !action.changeable || about.changeable).map((action) =>
        button(action.name, action.label, action.key, about.title, false),
      );
      show(about, about.picture, buttons);
      return;
    }
    const info = tile && !tile.hidden ? hooks.describe(tile) : undefined;
    if (!tile || !info) {
      // Hidden (a search) or not one to show: not chosen any more, so its list dims none of the others (079).
      tile?.classList.remove('tile--selected');
      leave();
      showLibrary();
      return;
    }
    tile.classList.add('tile--selected');
    // Found in another list (its own was redrawn without it): chosen there from now on.
    chosenList = listOf(tile);
    // Another tile than the one edited (063; the same one drawn again keeps the edit).
    if (edit && (tileKey(tile) !== edit.key || chosenList !== edit.list)) leave();
    const picture = pictureOf(tile);
    const list = tile.classList.contains('folder-card') ? FOLDER_ACTIONS : BOOKMARK_ACTIONS;
    const buttons = list
      .filter((action) => tile.querySelector(action.control) !== null && (!action.apart || tile.closest('.folder-window') !== null))
      .map((action, index) => {
        const element = button(action.name, action.label, action.key, info.title, index === 0);
        element.dataset.control = action.control;
        if (action.move) element.dataset.move = 'true';
        if (action.apart) element.dataset.apart = 'true';
        return element;
      });
    show(info, picture, buttons);
  };

  /** Chooses `tile` (when it is a tile the dock knows). */
  const choose = (tile: HTMLElement | null) => {
    const key = tile ? tileKey(tile) : undefined;
    if (!tile || key === undefined || isChosen(tile)) return;
    chosen = key;
    chosenList = listOf(tile);
    chosenWindow = undefined;
    refresh();
  };

  const showWindow = (dialog: HTMLDialogElement) => {
    chosen = undefined;
    chosenList = undefined;
    chosenWindow = dialog.id;
    refresh();
  };

  const tileAt = (event: Event) => (event.target as Element | null)?.closest<HTMLElement>('.card, .folder-card') ?? null;
  /** The open folder window `event` happened in, when not on one of its tiles (060). */
  const windowAt = (event: Event): HTMLDialogElement | null => {
    const target = event.target instanceof Element ? event.target : null;
    const dialog = target?.closest<HTMLDialogElement>('dialog.folder-window[open]') ?? null;
    return dialog && !tileAt(event) ? dialog : null;
  };
  /** Whether the tile pressed was chosen before the press (the press focuses it, which chooses it). */
  let pressedChosen = false;
  /** What the pointer pressed last, until focus next moves (060): focus a press gives (Chrome focuses
      the control pressed, or the window, by any button) is left to the press itself. Told apart by
      where it goes (the element pressed or one holding it), not by time, so focus moved right after a
      press (by a script, or a key) still counts. */
  let pressedAt: Element | null = null;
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
      pressedAt = event.target instanceof Element ? event.target : null;
      // A press on a window, not on its tiles, chooses it at once, as it comes to the front (060, by
      // any button, as the window comes to the front by any); not its close button, which closes it
      // (the window then in front is chosen in its place).
      const dialog = windowAt(event);
      if (dialog && !(event.target as Element).closest('.folder-close:not(.folder-maximize)')) showWindow(dialog);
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
    document.addEventListener('focusin', (event) => {
      const byPress = pressedAt !== null && event.target instanceof Node && event.target.contains(pressedAt);
      pressedAt = null;
      const tile = inList(event);
      if (tile) {
        choose(tile);
        return;
      }
      // Focus coming into a window from outside it (Tab, or a dialog closing), not onto a tile (060).
      const dialog = byPress ? null : windowAt(event);
      const from = event.relatedTarget;
      if (dialog && !(from instanceof Node && dialog.contains(from))) showWindow(dialog);
    });
  }

  // An image of the chosen tile that was still coming in when its picture was copied (a tile just
  // built: previews turned on or off, 061) shows in the dock too once it comes in, copied again. A
  // window's folder picture is drawn for the dock itself and shows its images as they come.
  document.addEventListener(THUMBNAIL_SHOWN, (event) => {
    const tile = chosen === undefined || item.hidden ? null : tileOf(chosen);
    if (tile && !tile.hidden && event.target instanceof Node && tile.contains(event.target)) showPicture(pictureOf(tile));
  });

  // A dock button presses the chosen tile's own control, or does its action to the chosen window's folder.
  actions.addEventListener('click', (event) => {
    const pressed = (event.target as Element | null)?.closest<HTMLElement>('.dock-action');
    if (!pressed) return;
    const dialog = windowOf();
    if (dialog) {
      const action = WINDOW_ACTIONS.find((entry) => entry.name === pressed.dataset.action);
      if (action) hooks.windowAction(dialog, action.name, event.detail === 0);
      return;
    }
    const control = pressed.dataset.control;
    const tile = chosen === undefined ? null : tileOf(chosen);
    if (!control || !tile) return;
    if (pressed.dataset.move === 'true') hooks.move(tile);
    else if (pressed.dataset.apart === 'true') hooks.openApart(tile);
    else {
      // The gallery's editors open in the dock either way (063): this says from which of its buttons.
      pressingAction = pressed.dataset.action;
      try {
        tile.querySelector<HTMLElement>(control)?.click();
      } finally {
        pressingAction = undefined;
      }
    }
  });

  // The window made narrow while editing (063): the dock is gone, and the edit with it (as when it moves
  // on), rather than going on in a dock no one sees.
  window.addEventListener('resize', () => {
    if (!edit || getComputedStyle(aside).display !== 'none') return;
    const leave = edit.leave;
    endEdit();
    leave();
  });

  // While editing (063), a press in the dock away from its controls (the picture, the name) keeps focus
  // where it is: the editor closes when focus leaves the dock, not on such a press.
  aside.addEventListener('mousedown', (event) => {
    if (edit && !(event.target as Element | null)?.closest('button, input, select, textarea, a')) event.preventDefault();
  });

  // Escape in the dock goes back to what it shows (046; Shift+F10 on a tile comes here, gallery.ts):
  // the tile, or the window (its close button, 060: in the window without choosing one of its tiles).
  actions.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.isComposing) return;
    const dialog = windowOf();
    const tile = chosen === undefined ? null : tileOf(chosen);
    const target = dialog
      ? dialog.querySelector<HTMLElement>('.folder-close:not(.folder-maximize)')
      : tile?.querySelector<HTMLElement>('a.card-link, .folder-open');
    if (!target) return;
    event.preventDefault();
    target.focus();
  });

  // A plain press on the page's background (not a tile, a control, a field, the dock or a folder
  // window, 060: a press there chooses the window) lets what is chosen go (050). The key guide lets
  // presses through to what is under it.
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    if ((chosen === undefined && chosenWindow === undefined) || !target || event.button !== 0) return;
    if (!target.isConnected) return;
    const kept =
      '.card, .folder-card, #dock, button, a, input, select, textarea, label, summary, [contenteditable], .palette, .tag-bar, .gallery-status, dialog';
    if (target.closest(kept)) return;
    showLibrary();
    refresh();
  });

  const startEdit = (tile: HTMLElement, leave: () => void): HTMLElement | null => {
    // A folder window (064): its folder, as the dock shows it.
    const dialog = tile instanceof HTMLDialogElement ? tile : null;
    const folder = dialog?.open ? hooks.describeWindow(dialog)?.id : undefined;
    const key = dialog ? (folder === undefined ? undefined : `w${dialog.id}`) : tileKey(tile);
    if (key === undefined) return null;
    // One edit at a time: one still on (it should not be) ends first.
    if (edit) {
      const before = edit.leave;
      endEdit();
      before();
    }
    chosen = dialog ? undefined : key;
    chosenList = dialog ? undefined : listOf(tile);
    chosenWindow = dialog?.id;
    edit = { key, list: chosenList, leave, ...(dialog && folder !== undefined && { window: { id: dialog.id, folder } }) };
    actions.hidden = true;
    editorPlace.hidden = false;
    editorPlace.replaceChildren();
    refresh();
    return edit ? editorPlace : null;
  };

  const setPreview = (draw: ((picture: HTMLElement) => void) | undefined) => {
    previewDraw = draw;
    const tile = edit && chosen !== undefined ? tileOf(chosen) : null;
    if (tile) showPicture(pictureOf(tile));
    else if (edit?.window) showPicture(windowPicture());
  };

  showLibrary();
  return {
    refresh,
    chosenTile: () => (chosen === undefined ? null : tileOf(chosen)),
    chosenWindow: windowOf,
    showWindow,
    shown: () => getComputedStyle(aside).display !== 'none',
    pressing: () => pressingAction,
    startEdit,
    endEdit,
    setPreview,
    actionButton: (action) => actions.querySelector<HTMLElement>(`.dock-action[data-action="${CSS.escape(action)}"]`),
  };
}
