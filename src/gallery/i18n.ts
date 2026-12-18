// The language of the gallery page (053): 한국어 or English, as the browser's language at first
// (자동), or as chosen in the settings and kept on this PC. Every word the page shows comes from
// MESSAGES through t(); the static page marks its words with data-i18n attributes (applyI18n).
// The extension's own name and the toolbar title follow Chrome's language through _locales
// (manifest); the right-click menus too, made with t() by the service worker, again at each start of
// Chrome (menus.ts). In English, numbers, dates and times are written as in the English Chrome is
// set to (079).
import { MESSAGES, type MessageKey } from './messages';

type Lang = 'ko' | 'en';
export type LanguageChoice = 'auto' | Lang;

/** The choices, in the order the settings list them (each in its own language). */
export const LANGUAGE_CHOICES: readonly { value: LanguageChoice; label: string }[] = [
  {
    value: 'auto',
    get label() {
      return t('language.auto');
    },
  },
  {
    value: 'ko',
    get label() {
      return t('language.ko');
    },
  },
  {
    value: 'en',
    get label() {
      return t('language.en');
    },
  },
];

/** Where this PC keeps the choice (localStorage of the gallery page). */
export const LANGUAGE_KEY = 'gallery.language';

export function isLanguageChoice(value: unknown): value is LanguageChoice {
  return LANGUAGE_CHOICES.some((choice) => choice.value === value);
}

/** The choice kept on this PC; 자동 when there is none, it is not a choice ("EN", "fr"), or storage cannot be read. */
export function readLanguageChoice(): LanguageChoice {
  try {
    const saved = globalThis.localStorage?.getItem(LANGUAGE_KEY);
    return isLanguageChoice(saved) ? saved : 'auto';
  } catch {
    return 'auto';
  }
}

/** Keeps `choice` on this PC (the page is drawn again in it by the caller). */
export function saveLanguageChoice(choice: LanguageChoice): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, choice);
  } catch {
    // Without storage the choice is not kept: the page opens again in the language it had.
  }
}

/** The language for `choice`: Korean for a Korean `browserLanguage` (자동), else English. */
export function languageFor(choice: LanguageChoice, browserLanguage: string | undefined): Lang {
  if (choice !== 'auto') return choice;
  return (browserLanguage ?? 'ko').toLowerCase().startsWith('ko') ? 'ko' : 'en';
}

/** Chrome's language where the page runs (Korean outside a browser, as in unit tests). */
function browserLanguage(): string | undefined {
  const chromeApi = (globalThis as { chrome?: { i18n?: { getUILanguage?: () => string } } }).chrome;
  return chromeApi?.i18n?.getUILanguage?.();
}

/** Chrome's language, read once: it changes only with a restart of Chrome. */
const uiLanguage = browserLanguage();

let current: Lang = languageFor(readLanguageChoice(), uiLanguage);

/**
 * Sets the language t() and locale() use from now on: for the unit tests, which check the English
 * words. The page never calls it: a language chosen in the settings or the welcome is kept, and the
 * page opens again in it.
 */
export function setLang(next: Lang): void {
  current = next;
}

/**
 * The locale numbers and dates are written in for `language`: in English, the English Chrome itself is
 * set to (British: 19:05, the day before the month), else American (079).
 */
export function localeFor(language: Lang, browser: string | undefined): string {
  if (language === 'ko') return 'ko-KR';
  if (!browser?.toLowerCase().startsWith('en')) return 'en-US';
  try {
    // Written as Intl takes it; one it cannot read would stop the clock, and the page with it.
    return Intl.getCanonicalLocales(browser)[0] ?? 'en-US';
  } catch {
    return 'en-US';
  }
}

/** The locale numbers and dates are written in. */
export function locale(): string {
  return localeFor(current, uiLanguage);
}

/** A number written for the page's language (1,234). */
export function num(value: number): string {
  return value.toLocaleString(locale());
}

/**
 * The words of `key` in the page's language, with `{name}` parts filled from `vars` (English has its
 * own words for one: `{n}` of 1).
 */
export function t(key: MessageKey, vars: Record<string, string | number> = {}): string {
  const message: { ko: string; en: string; enOne?: string } = MESSAGES[key];
  const text = current === 'en' && message.enOne !== undefined && String(vars.n) === '1' ? message.enOne : message[current];
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

/**
 * Puts the page's words in its language: `data-i18n` (the text), `data-i18n-html` (text with
 * markup, from MESSAGES only), and `data-i18n-attr` ("aria-label:key;placeholder:key").
 */
export function applyI18n(root: ParentNode = document): void {
  for (const element of root.querySelectorAll<HTMLElement>('[data-i18n]')) element.textContent = t(element.dataset.i18n as MessageKey);
  for (const element of root.querySelectorAll<HTMLElement>('[data-i18n-html]')) element.innerHTML = t(element.dataset.i18nHtml as MessageKey);
  for (const element of root.querySelectorAll<HTMLElement>('[data-i18n-attr]')) {
    for (const pair of (element.dataset.i18nAttr ?? '').split(';')) {
      const [attribute, key] = pair.split(':').map((part) => part.trim());
      if (attribute && key) element.setAttribute(attribute, t(key as MessageKey));
    }
  }
  if (root === document) {
    document.documentElement.lang = current;
    document.title = t('app.title');
  }
}
