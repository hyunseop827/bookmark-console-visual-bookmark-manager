// The backdrop behind the gallery, chosen in the header and kept on this PC, apart from the color
// theme (theme.ts). Every backdrop says how it paints in each theme, light and dark: a color and a
// layer drawn over it. So the default backdrop (glows and light ribbons), plain colors and, later,
// backdrops made for a theme all fit the same shape: adding one is adding an entry to BACKDROPS
// (and, for a new layer, its rules in the style sheet).
// The backdrop shows as <html data-backdrop="id" data-backdrop-layer="layer"> and the
// --backdrop-color property, which the style sheet paints `.backdrop` by.

export type Theme = 'light' | 'dark';

/** Kinds of backdrop, which the menu groups them by. */
export type BackdropGroup = 'default' | 'solid' | 'theme';

/** What is drawn over the color: `ribbon`, the glows and light ribbons; `none`, nothing. */
export type BackdropLayer = 'ribbon' | 'none';

/** How a backdrop paints in one theme. `color` is any CSS color, a theme token (`var(--bg)`) too. */
export interface BackdropPaint {
  color: string;
  layer: BackdropLayer;
}

export interface Backdrop {
  id: string;
  label: string;
  group: BackdropGroup;
  paint: Readonly<Record<Theme, BackdropPaint>>;
}

/** The groups, in the order the menu lists them, with their names. */
export const BACKDROP_GROUPS: readonly { group: BackdropGroup; label: string }[] = [
  { group: 'default', label: '기본' },
  { group: 'solid', label: '단색' },
  { group: 'theme', label: '테마' },
];

/** A plain color, pale in the light theme and deep in the dark one, so text keeps its contrast. */
function solid(id: string, label: string, light: string, dark: string): Backdrop {
  return { id: `solid-${id}`, label: `단색 · ${label}`, group: 'solid', paint: { light: { color: light, layer: 'none' }, dark: { color: dark, layer: 'none' } } };
}

/** Every backdrop, in the order the menu lists them within their group. */
export const BACKDROPS: readonly Backdrop[] = [
  {
    id: 'default',
    label: '기본 배경',
    group: 'default',
    paint: { light: { color: 'var(--bg)', layer: 'ribbon' }, dark: { color: 'var(--bg)', layer: 'ribbon' } },
  },
  solid('theme', '테마 색', 'var(--bg)', 'var(--bg)'),
  solid('navy', '남색', '#e6ebf7', '#0b1229'),
  solid('violet', '보라', '#eee8f8', '#160f29'),
  solid('forest', '숲', '#e5f1ea', '#0b1a14'),
  solid('rose', '장미', '#f7e8ee', '#22101a'),
  solid('graphite', '먹색', '#eceef1', '#111317'),
];

/** The backdrop shown when none was chosen (or what was kept is not one). */
export const DEFAULT_BACKDROP = 'default';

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
