// Backup (073): what this extension keeps, in one JSON file the user saves and opens again later, on
// this PC or another. Five parts, each chosen or not (all at first): the tags, the bookmarks' chosen
// thumbnails and the folders' colors, shapes and looks (storage.sync), the photos (IndexedDB) and this
// PC's display settings (localStorage). Not the bookmarks themselves (Chrome's, synced by it), nor the
// caches or what the page keeps for itself (the folder windows' place, recent folders, records).
//
// The file: { app: "bookmark-gallery", kind: "backup", version: 1, exportedAt, extensionVersion, ... }
//   tags:       { <url key>: [tag, ...] }
//   thumbnails: { <url key>: { url } | { text?, color? } }
//   folders:    { <folder key>: { color?, shape?, text? | url? } }
//   photos:     { bookmarks: { <url key>: data URL }, folders: { <folder key>: data URL } }
//   settings:   { theme?, backdrop?, view?, folderViews?: { <folder key>: view }, sort?, tagSort?, shortcuts?, language? }
// A part is in the file when its name is, with an object (a part that is not one is taken as not in it).
// Folders' photos and own views are kept on this PC by folder
// id, which differs on every PC: the file has them by folder key (folder-colors.ts, as colors), so they
// find the folder of the same name in the same place on any PC. Importing a part puts what the file has
// for each key (url key, folder key, setting) in place of what is kept for it, and leaves the keys the
// file does not have as they are.
import {
  CHUNK_KEY,
  MANIFEST_KEY,
  MAX_ITEMS,
  QUOTA_BYTES,
  QUOTA_BYTES_PER_ITEM,
  assemble,
  chunkSlots,
  decodeMetadata,
  encodeMetadata,
  toItems,
} from '../storage/codec';
import { normalizeTags } from '../storage/metadata-store';
import { TAG_ITEMS_RESERVED } from '../storage/quota';
import { normalizeLook, normalizeThumbnailUrl, storedChoice, toStored } from '../storage/thumbnail-store';
import { FOLDER_COLORS_ITEM, FOLDER_SHAPES_ITEM, parseFolderValues } from '../storage/folder-color-store';
import { storedFolderLook } from '../storage/folder-look-store';
import { BACKDROP_KEY, isBackdropId } from './backdrop';
import { isFolderColor, type FolderColor } from './folder-colors';
import { isFolderShape, isRetiredFolderShape, type FolderShape } from './folder-shape';
import { LANGUAGE_KEY, isLanguageChoice, type LanguageChoice } from './i18n';
import { SHORTCUTS_KEY, parseShortcuts, type Shortcuts } from './shortcuts';
import { SORT_KEY, isSortOrder, type SortOrder } from './sort';
import { TAG_SORT_KEY, isTagOrder, type TagOrder } from './tag-index';
import { THEME_KEY, isThemeChoice, type ThemeChoice } from './theme';
import { FOLDER_VIEWS_KEY, VIEW_KEY, isView, parseFolderViews, type View } from './view';

export type BackupPart = 'tags' | 'thumbnails' | 'folders' | 'photos' | 'settings';
/** The parts, in the order the windows list them. */
export const BACKUP_PARTS: readonly BackupPart[] = ['tags', 'thumbnails', 'folders', 'photos', 'settings'];

export function isBackupPart(value: unknown): value is BackupPart {
  return BACKUP_PARTS.includes(value as BackupPart);
}

export const BACKUP_APP = 'bookmark-gallery';
export const BACKUP_KIND = 'backup';
export const BACKUP_VERSION = 1;
/** Where the page notes, just before opening again after an import, how many were skipped (sessionStorage). */
export const IMPORT_DONE_KEY = 'gallery.importDone';
/** How this PC keeps a folder's photo (photo-store.ts): "f:<its id>". */
export const FOLDER_PHOTO_PREFIX = 'f:';

/** A bookmark's metadata key (url-key.ts): 8 base64url characters. */
const URL_KEY = /^[A-Za-z0-9_-]{8}$/;
/** A folder's key (folder-colors.ts folderKey): 8 hex digits. */
const FOLDER_KEY = /^[0-9a-f]{8}$/;
const THUMBNAIL_PREFIX = 'th.';
const FOLDER_LOOK_PREFIX = 'fl.';
/** A photo in the file: an image, in base64. */
const DATA_URL = /^data:(image\/[A-Za-z0-9.+-]+);base64,([A-Za-z0-9+/]*={0,2})$/;

/** A bookmark's chosen thumbnail: the address of an image, or a look (063: text and color). */
export type ThumbnailEntry = { url: string } | { text?: string; color?: FolderColor };

/** What a folder has: its color (057), shape (067), and text or image address (064). */
export interface FolderEntry {
  color?: FolderColor;
  shape?: FolderShape;
  text?: string;
  url?: string;
}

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

/** Photos as data URLs: bookmarks' by url key, folders' by folder key. */
export interface PhotoEntries {
  bookmarks: Map<string, string>;
  folders: Map<string, string>;
}

/** What a backup holds, part by part (a part left out is not in it). */
export interface BackupData {
  tags?: Map<string, string[]>;
  thumbnails?: Map<string, ThumbnailEntry>;
  folders?: Map<string, FolderEntry>;
  photos?: PhotoEntries;
  settings?: SettingsEntry;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The tags kept in storage.sync (`items`: all it holds), or why they cannot be read now. */
export function readTags(items: Record<string, unknown>): Map<string, string[]> | 'unreadable' | 'incomplete' {
  const assembled = assemble(items);
  if (assembled.state === 'empty') return new Map();
  if (assembled.state === 'incomplete') return 'incomplete';
  if (assembled.state === 'invalid') return 'unreadable';
  try {
    const tags = new Map<string, string[]>();
    for (const [key, list] of decodeMetadata(assembled.text).tags) {
      const kept = normalizeTags(list);
      if (kept.length > 0) tags.set(key, kept);
    }
    return tags;
  } catch {
    return 'unreadable';
  }
}

/** The bookmarks' chosen thumbnails kept in storage.sync, as this version reads them. */
export function readThumbnails(items: Record<string, unknown>): Map<string, ThumbnailEntry> {
  const thumbnails = new Map<string, ThumbnailEntry>();
  for (const [item, value] of Object.entries(items)) {
    if (!item.startsWith(THUMBNAIL_PREFIX)) continue;
    const key = item.slice(THUMBNAIL_PREFIX.length);
    const choice = URL_KEY.test(key) ? storedChoice(value) : undefined;
    if (choice === undefined) continue;
    thumbnails.set(key, typeof choice === 'string' ? { url: choice } : { ...choice });
  }
  return thumbnails;
}

/** The folders' colors, shapes and looks kept in storage.sync, by folder key. */
export function readFolders(items: Record<string, unknown>): Map<string, FolderEntry> {
  const folders = new Map<string, FolderEntry>();
  const entry = (key: string): FolderEntry => {
    let found = folders.get(key);
    if (found === undefined) folders.set(key, (found = {}));
    return found;
  };
  for (const [key, color] of parseFolderValues(items[FOLDER_COLORS_ITEM], isFolderColor)) entry(key).color = color;
  for (const [key, shape] of parseFolderValues(items[FOLDER_SHAPES_ITEM], isFolderShape)) entry(key).shape = shape;
  for (const [item, value] of Object.entries(items)) {
    if (!item.startsWith(FOLDER_LOOK_PREFIX)) continue;
    const key = item.slice(FOLDER_LOOK_PREFIX.length);
    const look = FOLDER_KEY.test(key) ? storedFolderLook(value) : undefined;
    if (look?.url !== undefined) entry(key).url = look.url;
    else if (look?.text !== undefined) entry(key).text = look.text;
  }
  return folders;
}

/**
 * The display settings this PC keeps (`read`: the page's localStorage), only those saved and readable;
 * the folders' own views by folder key (`keyOf`: the key of a folder id, none for a folder not here).
 */
export function readSettings(read: (item: string) => string | null, keyOf: (id: string) => string | undefined): SettingsEntry {
  const settings: SettingsEntry = {};
  const theme = read(THEME_KEY);
  if (isThemeChoice(theme)) settings.theme = theme;
  const backdrop = read(BACKDROP_KEY);
  if (isBackdropId(backdrop)) settings.backdrop = backdrop;
  const view = read(VIEW_KEY);
  if (isView(view)) settings.view = view;
  const views: Record<string, View> = {};
  for (const [id, folderView] of parseFolderViews(read(FOLDER_VIEWS_KEY))) {
    const key = keyOf(id);
    if (key !== undefined && !(key in views)) views[key] = folderView;
  }
  if (Object.keys(views).length > 0) settings.folderViews = views;
  const sort = read(SORT_KEY);
  if (isSortOrder(sort)) settings.sort = sort;
  const tagSort = read(TAG_SORT_KEY);
  if (isTagOrder(tagSort)) settings.tagSort = tagSort;
  const shortcuts = read(SHORTCUTS_KEY);
  if (shortcuts !== null) settings.shortcuts = parseShortcuts(shortcuts);
  const language = read(LANGUAGE_KEY);
  if (isLanguageChoice(language)) settings.language = language;
  return settings;
}

/** How many settings `settings` has. */
function settingsCount(settings: SettingsEntry | undefined): number {
  return settings === undefined ? 0 : Object.values(settings).filter((value) => value !== undefined).length;
}

/** How many of each part `data` holds: bookmarks, folders, photos, settings. */
export function partCounts(data: BackupData): Record<BackupPart, number> {
  return {
    tags: data.tags?.size ?? 0,
    thumbnails: data.thumbnails?.size ?? 0,
    folders: data.folders?.size ?? 0,
    photos: (data.photos?.bookmarks.size ?? 0) + (data.photos?.folders.size ?? 0),
    settings: settingsCount(data.settings),
  };
}

/** The file's text for `parts` of `data`. */
export function backupText(data: BackupData, parts: ReadonlySet<BackupPart>, meta: { exportedAt: string; extensionVersion: string }): string {
  const file: Record<string, unknown> = {
    app: BACKUP_APP,
    kind: BACKUP_KIND,
    version: BACKUP_VERSION,
    exportedAt: meta.exportedAt,
    extensionVersion: meta.extensionVersion,
  };
  if (parts.has('tags')) file.tags = Object.fromEntries(data.tags ?? []);
  if (parts.has('thumbnails')) file.thumbnails = Object.fromEntries(data.thumbnails ?? []);
  if (parts.has('folders')) file.folders = Object.fromEntries(data.folders ?? []);
  if (parts.has('photos')) {
    file.photos = { bookmarks: Object.fromEntries(data.photos?.bookmarks ?? []), folders: Object.fromEntries(data.photos?.folders ?? []) };
  }
  if (parts.has('settings')) file.settings = { ...data.settings };
  return JSON.stringify(file);
}

/**
 * The file's name, with the day and time it was made (on this PC's clock). The extension's name in it
 * (075); the `app` mark inside stays, as files made before read by it.
 */
export function backupFileName(date: Date): string {
  const two = (value: number) => String(value).padStart(2, '0');
  const day = `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}`;
  return `bookmark-console-backup-${day}-${two(date.getHours())}${two(date.getMinutes())}.json`;
}

/** A backup read from a file. */
export interface ParsedBackup {
  data: BackupData;
  /** When it was made, if the file says. */
  exportedAt?: Date;
  /** Entries of each part left out: their key or value breaks the rules they are kept by. */
  skipped: Record<BackupPart, number>;
}

export type BackupReadResult = { ok: true; backup: ParsedBackup } | { ok: false; reason: 'notBackup' | 'newer' };

/**
 * Reads a backup file's text. Not a backup (not JSON, not this extension's) or from a newer version:
 * not ok. A part is read when its value is an object (else it is taken as not in the file; so are the
 * photos' two groups, as empty). Each entry is checked by the rules it is kept by (url keys, folder
 * keys, tags, addresses, looks, colors, shapes, photos, settings): one with a value that breaks them is
 * left out whole and counted, so that what is kept for its key stays as it is. Values of names this
 * version does not know are not read.
 */
export function parseBackupText(text: string): BackupReadResult {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'notBackup' };
  }
  if (!isRecord(file) || file.app !== BACKUP_APP || file.kind !== BACKUP_KIND) return { ok: false, reason: 'notBackup' };
  const version = file.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) return { ok: false, reason: 'notBackup' };
  if (version > BACKUP_VERSION) return { ok: false, reason: 'newer' };
  const skipped: Record<BackupPart, number> = { tags: 0, thumbnails: 0, folders: 0, photos: 0, settings: 0 };
  const data: BackupData = {};
  if (isRecord(file.tags)) data.tags = parseEntries(file.tags, URL_KEY, parseTagList, () => (skipped.tags += 1));
  if (isRecord(file.thumbnails)) data.thumbnails = parseEntries(file.thumbnails, URL_KEY, parseThumbnail, () => (skipped.thumbnails += 1));
  if (isRecord(file.folders)) data.folders = parseEntries(file.folders, FOLDER_KEY, parseFolder, () => (skipped.folders += 1));
  if (isRecord(file.photos)) {
    const skip = () => (skipped.photos += 1);
    data.photos = {
      bookmarks: isRecord(file.photos.bookmarks) ? parseEntries(file.photos.bookmarks, URL_KEY, parsePhoto, skip) : new Map(),
      folders: isRecord(file.photos.folders) ? parseEntries(file.photos.folders, FOLDER_KEY, parsePhoto, skip) : new Map(),
    };
  }
  if (isRecord(file.settings)) data.settings = parseSettings(file.settings, () => (skipped.settings += 1));
  const made = typeof file.exportedAt === 'string' ? new Date(file.exportedAt) : undefined;
  return { ok: true, backup: { data, exportedAt: made && !Number.isNaN(made.getTime()) ? made : undefined, skipped } };
}

/** The entries of `group` whose key matches `key` and whose value `parse` reads; the others are skipped. */
function parseEntries<T>(group: Record<string, unknown>, key: RegExp, parse: (value: unknown) => T | undefined, skip: () => void): Map<string, T> {
  const entries = new Map<string, T>();
  for (const [name, value] of Object.entries(group)) {
    const parsed = key.test(name) ? parse(value) : undefined;
    if (parsed === undefined) skip();
    else entries.set(name, parsed);
  }
  return entries;
}

/** A bookmark's tags, as the tag store keeps them (normalizeTags); none left: not read. */
function parseTagList(value: unknown): string[] | undefined {
  if (!Array.isArray(value) || !value.every((tag) => typeof tag === 'string')) return undefined;
  const tags = normalizeTags(value as string[]);
  return tags.length > 0 ? tags : undefined;
}

/**
 * A thumbnail: an address that passes the check it is typed with, else a look with something left
 * once normalized (as the store keeps it). Any of its values that breaks its rule (an address that
 * fails the check, text that is not text, a color not known): not read.
 */
function parseThumbnail(value: unknown): ThumbnailEntry | undefined {
  if (!isRecord(value)) return undefined;
  const { url, text, color } = value;
  if ((text !== undefined && typeof text !== 'string') || (color !== undefined && !isFolderColor(color))) return undefined;
  if (url !== undefined) {
    const checked = typeof url === 'string' ? normalizeThumbnailUrl(url) : undefined;
    return checked?.ok ? { url: checked.url } : undefined;
  }
  return normalizeLook({ ...(typeof text === 'string' && { text }), ...(isFolderColor(color) && { color }) });
}

/**
 * A folder's color, shape and look (text, or an image address, which wins when both are there, as the
 * store reads them). Any of its values that breaks its rule, or nothing left: not read. A shape this
 * extension no longer has (074: 필름, 클립보드 and 서랍, kept by 073's files) is read as 기본, none of its
 * own, as a folder kept in one is drawn: the folder is read with what else it has, or as having none.
 */
function parseFolder(value: unknown): FolderEntry | undefined {
  if (!isRecord(value)) return undefined;
  const { color, shape, text, url } = value;
  if (color !== undefined && !isFolderColor(color)) return undefined;
  if (shape !== undefined && !isFolderShape(shape) && !isRetiredFolderShape(shape)) return undefined;
  if (text !== undefined && typeof text !== 'string') return undefined;
  if (url !== undefined && (typeof url !== 'string' || !normalizeThumbnailUrl(url).ok)) return undefined;
  const entry: FolderEntry = {};
  if (isFolderColor(color)) entry.color = color;
  if (isFolderShape(shape)) entry.shape = shape;
  const look = storedFolderLook({ ...(typeof text === 'string' && { t: text }), ...(typeof url === 'string' && { u: url }) });
  if (look?.url !== undefined) entry.url = look.url;
  else if (look?.text !== undefined) entry.text = look.text;
  return Object.keys(entry).length > 0 || isRetiredFolderShape(shape) ? entry : undefined;
}

/** A photo: an image's data URL. Whether it is a picture that can be shown is told when it is stored. */
function parsePhoto(value: unknown): string | undefined {
  return typeof value === 'string' && DATA_URL.test(value) ? value : undefined;
}

/** The settings that pass the checks they are read with; one that does not is skipped. */
function parseSettings(value: Record<string, unknown>, skip: () => void): SettingsEntry {
  const settings: SettingsEntry = {};
  const has = (name: string) => Object.hasOwn(value, name);
  if (has('theme')) {
    if (isThemeChoice(value.theme)) settings.theme = value.theme;
    else skip();
  }
  if (has('backdrop')) {
    if (isBackdropId(value.backdrop)) settings.backdrop = value.backdrop;
    else skip();
  }
  if (has('view')) {
    if (isView(value.view)) settings.view = value.view;
    else skip();
  }
  if (has('folderViews')) {
    if (isRecord(value.folderViews)) {
      const views = parseEntries(value.folderViews, FOLDER_KEY, (view) => (isView(view) ? view : undefined), skip);
      if (views.size > 0) settings.folderViews = Object.fromEntries(views);
    } else skip();
  }
  if (has('sort')) {
    if (isSortOrder(value.sort)) settings.sort = value.sort;
    else skip();
  }
  if (has('tagSort')) {
    if (isTagOrder(value.tagSort)) settings.tagSort = value.tagSort;
    else skip();
  }
  if (has('shortcuts')) {
    if (isRecord(value.shortcuts)) settings.shortcuts = parseShortcuts(JSON.stringify(value.shortcuts));
    else skip();
  }
  if (has('language')) {
    if (isLanguageChoice(value.language)) settings.language = value.language;
    else skip();
  }
  return settings;
}

const encoder = new TextEncoder();

/**
 * Bytes storage.sync counts for an item, as Chrome counts them: the key's UTF-8 and the value's JSON as
 * Chrome writes it. That differs from JavaScript's JSON (codec's itemBytes, which the stores use): `<`,
 * U+2028 and U+2029 take six bytes (`\u003C`, `\u2028`, `\u2029`), a lone surrogate three (U+FFFD),
 * and a number past 32 bits is written as a double (chromeNumberText).
 */
export function syncItemBytes(key: string, value: unknown): number {
  return encoder.encode(key).length + chromeJsonBytes(value);
}

/** UTF-8 bytes of `value` written as JSON by Chrome (what storage.sync holds: no undefined, functions or dates). */
function chromeJsonBytes(value: unknown): number {
  if (typeof value === 'string') return chromeStringBytes(value);
  if (typeof value === 'number') return chromeNumberText(value).length;
  if (typeof value === 'boolean') return value ? 4 : 5;
  if (Array.isArray(value)) {
    // Brackets and commas, then each item (undefined is written as null).
    return value.reduce((sum: number, item: unknown) => sum + chromeJsonBytes(item ?? null), 1 + Math.max(value.length, 1));
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value).filter(([, item]) => item !== undefined);
    return entries.reduce((sum, [name, item]) => sum + chromeStringBytes(name) + 1 + chromeJsonBytes(item), 1 + Math.max(entries.length, 1));
  }
  return 4; // null
}

/** UTF-8 bytes of `text` as a JSON string written by Chrome: controls, `<`, U+2028 and U+2029 as `\uXXXX`. */
function chromeStringBytes(text: string): number {
  let bytes = 2;
  for (const char of text) {
    const code = char.codePointAt(0)!;
    if ('"\\\b\f\n\r\t'.includes(char)) bytes += 2;
    else if (code < 0x20 || code === 0x3c || code === 0x2028 || code === 0x2029) bytes += 6;
    else bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4; // a lone surrogate: U+FFFD
  }
  return bytes;
}

/**
 * `value` as Chrome writes it in JSON: a whole number within 32 bits as it is; any other as a double in
 * its shortest digits, with an exponent from 10^12 or under 10^-6 (JavaScript's from 10^21) and with
 * `.0` when it has neither a point nor an exponent.
 */
function chromeNumberText(value: number): string {
  if (!Number.isFinite(value)) return 'null';
  if (Number.isInteger(value) && value >= -0x80000000 && value <= 0x7fffffff) return String(value);
  const [digits = '', power = '0'] = value.toExponential().split('e');
  const exponent = Number(power);
  if (exponent < -6 || exponent >= 12) return `${digits}e${exponent < 0 ? '-' : '+'}${Math.abs(exponent)}`;
  const text = String(value);
  return text.includes('.') ? text : `${text}.0`;
}

/**
 * The value an import writes for an item that goes away, in the same set as the rest (writeSyncPlan
 * removes it right after): every reader takes it as none, as codec's unused chunk slots (UNUSED_CHUNK).
 */
export const EMPTY_ITEM = 0;

export type SyncPlan =
  | { ok: true; set: Record<string, unknown>; remove: string[] }
  | { ok: false; reason: 'quota' | 'tagsUnreadable' | 'tagsIncomplete' };

/**
 * What to write to storage.sync (`current`: all it holds now) to import `parts` of `data`: the items
 * to set, all in one write (a write each would run into the 120 writes a minute), an item that goes away
 * among them as EMPTY_ITEM, and those items to remove after it (writeSyncPlan).
 * For each key the file has, its value takes the place of the one kept; a folder takes the file's color,
 * shape and look, each removed when the file has none. The tag document is made again (codec.ts) with
 * the tags kept and the file's in place of theirs, under `revision`. Not ok when the tags kept cannot be
 * read now (they would be lost: a newer format, damaged, or another PC's save still arriving), or when
 * storage.sync would go past its limits as that write leaves it, EMPTY_ITEMs and all (bytes in all and
 * per item, counted as Chrome counts them: syncItemBytes; and items, of which the items other than the
 * tag document's leave TAG_ITEMS_RESERVED to it: the stores count all items when they add one, but the
 * tag document takes 14 items at most, so it always has room): nothing is written.
 */
export function planSyncImport(current: Record<string, unknown>, data: BackupData, parts: ReadonlySet<BackupPart>, revision: string): SyncPlan {
  const after = new Map(Object.entries(current));
  const set: Record<string, unknown> = {};
  const remove = new Set<string>();
  const put = (item: string, value: unknown) => {
    after.set(item, value);
    set[item] = value;
    remove.delete(item);
  };
  const drop = (item: string) => {
    if (!Object.hasOwn(current, item)) {
      // Not kept now (at most put by this plan): it is not written.
      after.delete(item);
      delete set[item];
      return;
    }
    after.set(item, EMPTY_ITEM);
    set[item] = EMPTY_ITEM;
    remove.add(item);
  };

  if (parts.has('tags') && data.tags) {
    const tags = readTags(current);
    if (tags === 'incomplete') return { ok: false, reason: 'tagsIncomplete' };
    if (tags === 'unreadable') return { ok: false, reason: 'tagsUnreadable' };
    for (const [key, list] of data.tags) {
      const kept = normalizeTags(list);
      if (kept.length === 0) tags.delete(key);
      else tags.set(key, kept);
    }
    for (const [item, value] of Object.entries(toItems(encodeMetadata({ tags }), revision, chunkSlots(current)))) put(item, value);
  }
  if (parts.has('thumbnails') && data.thumbnails) {
    for (const [key, entry] of data.thumbnails) put(THUMBNAIL_PREFIX + key, toStored('url' in entry ? entry.url : entry));
  }
  if (parts.has('folders') && data.folders) {
    const colors = parseFolderValues(current[FOLDER_COLORS_ITEM], isFolderColor);
    const shapes = parseFolderValues(current[FOLDER_SHAPES_ITEM], isFolderShape);
    for (const [key, entry] of data.folders) {
      if (entry.color !== undefined) colors.set(key, entry.color);
      else colors.delete(key);
      if (entry.shape !== undefined) shapes.set(key, entry.shape);
      else shapes.delete(key);
      if (entry.url !== undefined) put(FOLDER_LOOK_PREFIX + key, { u: entry.url });
      else if (entry.text !== undefined) put(FOLDER_LOOK_PREFIX + key, { t: entry.text });
      else drop(FOLDER_LOOK_PREFIX + key);
    }
    if (colors.size > 0) put(FOLDER_COLORS_ITEM, Object.fromEntries(colors));
    else drop(FOLDER_COLORS_ITEM);
    if (shapes.size > 0) put(FOLDER_SHAPES_ITEM, Object.fromEntries(shapes));
    else drop(FOLDER_SHAPES_ITEM);
  }

  let bytes = 0;
  let tagItems = 0;
  for (const [item, value] of after) {
    const size = syncItemBytes(item, value);
    if (Object.hasOwn(set, item) && size > QUOTA_BYTES_PER_ITEM) return { ok: false, reason: 'quota' };
    bytes += size;
    if (item === MANIFEST_KEY || CHUNK_KEY.test(item)) tagItems += 1;
  }
  if (bytes > QUOTA_BYTES || after.size > MAX_ITEMS || after.size - tagItems > MAX_ITEMS - TAG_ITEMS_RESERVED) {
    return { ok: false, reason: 'quota' };
  }
  return { ok: true, set, remove: [...remove] };
}

/** The parts of chrome.storage.sync an import writes with (a fake implements it in unit tests). */
export interface SyncWriter {
  get(keys: string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string[]): Promise<void>;
}

/**
 * Writes `plan` (planSyncImport) in one set, which storage.sync takes whole or refuses whole, whatever it
 * refuses it for (its quota, the writes a minute, ...): a refused import changes nothing. What goes away
 * is in that set as EMPTY_ITEM, since a removal of its own could leave half of the import (before the
 * set, what goes away is lost when the set is then refused; after it, the set can go past the quota
 * before the removal makes room). Right after the set those items are removed in one call, the ones still
 * EMPTY_ITEM (what another PC wrote since stays); when that fails they stay, each showing nothing until
 * written over, and the import is done all the same.
 */
export async function writeSyncPlan(area: SyncWriter, plan: { set: Record<string, unknown>; remove: string[] }): Promise<void> {
  if (Object.keys(plan.set).length === 0) return;
  await area.set(plan.set);
  if (plan.remove.length === 0) return;
  try {
    const now = await area.get(plan.remove);
    const empty = plan.remove.filter((key) => now[key] === EMPTY_ITEM);
    if (empty.length > 0) await area.remove(empty);
  } catch {
    // They stay, each showing nothing.
  }
}

/**
 * The localStorage items to write for `settings`, and how many folder views found no folder here. The
 * folders' own views go to every folder with the key (`idsByKey`), added to the views kept (`views`).
 */
export function settingsItems(
  settings: SettingsEntry,
  idsByKey: ReadonlyMap<string, readonly string[]>,
  views: ReadonlyMap<string, View>,
): { items: Record<string, string>; skipped: number } {
  const items: Record<string, string> = {};
  let skipped = 0;
  if (settings.theme !== undefined) items[THEME_KEY] = settings.theme;
  if (settings.backdrop !== undefined) items[BACKDROP_KEY] = settings.backdrop;
  if (settings.view !== undefined) items[VIEW_KEY] = settings.view;
  if (settings.folderViews !== undefined) {
    const next = new Map(views);
    for (const [key, view] of Object.entries(settings.folderViews)) {
      const ids = idsByKey.get(key) ?? [];
      if (ids.length === 0) skipped += 1;
      for (const id of ids) next.set(id, view);
    }
    if (next.size > 0) items[FOLDER_VIEWS_KEY] = JSON.stringify(Object.fromEntries(next));
  }
  if (settings.sort !== undefined) items[SORT_KEY] = settings.sort;
  if (settings.tagSort !== undefined) items[TAG_SORT_KEY] = settings.tagSort;
  if (settings.shortcuts !== undefined) items[SHORTCUTS_KEY] = JSON.stringify(settings.shortcuts);
  if (settings.language !== undefined) items[LANGUAGE_KEY] = settings.language;
  return { items, skipped };
}

/** `blob` as a data URL (base64). */
export async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let start = 0; start < bytes.length; start += 0x8000) binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
  return `data:${blob.type};base64,${btoa(binary)}`;
}

/** The image of a photo's data URL, or undefined when it is not one. */
export function dataUrlToBlob(url: string): Blob | undefined {
  const match = DATA_URL.exec(url);
  if (!match) return undefined;
  let binary: string;
  try {
    binary = atob(match[2]!);
  } catch {
    return undefined;
  }
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: match[1] });
}
