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
  /** The room the windows open and grow in (left of the dock), and the room kept under a large one. */
  area: () => { x: number; width: number; bottom?: number };
  /** Called once for each window's parts: the gallery's handlers (the page's own window too, by the caller). */
  wire: (win: FolderWin) => void;
  /** Called when a window has closed (it is out of the list then). */
  closed: (win: FolderWin) => void;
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
    maximize: dialog.querySelector<HTMLButtonElement>('.folder-maximize')!,
    close: dialog.querySelector<HTMLButtonElement>('.folder-close:not(.folder-maximize)')!,
  };
}

/** The lowest stacking level of the windows (gallery.css); each one in front is one higher. */
const BASE_Z = 10;

export function startFolderWindows(primaryDialog: HTMLDialogElement, hooks: FolderWindowsHooks): FolderWindows {
  // A clean copy of the page's own window, before anything is drawn in it: new windows are made from it.
  const template = primaryDialog.cloneNode(true) as HTMLDialogElement;
  let made = 1;
  /** Open windows, back to front. */
  const order: FolderWin[] = [];
  let active: FolderWin | undefined;

  const restack = () => {
    order.forEach((win, index) => (win.dialog.style.zIndex = String(BASE_Z + index)));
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
      if (active !== win || order.at(-1) !== win) raise(win);
    });
    dialog.addEventListener('close', () => {
      const at = order.indexOf(win);
      if (at >= 0) order.splice(at, 1);
      const hadFocus = dialog.contains(document.activeElement) || document.activeElement === document.body || document.activeElement === null;
      if (active === win) active = hadFocus ? order.at(-1) : undefined;
      restack();
      hooks.closed(win);
      win.folderId = undefined;
      win.openerId = undefined;
      win.closingByKeyboard = false;
      if (!win.primary) {
        win.frame.dispose();
        dialog.remove();
      }
    });
    return win;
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
      win.frame.placeAt(cascadeRect(from, { width: Math.min(window.innerWidth, Math.round(room.x + room.width)), height: window.innerHeight }));
    } else {
      win.frame.place();
    }
    win.dialog.show();
    order.push(win);
    active = win;
    restack();
    return win;
  };

  // A press on the gallery (its tiles, rail, heading or header) makes it the active one, as does
  // focus going there; the dock, the settings and dialogs leave it as it is.
  const onGallery = (target: EventTarget | null) => {
    const element = target instanceof Element ? target : null;
    return element !== null && element.closest('.folder-window') === null && element.closest('.home-main, .gallery-header') !== null && element.closest('.palette') === null;
  };
  document.addEventListener('pointerdown', (event) => {
    if (onGallery(event.target)) lower();
  });
  document.addEventListener('focusin', (event) => {
    if (onGallery(event.target)) lower();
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
    close: (win) => win.dialog.close(),
  };
}
