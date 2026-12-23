// Keyboard shortcuts of the gallery page: which key runs which action, changeable in the shortcuts
// window (opened from the settings, 051, or by its own shortcut, ? at first) and kept on this PC.
// The functions here only decide; the gallery runs the actions.
import { t } from './i18n';

export type ShortcutAction = 'search' | 'palette' | 'view' | 'newFolder' | 'help';

/** The actions, in the order the window lists them, with their names (long, and short for the key guide) and first keys. */
export const SHORTCUT_ACTIONS: readonly { action: ShortcutAction; label: string; legend: string; key: string }[] = [
  { action: 'search', get label() { return t('shortcut.search'); }, get legend() { return t('shortcut.searchLegend'); }, key: '/' },
  { action: 'palette', get label() { return t('shortcut.palette'); }, get legend() { return t('shortcut.paletteLegend'); }, key: 'T' },
  { action: 'view', get label() { return t('shortcut.view'); }, get legend() { return t('shortcut.viewLegend'); }, key: 'V' },
  { action: 'newFolder', get label() { return t('shortcut.newFolder'); }, get legend() { return t('shortcut.newFolderLegend'); }, key: 'N' },
  { action: 'help', get label() { return t('shortcut.help'); }, get legend() { return t('shortcut.helpLegend'); }, key: '?' },
];

/** Keys that keep their own job (moving, opening, closing, typing) and cannot be shortcuts, alone or with modifiers. */
export const FIXED_KEYS: readonly { keys: string; label: string }[] = [
  { keys: '← → ↑ ↓ · Home · End', get label() { return t('fixed.move'); } },
  { keys: 'Enter', get label() { return t('fixed.open'); } },
  { keys: 'Esc', get label() { return t('fixed.close'); } },
  { keys: 'Tab', get label() { return t('fixed.tab'); } },
  { keys: 'F2 · Delete', get label() { return t('fixed.edit'); } },
  { keys: '⌘Z · Ctrl+Z', get label() { return t('fixed.undo'); } },
  { keys: 'Shift+F10', get label() { return t('fixed.dock'); } },
  { keys: 'Space · Backspace · PageUp · PageDown', get label() { return t('fixed.press'); } },
];

/** Where this PC keeps the keys (localStorage of the gallery page). */
export const SHORTCUTS_KEY = 'gallery.shortcuts';
/** Where this PC keeps that the hint offering a key to open the gallery was shown (049). */
export const SHORTCUT_HINT_KEY = 'gallery.shortcutHint';

/** Each action's key; '' when it has none. */
export type Shortcuts = Record<ShortcutAction, string>;

export function defaultShortcuts(): Shortcuts {
  return Object.fromEntries(SHORTCUT_ACTIONS.map(({ action, key }) => [action, key])) as Shortcuts;
}

const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock', 'Fn', 'OS']);
/** The names of the keys that undo the last change (080, undo.ts): with ⌘ on a Mac, Ctrl elsewhere. */
const UNDO_KEYS = new Set(['Cmd+Z', 'Ctrl+Z']);
const RESERVED = new Set(['Escape', 'Tab', 'Enter', 'Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Backspace', 'Delete', 'PageUp', 'PageDown', 'F2', 'F10', 'ContextMenu']);

/**
 * The name of a key press as shortcuts store it: Ctrl, Alt and Cmd (Meta) first, then the key; a
 * letter in upper case. Shift is named only with keys whose character it does not change (F1,
 * Shift+F1); a shifted character is that character (? rather than Shift+/). A letter key (A to Z)
 * that types a letter of another script (Korean input ㅅ) or, with Option/Alt, anything else (˚, or
 * a dead key) is named by its letter (T, Alt+K, Alt+E), so the shortcuts work whatever the input
 * language. Other characters stay what they are (? on any layout). Undefined for a press of a
 * modifier alone, a dead key elsewhere, or while an input method is composing.
 */
export function keyName(event: {
  key: string;
  code?: string;
  ctrlKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  isComposing?: boolean;
}): string | undefined {
  if (event.isComposing || MODIFIER_KEYS.has(event.key) || event.key === 'Unidentified' || event.key === 'Process') return undefined;
  const letter = /^Key([A-Z])$/.exec(event.code ?? '')?.[1];
  const latin = /^[a-z]$/i.test(event.key);
  const otherScript = /^\p{L}$/u.test(event.key) && !latin;
  const byLetter = letter !== undefined && !latin && (event.key === 'Dead' || otherScript || (event.altKey && [...event.key].length === 1));
  if (event.key === 'Dead' && !byLetter) return undefined;
  const typed = byLetter ? letter : event.key;
  // Any blank (a space, or the no-break space of Option+Space) is Space; a named key keeps its
  // name; anything typed is in upper case.
  const key = /^\s+$/u.test(typed) ? 'Space' : NAMED_KEY.test(typed) ? typed : typed.toUpperCase();
  const parts = [event.ctrlKey && 'Ctrl', event.altKey && 'Alt', event.metaKey && 'Cmd', event.shiftKey && NAMED_KEY.test(key) && 'Shift'];
  return [...parts.filter(Boolean), key].join('+');
}

/** The shape of a named key (F2, Space, PageUp...): a capital, then letters or digits. */
const NAMED_KEY = /^[A-Z][A-Za-z0-9]+$/;
/** Key values that are not keys of their own: never part of a name. */
const NOT_KEYS = new Set([...MODIFIER_KEYS, 'Dead', 'Process', 'Unidentified']);

/**
 * True for a key that keeps its own job (FIXED_KEYS), with any modifiers: Ctrl or Cmd with Enter
 * opens a link in a new tab, Alt with an arrow goes back, and so on. Z only with Ctrl or Cmd (080).
 */
export function isReserved(name: string): boolean {
  return UNDO_KEYS.has(name) || RESERVED.has(name.replace(/^((Ctrl|Alt|Cmd|Shift)\+)+/, ''));
}

/** True for a press of Ctrl+Z or ⌘Z (080), not with Shift: that is redo elsewhere, which there is none of here. */
export function isUndoKey(event: Parameters<typeof keyName>[0]): boolean {
  const name = keyName(event);
  return name !== undefined && UNDO_KEYS.has(name) && !event.shiftKey;
}

/**
 * True for a name of the shape keyName gives: Ctrl, Alt, Cmd in that order, then Shift only before
 * a key of the named shape (F2, Space, PageUp), then the key: of the named shape, or typed text in
 * upper case (T, ?, ㅅ, क्ष, ԵՒ); never blank, and never a modifier, Dead or Process.
 */
function isKeyName(name: string): boolean {
  const match = /^(Ctrl\+)?(Alt\+)?(Cmd\+)?(Shift\+)?(.+)$/su.exec(name);
  if (!match) return false;
  const shift = match[4];
  const key = match[5]!;
  if (NOT_KEYS.has(key) || /\s/u.test(key)) return false;
  if (NAMED_KEY.test(key)) return true;
  return shift === undefined && key === key.toUpperCase();
}

/** Shows a key name: `Ctrl+K`, `/`, `Space`... ('' shows as 없음). */
export function showKey(name: string): string {
  return name === '' ? t('common.none') : name.replace('Cmd', '⌘');
}

/**
 * The keys this PC keeps, from what is stored: every action known, keys kept only when they are
 * strings, not reserved and not taken by an action before them (else no key); an action missing
 * from what is stored gets its first key, unless that is taken. Anything unreadable gives the first keys.
 */
export function parseShortcuts(saved: string | null): Shortcuts {
  const shortcuts = defaultShortcuts();
  if (saved === null) return shortcuts;
  let stored: unknown;
  try {
    stored = JSON.parse(saved);
  } catch {
    return shortcuts;
  }
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return shortcuts;
  const taken = new Set<string>();
  const result = {} as Shortcuts;
  for (const { action, key } of SHORTCUT_ACTIONS) {
    const value = (stored as Record<string, unknown>)[action];
    // Kept: a key name as keyName writes it; missing: the first key; anything else: no key.
    let wanted = !Object.hasOwn(stored, action) ? key : typeof value === 'string' && isKeyName(value) ? value : '';
    if (wanted !== '' && (isReserved(wanted) || taken.has(wanted))) wanted = '';
    if (wanted !== '') taken.add(wanted);
    result[action] = wanted;
  }
  return result;
}

/** The keys kept on this PC (the first keys without storage). */
export function readShortcuts(): Shortcuts {
  try {
    return parseShortcuts(localStorage.getItem(SHORTCUTS_KEY));
  } catch {
    return defaultShortcuts();
  }
}

/** Keeps `shortcuts` on this PC (for this page only, when storage is unavailable). */
export function saveShortcuts(shortcuts: Shortcuts): void {
  try {
    localStorage.setItem(SHORTCUTS_KEY, JSON.stringify(shortcuts));
  } catch {
    // Without storage, the keys last until the page closes.
  }
}

/**
 * Gives `action` the key `name` ('' to take its key away): the new keys, or why not (a reserved key,
 * or one another action has).
 */
export function assignKey(shortcuts: Shortcuts, action: ShortcutAction, name: string): { ok: true; shortcuts: Shortcuts } | { ok: false; reason: string } {
  if (name !== '' && isReserved(name)) return { ok: false, reason: t('shortcut.reserved', { key: showKey(name) }) };
  const other = SHORTCUT_ACTIONS.find((entry) => entry.action !== action && name !== '' && shortcuts[entry.action] === name);
  if (other) return { ok: false, reason: t('shortcut.taken', { key: showKey(name), action: other.label }) };
  return { ok: true, shortcuts: { ...shortcuts, [action]: name } };
}

/** The action of the key `name`, if any. */
export function actionOf(shortcuts: Shortcuts, name: string): ShortcutAction | undefined {
  if (name === '') return undefined;
  return SHORTCUT_ACTIONS.find(({ action }) => shortcuts[action] === name)?.action;
}
