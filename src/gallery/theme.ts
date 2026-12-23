// The theme: 라이트 or 다크, chosen in the palette and kept on this PC (042: no longer following the
// system's appearance). The chosen theme shows as <html data-theme="light|dark">, which the style
// sheet colors by. Its names are the keys of their words, not the words (080): theme-boot.ts loads this in
// the head of the page, before anything is drawn, and has no use for every word of the page.
import type { MessageKey } from './messages';

export type ThemeChoice = 'light' | 'dark';

/** The choices, in the order the palette lists them, with the keys of their names. */
export const THEME_CHOICES: readonly { value: ThemeChoice; name: MessageKey }[] = [
  { value: 'light', name: 'theme.light' },
  { value: 'dark', name: 'theme.dark' },
];

/** The theme shown when none was chosen, or what is kept is not a choice (030's 시스템 too). */
export const DEFAULT_THEME: ThemeChoice = 'dark';

/** Where this PC keeps the choice (localStorage of the gallery page). */
export const THEME_KEY = 'gallery.theme';

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return THEME_CHOICES.some((choice) => choice.value === value);
}

/**
 * The choice that shows: the one made on this page (kept on <html data-theme-choice>, which the
 * head script and the gallery script share, so it lasts for the page even when it could not be
 * saved), else the one this PC kept; 다크 when there is none, or what is kept is not a choice.
 */
export function readTheme(): ThemeChoice {
  const chosen = document.documentElement.dataset.themeChoice;
  if (isThemeChoice(chosen)) return chosen;
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return isThemeChoice(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

/** Keeps `choice` on this PC (for this page only, when storage is unavailable) and shows it. */
export function saveTheme(choice: ThemeChoice): void {
  document.documentElement.dataset.themeChoice = choice;
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Without storage, the choice lasts until the page closes (readTheme reads it from <html>).
  }
  applyTheme(choice);
}

/** Shows `choice` (the saved one by default) on the page. */
function applyTheme(choice: ThemeChoice = readTheme()): void {
  document.documentElement.dataset.theme = choice;
}

/** Shows the saved theme before the page is drawn, and again when another gallery tab changes it. */
export function startTheme(): void {
  applyTheme();
  window.addEventListener('storage', (event) => {
    // A null key: another tab cleared the storage. What another tab kept now wins over the
    // choice made here.
    if (event.key !== THEME_KEY && event.key !== null) return;
    delete document.documentElement.dataset.themeChoice;
    applyTheme();
  });
}
