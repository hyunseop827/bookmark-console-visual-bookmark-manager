// Folder windows (056): several folders open at once, each in a window of its own floating over the
// gallery (044), so tiles can be dragged from one folder to another. The window pressed (or with
// focus) comes to the front and is the active one; a press on the gallery makes the gallery the
// active one instead, as the desktop is when it is pressed: the windows stay where they are, dimmed
// until the pointer comes back to them. The first window is the page's own (#folder-window, its ids
// kept); the others are copies of it, made when opened and removed when closed.
import { cascadeRect, defaultRect, frameFolderWindow, type FolderWindowFrame } from './folder-window';

export interface FolderWin {
  dialog: HTMLDialogElement;
  bar: HTMLElement;
  path: HTMLElement;
  cards: HTMLElement;
  newFolder: HTMLButtonElement;
  /** The menu of its folder's own view (065). */
  view: HTMLSelectElement;
  maximize: HTMLButtonElement;
  close: HTMLButtonElement;
  frame: FolderWindowFrame;
  /** The id of the element naming the window (its path's last step). */
  titleId: string;
  /** True for the page's own window, which is kept (emptied) when closed. */
  primary: boolean;
  /** The folder it shows, while open. */
  folderId?: string;
  /** The gallery's folder tile it was opened from: focus goes back to it when closed from the keyboard. */
  openerId?: string;
  /** True when it is being closed from the keyboard (Escape, or its close button by keyboard). */
  closingByKeyboard: boolean;
}

export interface FolderWindowsHooks {
  /**
   * The room the windows open and grow in (left of the dock, below `top`: the top bar's bottom, 061),
   * and the room kept under a large one.
   */
  area: () => { x: number; width: number; bottom?: number; top?: number };
  /** Called once for each window's parts: the gallery's handlers (the page's own window too, by the caller). */
  wire: (win: FolderWin) => void;
  /**
   * Called when a window has closed (it is out of the list then), with the window made the active one
   * in its place when it was the active one (the one in front now).
   */
  closed: (win: FolderWin, next: FolderWin | undefined) => void;
}

export interface FolderWindows {
  /** The page's own window. */
  primary: FolderWin;
  /** The open windows, back to front. */
  all: () => FolderWin[];
  /** The active window: the one pressed or focused last, unless the gallery was pressed since. */
  active: () => FolderWin | undefined;
  /** The open window holding `element`. */
  of: (element: Element | null) => FolderWin | undefined;
  /** The open window showing folder `id`. */
  showing: (id: string) => FolderWin | undefined;
  /** A window to show a folder in: shown (the page's own when closed, else a new one a step on from the front one), in front and active. */
  open: () => FolderWin;
  /** Brings `win` to the front and makes it the active one. */
  raise: (win: FolderWin) => void;
  /** Makes the gallery the active one (the windows stay, dimmed). */
  lower: () => void;
  close: (win: FolderWin) => void;
}

/** The parts of a window's element. */
function partsOf(dialog: HTMLDialogElement) {
  return {
    bar: dialog.querySelector<HTMLElement>('.folder-window-header')!,
    path: dialog.querySelector<HTMLElement>('.folder-path')!,
    cards: dialog.querySelector<HTMLElement>('.folder-window-cards')!,
    newFolder: dialog.querySelector<HTMLButtonElement>('.new-folder')!,
    view: dialog.querySelector<HTMLSelectElement>('.folder-view')!,
    maximize: dialog.querySelector<HTMLButtonElement>('.folder-maximize')!,
    close: dialog.querySelector<HTMLButtonElement>('.folder-close:not(.folder-maximize)')!,
  };
}

/** The lowest stacking level of the windows (gallery.css); each one in front is one higher. */
export const BASE_Z = 10;
/**
 * How many windows in front have a level of their own (061): the levels stop under the top bar's (40,
 * gallery.css), which stays over every window with the settings in it.
 */
export const LEVELS = 30;

/**
 * The stacking level of the window `index` places from the back of `count` open ones: one higher for
 * each window behind it, up to LEVELS windows; any further back share the lowest level (the page's
 * order of their elements decides among them).
 */
export function windowLevel(index: number, count: number): number {
  return BASE_Z + Math.max(0, index - Math.max(0, count - LEVELS));
}

export function startFolderWindows(primaryDialog: HTMLDialogElement, hooks: FolderWindowsHooks): FolderWindows {
  // A clean copy of the page's own window, before anything is drawn in it: new windows are made from it.
  const template = primaryDialog.cloneNode(true) as HTMLDialogElement;
  let made = 1;
  /** Open windows, back to front. */
  const order: FolderWin[] = [];
  let active: FolderWin | undefined;

  const restack = () => {
    order.forEach((win, index) => (win.dialog.style.zIndex = String(windowLevel(index, order.length))));
    for (const win of order) win.dialog.classList.toggle('folder-window--active', win === active);
    document.body.dataset.front = active ? 'window' : order.length > 0 ? 'gallery' : '';
  };

  const raise = (win: FolderWin) => {
    const at = order.indexOf(win);
    if (at < 0) return;
    order.splice(at, 1);
    order.push(win);
    active = win;
    restack();
  };

  const lower = () => {
    if (active === undefined) return;
    active = undefined;
    restack();
  };

  /** True while a window closes: Chrome gives focus back to what had it when the window opened (often
      the gallery), which does not make the gallery the active one. */
  let closing = false;

  const build = (dialog: HTMLDialogElement, primary: boolean, titleId: string): FolderWin => {
    const parts = partsOf(dialog);
    const win: FolderWin = {
      dialog,
      ...parts,
      frame: frameFolderWindow(dialog, parts.bar, parts.maximize, hooks.area),
      titleId,
      primary,
      closingByKeyboard: false,
    };
    // A press anywhere on it, or focus coming into it, brings it to the front.
    dialog.addEventListener('pointerdown', () => raise(win), true);
    dialog.addEventListener('focusin', () => {
      // Not while a window closes (Chrome may hand focus back to another one): close() decides then.
      if (!closing && (active !== win || order.at(-1) !== win)) raise(win);
    });
    return win;
  };

  /**
   * Closes `win`. When it was the active one, the window in front of those left takes its place, as
   * on a desktop; else the active one stays as it was.
   */
  const close = (win: FolderWin) => {
    if (!order.includes(win)) return;
    const wasActive = active === win;
    closing = true;
    try {
      win.dialog.close();
    } finally {
      closing = false;
    }
    order.splice(order.indexOf(win), 1);
    if (wasActive) active = order.at(-1);
    restack();
    hooks.closed(win, wasActive ? active : undefined);
    win.folderId = undefined;
    win.openerId = undefined;
    win.closingByKeyboard = false;
    if (!win.primary) {
      win.frame.dispose();
      win.dialog.remove();
    }
  };

  const primary = build(primaryDialog, true, 'folder-window-title');

  /** A new window, from the clean copy, its ids numbered (folder-window-2, folder-cards-2...). */
  const makeWindow = (): FolderWin => {
    made += 1;
    const dialog = template.cloneNode(true) as HTMLDialogElement;
    const suffix = `-${made}`;
    for (const element of [dialog, ...dialog.querySelectorAll<HTMLElement>('[id]')]) element.id += suffix;
    const titleId = `folder-window-title${suffix}`;
    dialog.setAttribute('aria-labelledby', titleId);
    primaryDialog.parentElement!.append(dialog);
    const win = build(dialog, false, titleId);
    hooks.wire(win);
    return win;
  };

  const open = (): FolderWin => {
    const front = order.at(-1);
    const win = primary.dialog.open ? makeWindow() : primary;
    // The first one opens where this PC kept it; the next ones a step down and right of the front one.
    if (front) {
      const room = hooks.area();
      const from = front.frame.isMaximized() ? defaultRect(room, window.innerHeight) : front.frame.rect();
      win.frame.placeAt(
        cascadeRect(from, { width: Math.min(window.innerWidth, Math.round(room.x + room.width)), height: window.innerHeight, top: room.top }),
      );
    } else {
      win.frame.place();
    }
    win.dialog.show();
    order.push(win);
    active = win;
    restack();
    return win;
  };

  // A press on the gallery (its tiles, rail, heading, header or the background around them) makes it
  // the active one, as does focus going there by the keyboard; the dock, the settings, dialogs and
  // messages leave it as it is. The press is taken at its click, before the gallery's own handlers (so
  // a folder opened by it is the active one), and not the second click of a double press (which may
  // just have opened a folder by its first). Dragging a tile is not a press (no click).
  const onGallery = (target: EventTarget | null) => {
    const element = target instanceof Element ? target : null;
    return element !== null && element.isConnected && element.closest('.folder-window, #dock, .palette, dialog, .gallery-status') === null;
  };
  document.addEventListener(
    'click',
    (event) => {
      // A press of the pointer only (detail 1): not the second of a double press, and not a click
      // made by the page itself (the dock pressing a tile's button, 설정 opened by its key).
      if (event.detail === 1 && onGallery(event.target)) lower();
    },
    true,
  );
  // Focus moved by a press is left to the click above (a double press's second press focuses the
  // gallery's tile again). Focus coming to the gallery makes it the active one only when the person
  // moved it there: by Tab or Shift+Tab (from anywhere), or from the gallery itself or a folder window
  // (the arrow keys, an editor ending). Focus the page moves there from the dock, the settings, a
  // dialog or a message as they work (the dock's 이름 바꾸기 opening the tile's field, Escape in the
  // dock, a window or the settings closing) or from nowhere leaves it as it is.
  let pressing = false;
  document.addEventListener(
    'pointerdown',
    () => {
      pressing = true;
      setTimeout(() => (pressing = false));
    },
    true,
  );
  /** True when focus came from the gallery itself or from a folder window (a move by the keyboard). */
  const fromGalleryOrWindow = (element: EventTarget | null) =>
    element instanceof Element && element.isConnected && element.closest('#dock, .palette, dialog:not(.folder-window), .gallery-status') === null;
  /** True right after Tab (or Shift+Tab): the person moves focus, whatever it comes from. */
  let tabbing = false;
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Tab') return;
      tabbing = true;
      setTimeout(() => (tabbing = false));
    },
    true,
  );
  document.addEventListener('focusin', (event) => {
    if (closing || pressing || !onGallery(event.target)) return;
    if (!tabbing && !fromGalleryOrWindow(event.relatedTarget)) return;
    lower();
  });

  return {
    primary,
    all: () => [...order],
    active: () => active,
    of: (element) => (element ? order.find((win) => win.dialog.contains(element)) : undefined),
    showing: (id) => order.find((win) => win.folderId === id),
    open,
    raise,
    lower,
    close,
  };
}
