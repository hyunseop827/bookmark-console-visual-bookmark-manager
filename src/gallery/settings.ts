// This PC's display settings (localStorage) in one table (079): the key each is kept under, whether 화면
// 설정 초기화 (reset.ts) puts it back, and how a backup (backup.ts) reads, checks and writes it. A new
// setting is a row here (one of SettingsEntry without a row does not compile, and a key in no row fails
// tests/unit/settings.test.ts) and a word in the two notes that name them (messages.ts
// reset.settingsNote, also in index.html, and backup.settingsCount).
import { BACKDROP_KEY, isBackdropId } from './backdrop';
import { FOLDER_KEY } from './folder-colors';
import { FOLDER_SHAPE_KEY } from './folder-shape';
import { FOLDER_WINDOW_KEY } from './folder-window';
import { LANGUAGE_KEY, isLanguageChoice, type LanguageChoice } from './i18n';
import { RECENT_FOLDERS_KEY } from './move-picker';
import { SHORTCUTS_KEY, SHORTCUT_HINT_KEY, parseShortcuts, type Shortcuts } from './shortcuts';
import { SORT_KEY, isSortOrder, type SortOrder } from './sort';
import { TAG_SORT_KEY, isTagOrder, type TagOrder } from './tag-index';
import { THEME_KEY, isThemeChoice, type ThemeChoice } from './theme';
import { FOLDER_VIEWS_KEY, VIEW_KEY, isView, parseFolderViews, type View } from './view';

/** This PC's display settings that are saved (each left out when it is not). */
export interface SettingsEntry {
  theme?: ThemeChoice;
  backdrop?: string;
  view?: View;
  /** The folders' own views (065), by folder key. */
  folderViews?: Record<string, View>;
  sort?: SortOrder;
  /** The tag view's order (078). */
  tagSort?: TagOrder;
  shortcuts?: Shortcuts;
  language?: LanguageChoice;
}

/** What a backup's setting is written with: this PC's folders by folder key, and the folders' own views it keeps. */
interface Here {
  idsByKey: ReadonlyMap<string, readonly string[]>;
  views: ReadonlyMap<string, View>;
}

export interface Setting<T> {
  /** Where this PC keeps it. */
  key: string;
  /** Whether 화면 설정 초기화 puts it back (모두 초기화 empties localStorage whole). */
  reset: boolean;
  /** Its value from what is kept (`text`), none when it is not kept or cannot be read; `keyOf`: the key of a folder id. */
  read(text: string | null, keyOf: (id: string) => string | undefined): T | undefined;
  /** Its value from a backup file's; `skip` counts each part that breaks the rules it is kept by, left out. */
  parse(value: unknown, skip: () => void): T | undefined;
  /** What to keep for a backup's value, none when there is nothing to keep; `skip` counts each part with no place here. */
  write(value: T, here: Here, skip: () => void): string | undefined;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A setting kept as the word chosen. */
function choice<T extends string>(key: string, is: (value: unknown) => value is T, reset = true): Setting<T> {
  return {
    key,
    reset,
    read: (text) => (is(text) ? text : undefined),
    parse(value, skip) {
      if (is(value)) return value;
      skip();
      return undefined;
    },
    write: (value) => value,
  };
}

/** The folders' own views: kept by folder id, which differs on every PC, so a backup has them by folder key. */
const folderViews: Setting<Record<string, View>> = {
  key: FOLDER_VIEWS_KEY,
  reset: true,
  read(text, keyOf) {
    const views: Record<string, View> = {};
    for (const [id, view] of parseFolderViews(text)) {
      const key = keyOf(id);
      if (key !== undefined && !(key in views)) views[key] = view;
    }
    return Object.keys(views).length > 0 ? views : undefined;
  },
  parse(value, skip) {
    if (!isRecord(value)) {
      skip();
      return undefined;
    }
    const views: [string, View][] = [];
    for (const [key, view] of Object.entries(value)) {
      if (FOLDER_KEY.test(key) && isView(view)) views.push([key, view]);
      else skip();
    }
    return views.length > 0 ? Object.fromEntries(views) : undefined;
  },
  // To every folder with the key, added to the views kept.
  write(value, { idsByKey, views }, skip) {
    const next = new Map(views);
    for (const [key, view] of Object.entries(value)) {
      const ids = idsByKey.get(key) ?? [];
      if (ids.length === 0) skip();
      for (const id of ids) next.set(id, view);
    }
    return next.size > 0 ? JSON.stringify(Object.fromEntries(next)) : undefined;
  },
};

const shortcuts: Setting<Shortcuts> = {
  key: SHORTCUTS_KEY,
  reset: true,
  read: (text) => (text === null ? undefined : parseShortcuts(text)),
  parse(value, skip) {
    if (isRecord(value)) return parseShortcuts(JSON.stringify(value));
    skip();
    return undefined;
  },
  write: (value) => JSON.stringify(value),
};

/** Each setting of SettingsEntry, in the order a backup file has them. */
export const SETTINGS: { readonly [K in keyof Required<SettingsEntry>]: Setting<NonNullable<SettingsEntry[K]>> } = {
  theme: choice(THEME_KEY, isThemeChoice),
  backdrop: choice(BACKDROP_KEY, isBackdropId),
  view: choice(VIEW_KEY, isView),
  folderViews,
  sort: choice(SORT_KEY, isSortOrder),
  tagSort: choice(TAG_SORT_KEY, isTagOrder),
  shortcuts,
  // Not put back with the others (066): 모두 초기화 does.
  language: choice(LANGUAGE_KEY, isLanguageChoice, false),
};

/** The same, name by name, for what goes through all of them. */
export const SETTINGS_ROWS = Object.entries<Setting<unknown>>(SETTINGS) as readonly [keyof SettingsEntry, Setting<unknown>][];

/** What else this PC keeps in localStorage, in no backup, and whether 화면 설정 초기화 takes it away. */
export const OTHER_KEYS: readonly { key: string; reset: boolean }[] = [
  // The folder window's place and size, on this PC's screen.
  { key: FOLDER_WINDOW_KEY, reset: true },
  // The one shape of every folder, from 064 to 068: no longer read.
  { key: FOLDER_SHAPE_KEY, reset: true },
  // What the page keeps for itself.
  { key: RECENT_FOLDERS_KEY, reset: false },
  { key: SHORTCUT_HINT_KEY, reset: false },
];
