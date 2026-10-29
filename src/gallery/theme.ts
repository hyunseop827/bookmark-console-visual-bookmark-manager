// The theme: 시스템 (following Chrome's appearance setting, which pages see as
// prefers-color-scheme), 라이트 or 다크, chosen in the gallery's header and kept on this PC. The
// chosen theme shows as <html data-theme="light|dark">, which the style sheet colors by.

export type ThemeChoice = 'system' | 'light' | 'dark';

/** The choices, in the order the menu lists them. */
export const THEME_CHOICES: readonly { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: '시스템 테마' },
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
];

/** Where this PC keeps the choice (localStorage of the gallery page). */
export const THEME_KEY = 'gallery.theme';

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return THEME_CHOICES.some((choice) => choice.value === value);
}

/**
 * The choice that shows: the one made on this page (kept on <html data-theme-choice>, which the
 * head script and the gallery script share, so it lasts for the page even when it could not be
 * saved), else the one this PC kept; 시스템 when there is none, or what is kept is not a choice.
 */
export function readTheme(): ThemeChoice {
  const chosen = document.documentElement.dataset.themeChoice;
  if (isThemeChoice(chosen)) return chosen;
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return isThemeChoice(saved) ? saved : 'system';
  } catch {
    return 'system';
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

/** The theme `choice` shows now: 시스템 follows the system's light or dark. */
export function resolveTheme(choice: ThemeChoice, systemDark: boolean): 'light' | 'dark' {
  return choice === 'system' ? (systemDark ? 'dark' : 'light') : choice;
}

const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

/** Shows `choice` (the saved one by default) on the page. */
export function applyTheme(choice: ThemeChoice = readTheme()): void {
  document.documentElement.dataset.theme = resolveTheme(choice, systemDark());
}

/**
 * Shows the saved theme before the page is drawn, and again when the system's appearance changes
 * or another gallery tab changes the choice.
 */
export function startTheme(): void {
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
  window.addEventListener('storage', (event) => {
    // A null key: another tab cleared the storage. What another tab kept now wins over the
    // choice made here.
    if (event.key !== THEME_KEY && event.key !== null) return;
    delete document.documentElement.dataset.themeChoice;
    applyTheme();
  });
}
