// The folder window (044): a window of its own floating over the gallery, like a folder window of
// the desktop. It is moved by its title bar, resized from its lower right corner, made as large as
// the room left of the dock (and back) by its button or a double press on the title bar, and keeps
// where it was on this PC.
import { t } from './i18n';

export type Rect = { x: number; y: number; width: number; height: number };

/** Where this PC keeps the window's place and size (localStorage of the gallery page). */
export const FOLDER_WINDOW_KEY = 'gallery.folderWindow';

/** The smallest the window is made (smaller still in a window too small for that). */
export const MIN_WIDTH = 360;
export const MIN_HEIGHT = 280;
/** How far the window stays inside the edges of the screen. */
export const EDGE = 8;
/** Room kept under a large window for the key guide along the bottom of the page, when it shows (055). */
export const GUIDE_ROOM = 64;
/** Room kept under a large window otherwise. */
export const BOTTOM_EDGE = 16;

/**
 * `rect` kept on a screen of `width` × `height` below `top` (the bottom of the top bar, 061; 0
 * without one): no smaller than the least size (when the screen has room for it), no larger than the
 * screen below `top` less its edges, and all of it on the screen below `top`.
 */
export function clampRect(rect: Rect, screen: { width: number; height: number; top?: number }): Rect {
  const top = screen.top ?? 0;
  const roomX = Math.max(0, screen.width - 2 * EDGE);
  const roomY = Math.max(0, screen.height - top - 2 * EDGE);
  const width = Math.round(Math.min(Math.max(rect.width, MIN_WIDTH), roomX));
  const height = Math.round(Math.min(Math.max(rect.height, MIN_HEIGHT), roomY));
  const x = Math.round(Math.min(Math.max(rect.x, EDGE), screen.width - EDGE - width));
  // Below the top bar first: on a screen shorter than the bar, under it rather than over it.
  const y = Math.round(Math.max(Math.min(rect.y, screen.height - EDGE - height), top + EDGE));
  return { x, y, width, height };
}

/**
 * Where the window first opens in `area` (the room left of the dock, or the whole screen without
 * one, below its `top`: the top bar's bottom, 061) on a screen `screenHeight` high: 800 × 600 at
 * most, in the middle of the area, a little above the middle of the room below `top`.
 */
export function defaultRect(area: { x: number; width: number; top?: number }, screenHeight: number): Rect {
  const top = area.top ?? 0;
  const room = screenHeight - top;
  const width = Math.min(800, area.width - 48);
  const height = Math.min(600, room - 120);
  return {
    x: area.x + (area.width - width) / 2,
    y: top + Math.max(16, (room - height) / 2 - 20),
    width,
    height,
  };
}

/**
 * The window made large: all of `area` 16px in from its edges (below its `top`, the top bar's
 * bottom, 061), `bottom` above the bottom of the screen (above the key guide, where it is along the
 * bottom of the page).
 */
export function maximizedRect(area: { x: number; width: number; top?: number }, screenHeight: number, bottom = GUIDE_ROOM): Rect {
  const top = area.top ?? 0;
  return { x: area.x + 16, y: top + 16, width: area.width - 32, height: screenHeight - top - 16 - bottom };
}

/** How far each new window opens down and right of the one in front (056). */
export const CASCADE_STEP = 32;

/**
 * Where a new window opens when `from` is the window in front (056): a step down and right of it, the
 * same size; back near the top left of the room (`screen`, below its `top`: the top bar's bottom,
 * 061) when that step would leave it.
 */
export function cascadeRect(from: Rect, screen: { width: number; height: number; top?: number }, step = CASCADE_STEP): Rect {
  const top = screen.top ?? 0;
  const next = { ...from, x: from.x + step, y: from.y + step };
  const fits = next.x + next.width <= screen.width - EDGE && next.y + next.height <= screen.height - EDGE;
  return clampRect(fits ? next : { ...from, x: EDGE + step, y: top + EDGE + step }, screen);
}

/** What this PC kept: the window's own place and size (none until it was moved or resized), and whether it is large. */
export type Saved = { rect?: Rect; maximized: boolean };

/**
 * What this PC kept, or undefined when nothing is. A place that is not one (not numbers, a size of 0
 * or less) is left out: the window opens where it first opens.
 */
export function readSaved(text: string | null): Saved | undefined {
  if (!text) return undefined;
  try {
    const value = JSON.parse(text) as Partial<Rect & { maximized: unknown }> | null;
    if (typeof value !== 'object' || value === null) return undefined;
    const maximized = value.maximized === true;
    const numbers = [value.x, value.y, value.width, value.height];
    const valid =
      numbers.every((number) => typeof number === 'number' && Number.isFinite(number)) && value.width! > 0 && value.height! > 0;
    if (!valid) return maximized ? { maximized } : undefined;
    return { rect: { x: value.x!, y: value.y!, width: value.width!, height: value.height! }, maximized };
  } catch {
    return undefined;
  }
}

export type FolderWindowFrame = {
  /** Places the window where it was (or first opens) before it is shown. */
  place(): void;
  /** Places the window at `rect` (not large) before it is shown, until it is moved or resized (056). */
  placeAt(rect: Rect): void;
  /** Where the window is now. */
  rect(): Rect;
  /**
   * Places the window again, while it is open, in the room as it is now: a smaller screen, or a
   * taller top bar (061, a warning shown in it) that would come over its top.
   */
  fit(): void;
  /** Stops following the screen and the corner (a window that is removed, 056). */
  dispose(): void;
  /** Makes the window large, or back to its size. */
  toggleMaximized(): void;
  isMaximized(): boolean;
};

/**
 * Lets `dialog` be moved by `bar` (but not from its buttons), resized from its corner, and made
 * large by `maximize` or a double press on `bar`. `area` is the room the window opens and grows in,
 * from its `top` (the top bar's bottom, 061) down.
 */
export function frameFolderWindow(
  dialog: HTMLDialogElement,
  bar: HTMLElement,
  maximize: HTMLButtonElement,
  area: () => { x: number; width: number; bottom?: number; top?: number },
): FolderWindowFrame {
  let normal: Rect | undefined;
  /** Where this showing of the window was placed (placeAt), until it is moved or resized. */
  let placed: Rect | undefined;
  let maximized = false;
  let moving: { pointerId: number; startX: number; startY: number; from: Rect; moved: boolean } | undefined;
  let saveFrame = 0;
  /** The size given last here: a size observed other than this is one the corner made. */
  let applied: Rect | undefined;

  const screen = () => ({ width: window.innerWidth, height: window.innerHeight });
  // Its laid-out place and size, not the box on the screen, which the opening animation scales.
  const current = (): Rect => ({
    x: parseFloat(dialog.style.left) || 0,
    y: parseFloat(dialog.style.top) || 0,
    width: dialog.offsetWidth,
    height: dialog.offsetHeight,
  });
  // The room the window may take (052): the screen left of the dock, which it never covers, and below
  // the top bar (061), which it never goes under (opened, moved, resized or made large).
  const bounds = () => {
    const room = area();
    return { width: Math.min(screen().width, Math.round(room.x + room.width)), height: screen().height, top: room.top ?? 0 };
  };
  const apply = (rect: Rect) => {
    const kept = clampRect(rect, bounds());
    applied = kept;
    dialog.style.left = `${kept.x}px`;
    dialog.style.top = `${kept.y}px`;
    dialog.style.width = `${kept.width}px`;
    dialog.style.height = `${kept.height}px`;
  };
  const show = () => {
    const room = area();
    apply(maximized ? maximizedRect(room, screen().height, room.bottom) : (placed ?? normal ?? defaultRect(room, screen().height)));
    dialog.classList.toggle('folder-window--maximized', maximized);
    maximize.setAttribute('aria-pressed', String(maximized));
    maximize.setAttribute('aria-label', t(maximized ? 'window.restore' : 'window.maximize'));
    maximize.title = t(maximized ? 'window.restoreShort' : 'window.maximizeShort');
  };
  // Only its own place and size are kept: until it is moved or resized it has none, and opens
  // where it first opens (which follows the room).
  // A window without its own place yet (056: one placed a step on from another) keeps the place kept.
  const save = () => {
    try {
      // Placed a step on from another (or opened where the last one moved to), its own place is not
      // the one kept until it is moved or resized itself.
      const rect = (placed === undefined ? normal : undefined) ?? readSaved(localStorage.getItem(FOLDER_WINDOW_KEY))?.rect;
      if (rect === undefined && !maximized) localStorage.removeItem(FOLDER_WINDOW_KEY);
      else localStorage.setItem(FOLDER_WINDOW_KEY, JSON.stringify({ ...rect, maximized }));
    } catch {
      // Without storage, the window opens in the middle again next time.
    }
  };

  // Back from large, it is its own size again (or where it first opens, without one).
  const toggleMaximized = () => {
    maximized = !maximized;
    show();
    save();
  };

  bar.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || (event.target as Element | null)?.closest('button, a, input, select')) return;
    moving = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, from: current(), moved: false };
    bar.setPointerCapture(event.pointerId);
    dialog.classList.add('folder-window--moving');
    event.preventDefault();
  });
  bar.addEventListener('pointermove', (event) => {
    if (!moving || event.pointerId !== moving.pointerId) return;
    // Only pressed (as by a double press, or a press that does not move), it stays as it is.
    if (!moving.moved && Math.hypot(event.clientX - moving.startX, event.clientY - moving.startY) < 4) return;
    moving.moved = true;
    // Moved while large, it comes back to its size under the pointer, as a desktop window does.
    if (maximized) {
      const from = moving.from;
      const size = placed ?? normal ?? defaultRect(area(), screen().height);
      const share = (moving.startX - from.x) / from.width;
      maximized = false;
      show();
      apply({ ...size, x: moving.startX - size.width * share, y: from.y });
      moving.from = current();
    }
    apply({ ...moving.from, x: moving.from.x + event.clientX - moving.startX, y: moving.from.y + event.clientY - moving.startY });
  });
  const stop = (event: PointerEvent) => {
    if (!moving || event.pointerId !== moving.pointerId) return;
    const moved = moving.moved;
    moving = undefined;
    dialog.classList.remove('folder-window--moving');
    if (maximized || !moved) return;
    normal = current();
    placed = undefined;
    save();
  };
  bar.addEventListener('pointerup', stop);
  bar.addEventListener('pointercancel', stop);
  bar.addEventListener('dblclick', (event) => {
    if ((event.target as Element | null)?.closest('button, a, input, select')) return;
    toggleMaximized();
  });
  maximize.addEventListener('click', toggleMaximized);

  // Resized from its corner (the style sheet's `resize`): kept on the screen and remembered. Sizes
  // given here (opening, a smaller screen) are not remembered as the window's own.
  const observer = new ResizeObserver(() => {
    if (!dialog.open || maximized || moving || saveFrame !== 0) return;
    saveFrame = requestAnimationFrame(() => {
      saveFrame = 0;
      if (!dialog.open || maximized) return;
      const rect = current();
      if (applied && rect.width === applied.width && rect.height === applied.height) return;
      // The size given here, only laid out otherwise (the style sheet's least and largest size, its
      // border on a screen with next to no room below the top bar, 061): not one the corner made,
      // which sets the window's own width and height.
      if (applied && dialog.style.width === `${applied.width}px` && dialog.style.height === `${applied.height}px`) return;
      apply(rect);
      normal = applied;
      placed = undefined;
      save();
    });
  });
  observer.observe(dialog);
  // A smaller screen (or a taller top bar, 061) shows the window smaller, on it (its own size kept
  // for a larger screen again); a large one follows the room.
  const fit = () => {
    if (dialog.open) show();
  };
  window.addEventListener('resize', fit);

  return {
    placeAt(rect) {
      placed = rect;
      maximized = false;
      show();
    },
    rect: current,
    fit,
    dispose() {
      observer.disconnect();
      window.removeEventListener('resize', fit);
    },
    place() {
      placed = undefined;
      const saved = (() => {
        try {
          return readSaved(localStorage.getItem(FOLDER_WINDOW_KEY));
        } catch {
          return undefined;
        }
      })();
      // Where this PC kept it, which may be where another window moved to since (056).
      if (saved) {
        normal = saved.rect ?? normal;
        maximized = saved.maximized;
      }
      show();
    },
    toggleMaximized,
    isMaximized: () => maximized,
  };
}
