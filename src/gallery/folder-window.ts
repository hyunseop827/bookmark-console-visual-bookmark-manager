// The folder window (044): a window of its own floating over the gallery, like a folder window of
// the desktop. It is moved by its title bar, resized from its lower right corner, made as large as
// the room left of the dock (and back) by its button or a double press on the title bar, and keeps
// where it was on this PC.

export type Rect = { x: number; y: number; width: number; height: number };

/** Where this PC keeps the window's place and size (localStorage of the gallery page). */
export const FOLDER_WINDOW_KEY = 'gallery.folderWindow';

/** The smallest the window is made (smaller still in a window too small for that). */
export const MIN_WIDTH = 360;
export const MIN_HEIGHT = 280;
/** How far the window stays inside the edges of the screen. */
export const EDGE = 8;
/** Room kept under a large window for the key guide. */
export const GUIDE_ROOM = 64;

/**
 * `rect` kept on a screen of `width` × `height`: no smaller than the least size (when the screen has
 * room for it), no larger than the screen less its edges, and all of it on the screen.
 */
export function clampRect(rect: Rect, screen: { width: number; height: number }): Rect {
  const roomX = Math.max(0, screen.width - 2 * EDGE);
  const roomY = Math.max(0, screen.height - 2 * EDGE);
  const width = Math.round(Math.min(Math.max(rect.width, MIN_WIDTH), roomX));
  const height = Math.round(Math.min(Math.max(rect.height, MIN_HEIGHT), roomY));
  const x = Math.round(Math.min(Math.max(rect.x, EDGE), screen.width - EDGE - width));
  const y = Math.round(Math.min(Math.max(rect.y, EDGE), screen.height - EDGE - height));
  return { x, y, width, height };
}

/**
 * Where the window first opens in `area` (the room left of the dock, or the whole screen without
 * one) on a screen `screenHeight` high: 800 × 600 at most, in the middle of the area, a little above
 * the middle of the screen.
 */
export function defaultRect(area: { x: number; width: number }, screenHeight: number): Rect {
  const width = Math.min(800, area.width - 48);
  const height = Math.min(600, screenHeight - 120);
  return {
    x: area.x + (area.width - width) / 2,
    y: Math.max(16, (screenHeight - height) / 2 - 20),
    width,
    height,
  };
}

/** The window made large: all of `area` 16px in from its edges, above the key guide. */
export function maximizedRect(area: { x: number; width: number }, screenHeight: number): Rect {
  return { x: area.x + 16, y: 16, width: area.width - 32, height: screenHeight - 16 - GUIDE_ROOM };
}

type Saved = Rect & { maximized: boolean };

/** The place this PC kept, or undefined when there is none or what is kept is not one. */
export function readSaved(text: string | null): Saved | undefined {
  if (!text) return undefined;
  try {
    const value = JSON.parse(text) as Partial<Saved> | null;
    const numbers = [value?.x, value?.y, value?.width, value?.height];
    if (!numbers.every((number) => typeof number === 'number' && Number.isFinite(number))) return undefined;
    const [x, y, width, height] = numbers as number[];
    return { x: x!, y: y!, width: width!, height: height!, maximized: value?.maximized === true };
  } catch {
    return undefined;
  }
}

export type FolderWindowFrame = {
  /** Places the window where it was (or first opens) before it is shown. */
  place(): void;
  /** Makes the window large, or back to its size. */
  toggleMaximized(): void;
  isMaximized(): boolean;
};

/**
 * Lets `dialog` be moved by `bar` (but not from its buttons), resized from its corner, and made
 * large by `maximize` or a double press on `bar`. `area` is the room the window opens and grows in.
 */
export function frameFolderWindow(
  dialog: HTMLDialogElement,
  bar: HTMLElement,
  maximize: HTMLButtonElement,
  area: () => { x: number; width: number },
): FolderWindowFrame {
  let normal: Rect | undefined;
  let maximized = false;
  let moving: { pointerId: number; startX: number; startY: number; from: Rect } | undefined;
  let saveFrame = 0;

  const screen = () => ({ width: window.innerWidth, height: window.innerHeight });
  const current = (): Rect => {
    const box = dialog.getBoundingClientRect();
    return { x: box.left, y: box.top, width: box.width, height: box.height };
  };
  const apply = (rect: Rect) => {
    const kept = clampRect(rect, screen());
    dialog.style.left = `${kept.x}px`;
    dialog.style.top = `${kept.y}px`;
    dialog.style.width = `${kept.width}px`;
    dialog.style.height = `${kept.height}px`;
  };
  const show = () => {
    const room = area();
    apply(maximized ? maximizedRect(room, screen().height) : (normal ?? defaultRect(room, screen().height)));
    dialog.classList.toggle('folder-window--maximized', maximized);
    maximize.setAttribute('aria-pressed', String(maximized));
    maximize.setAttribute('aria-label', maximized ? '폴더 창 원래 크기로' : '폴더 창 크게');
    maximize.title = maximized ? '원래 크기로' : '크게';
  };
  const save = () => {
    try {
      const rect = normal ?? current();
      localStorage.setItem(FOLDER_WINDOW_KEY, JSON.stringify({ ...rect, maximized }));
    } catch {
      // Without storage, the window opens in the middle again next time.
    }
  };

  const toggleMaximized = () => {
    if (!maximized) normal = current();
    maximized = !maximized;
    show();
    save();
  };

  bar.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || (event.target as Element | null)?.closest('button, a, input')) return;
    moving = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, from: current() };
    bar.setPointerCapture(event.pointerId);
    dialog.classList.add('folder-window--moving');
    event.preventDefault();
  });
  bar.addEventListener('pointermove', (event) => {
    if (!moving || event.pointerId !== moving.pointerId) return;
    // Moved (not only pressed, as by a double press) while large, it comes back to its size under
    // the pointer, as a desktop window does.
    if (maximized) {
      if (Math.hypot(event.clientX - moving.startX, event.clientY - moving.startY) < 4) return;
      const from = moving.from;
      const size = normal ?? defaultRect(area(), screen().height);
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
    moving = undefined;
    dialog.classList.remove('folder-window--moving');
    if (maximized) return;
    normal = current();
    save();
  };
  bar.addEventListener('pointerup', stop);
  bar.addEventListener('pointercancel', stop);
  bar.addEventListener('dblclick', (event) => {
    if ((event.target as Element | null)?.closest('button, a, input')) return;
    toggleMaximized();
  });
  maximize.addEventListener('click', toggleMaximized);

  // Resized from its corner (the style sheet's `resize`): kept on the screen and remembered.
  new ResizeObserver(() => {
    if (!dialog.open || maximized || moving || saveFrame !== 0) return;
    saveFrame = requestAnimationFrame(() => {
      saveFrame = 0;
      if (!dialog.open || maximized) return;
      const rect = current();
      const kept = clampRect(rect, screen());
      if (kept.width !== Math.round(rect.width) || kept.height !== Math.round(rect.height)) apply(kept);
      normal = clampRect(current(), screen());
      save();
    });
  }).observe(dialog);
  // A smaller screen keeps the window on it; a large one follows the room.
  window.addEventListener('resize', () => {
    if (dialog.open) show();
  });

  return {
    place() {
      const saved = (() => {
        try {
          return readSaved(localStorage.getItem(FOLDER_WINDOW_KEY));
        } catch {
          return undefined;
        }
      })();
      if (normal === undefined && saved) {
        normal = { x: saved.x, y: saved.y, width: saved.width, height: saved.height };
        maximized = saved.maximized;
      }
      show();
    },
    toggleMaximized,
    isMaximized: () => maximized,
  };
}
