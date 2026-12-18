// The backdrop behind the gallery, chosen in the header and kept on this PC, apart from the color
// theme (theme.ts). Every backdrop says how it paints in each theme, light and dark: a color and a
// layer drawn over it. So the default backdrops (pictures, 041), plain colors and, later, backdrops
// made for a theme all fit the same shape: adding one is adding an entry to BACKDROPS (and, for a
// new layer, its rules in the style sheet).
// The backdrop shows as <html data-backdrop="id" data-backdrop-layer="layer"> and the
// --backdrop-color and --backdrop-image properties, which the style sheet paints `.backdrop` by.
import { t } from './i18n';
import type { MessageKey } from './messages';

export type Theme = 'light' | 'dark';

/** Kinds of backdrop, which the menu groups them by. */
export type BackdropGroup = 'default' | 'solid' | 'theme';

/**
 * What is drawn over the color: `picture`, an image (under a veil of the theme's color, so text
 * keeps its contrast); `none`, nothing.
 */
export type BackdropLayer = 'picture' | 'none';

/**
 * How a backdrop paints in one theme. `color` is any CSS color, a theme token (`var(--bg)`) too;
 * `image`, for the picture layer, a file of the extension (relative to the gallery page).
 */
export interface BackdropPaint {
  color: string;
  layer: BackdropLayer;
  image?: string;
}

export interface Backdrop {
  id: string;
  /** The full name, as screen readers say it ("단색 · 남색"). */
  label: string;
  /** The name shown under its swatch ("남색"). */
  name: string;
  group: BackdropGroup;
  paint: Readonly<Record<Theme, BackdropPaint>>;
}

/** The groups, in the order the menu lists them, with their names. */
export const BACKDROP_GROUPS: readonly { group: BackdropGroup; label: string }[] = [
  { group: 'default', get label() { return t('backdrop.groupDefault'); } },
  { group: 'solid', get label() { return t('backdrop.groupSolid'); } },
  { group: 'theme', get label() { return t('backdrop.groupTheme'); } },
];

/** A plain color, pale in the light theme and deep in the dark one, so text keeps its contrast. */
function solid(id: string, name: MessageKey, light: string, dark: string): Backdrop {
  return {
    id: `solid-${id}`,
    get label() {
      return t('backdrop.solidPrefix', { name: t(name) });
    },
    get name() {
      return t(name);
    },
    group: 'solid',
    paint: { light: { color: light, layer: 'none' }, dark: { color: dark, layer: 'none' } },
  };
}

/** A picture of the extension (src/gallery/backdrops), the same in both themes under their veil. */
function picture(id: string, name: MessageKey): Backdrop {
  const paint: BackdropPaint = { color: 'var(--bg)', layer: 'picture', image: `backdrops/${id}.svg` };
  return {
    id: `picture-${id}`,
    get label() {
      return t(name);
    },
    get name() {
      return t(name);
    },
    group: 'default',
    paint: { light: paint, dark: paint },
  };
}

/** Every backdrop, in the order the menu lists them within their group. */
export const BACKDROPS: readonly Backdrop[] = [
  picture('aurora', 'backdrop.aurora'),
  picture('ocean', 'backdrop.ocean'),
  picture('dusk', 'backdrop.dusk'),
  picture('nebula', 'backdrop.nebula'),
  picture('mist', 'backdrop.mist'),
  solid('theme', 'backdrop.theme', 'var(--bg)', 'var(--bg)'),
  solid('navy', 'backdrop.navy', '#e6ebf7', '#0b1229'),
  solid('violet', 'backdrop.violet', '#eee8f8', '#160f29'),
  solid('forest', 'backdrop.forest', '#e5f1ea', '#0b1a14'),
  solid('rose', 'backdrop.rose', '#f7e8ee', '#22101a'),
  solid('graphite', 'backdrop.graphite', '#eceef1', '#111317'),
];

/**
 * The backdrop shown when none was chosen (or what was kept is not one, such as 034's `default`,
 * the light ribbons, which 041 replaced with the pictures).
 */
export const DEFAULT_BACKDROP = 'picture-aurora';

/** Where this PC keeps the choice (localStorage of the gallery page). */
export const BACKDROP_KEY = 'gallery.backdrop';

export function isBackdropId(value: unknown, backdrops: readonly Backdrop[] = BACKDROPS): value is string {
  return typeof value === 'string' && backdrops.some((backdrop) => backdrop.id === value);
}

/** How backdrop `id` paints in `theme`; the default backdrop's paint for an id that is not one. */
export function paintOf(id: string, theme: Theme, backdrops: readonly Backdrop[] = BACKDROPS): BackdropPaint {
  const backdrop = backdrops.find((entry) => entry.id === id) ?? backdrops.find((entry) => entry.id === DEFAULT_BACKDROP)!;
  return backdrop.paint[theme];
}

/** The menu: each group that has backdrops, with them, in order. */
export function backdropMenu(backdrops: readonly Backdrop[] = BACKDROPS): { label: string; backdrops: Backdrop[] }[] {
  return BACKDROP_GROUPS.map(({ group, label }) => ({ label, backdrops: backdrops.filter((backdrop) => backdrop.group === group) })).filter(
    (entry) => entry.backdrops.length > 0,
  );
}

/**
 * The backdrop that shows: the one chosen on this page (kept on <html data-backdrop-choice>, so it
 * lasts for the page even when it could not be saved), else the one this PC kept, else the default.
 */
export function readBackdrop(): string {
  const chosen = document.documentElement.dataset.backdropChoice;
  if (isBackdropId(chosen)) return chosen;
  try {
    const saved = localStorage.getItem(BACKDROP_KEY);
    return isBackdropId(saved) ? saved : DEFAULT_BACKDROP;
  } catch {
    return DEFAULT_BACKDROP;
  }
}

/** Keeps `id` on this PC (for this page only, when storage is unavailable) and shows it. */
export function saveBackdrop(id: string): void {
  if (!isBackdropId(id)) return;
  document.documentElement.dataset.backdropChoice = id;
  try {
    localStorage.setItem(BACKDROP_KEY, id);
  } catch {
    // Without storage, the choice lasts until the page closes (readBackdrop reads it from <html>).
  }
  applyBackdrop(id);
}

/** Shows backdrop `id` (the saved one by default) in the theme the page shows now. */
export function applyBackdrop(id: string = readBackdrop()): void {
  const root = document.documentElement;
  const theme: Theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
  const paint = paintOf(id, theme);
  root.dataset.backdrop = isBackdropId(id) ? id : DEFAULT_BACKDROP;
  root.dataset.backdropLayer = paint.layer;
  root.style.setProperty('--backdrop-color', paint.color);
  if (paint.image) root.style.setProperty('--backdrop-image', `url("${paint.image}")`);
  else root.style.removeProperty('--backdrop-image');
}

/**
 * Shows the saved backdrop before the page is drawn (after the theme), and again when the theme
 * changes (a backdrop paints per theme) or another gallery tab changes the choice.
 */
export function startBackdrop(): void {
  applyBackdrop();
  new MutationObserver(() => applyBackdrop()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('storage', (event) => {
    // A null key: another tab cleared the storage. What another tab kept now wins.
    if (event.key !== BACKDROP_KEY && event.key !== null) return;
    delete document.documentElement.dataset.backdropChoice;
    applyBackdrop();
  });
}

/** How long after the last touch of the page its picture stops (079). */
export const REST_AFTER_MS = 10_000;

/** What counts as somebody at the page. */
const SIGNS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'dragover', 'focusin'];

/**
 * Stops the picture's drift while nobody is at the page (079): the window is not in front, a window
 * of ours is over the page (its backdrop blurs all of it), or nothing has moved for REST_AFTER_MS.
 * Drawn again, with every glass over it, at each frame of the screen, it kept a laptop busy for
 * nothing. It goes on from where it stopped (data-still only pauses the animation, gallery.css).
 */
export function restBackdrop(backdrop: HTMLElement, page: Window = window): void {
  let last = 0;
  let timer: number | undefined;
  const rest = () => {
    page.clearTimeout(timer);
    timer = undefined;
    backdrop.toggleAttribute('data-still', true);
  };
  const check = () => {
    const left = last + REST_AFTER_MS - page.performance.now();
    if (left > 0) timer = page.setTimeout(check, left);
    else rest();
  };
  const move = () => {
    if (!page.document.hasFocus()) return;
    last = page.performance.now();
    // Only the time is noted while it moves: this runs at every move of the pointer.
    if (timer !== undefined) return;
    // Not from rest while a window of ours is open: what moves behind it (the page, scrolled by the
    // wheel over the window's backdrop) is nobody at the page.
    if (page.document.querySelector('dialog:modal')) {
      rest();
      return;
    }
    backdrop.toggleAttribute('data-still', false);
    timer = page.setTimeout(check, REST_AFTER_MS);
  };
  // A sign inside a window of ours (or on its backdrop, which is the window's) is somebody at it.
  const seen = (event: Event) => ((event.target as Element | null)?.closest?.('dialog:modal') ? rest() : move());
  for (const sign of SIGNS) page.addEventListener(sign, seen, { capture: true, passive: true });
  page.addEventListener('focus', move);
  page.addEventListener('blur', rest);
  if (page.document.hasFocus()) move();
  else rest();
}
