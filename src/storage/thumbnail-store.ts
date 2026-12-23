// Thumbnails chosen for bookmarks, kept in chrome.storage.sync so every PC shows them. Each URL key
// (url-key.ts) has its own item "th.<key>" holding the address of an image, or (063) a look typed
// for it, { t?: text, c?: color }, apart from the tag document (codec.ts: "m", "c0"...): older
// versions that do not know these items ignore them and keep reading and saving tags, and versions
// before 063 take a look as no address (isStoredUrl), showing the automatic picture and leaving it
// as it is. An address and a look share the item, so a bookmark has one or the other. They are set
// one at a time by hand, so each change is written at once (one write), after checking that it fits
// in the sync quota.
import { fitsInSync } from './quota';
import { isFolderColor, type FolderColor } from '../gallery/folder-colors';
import { num, t } from '../gallery/i18n';

/**
 * Longest thumbnail address kept, in characters of its normalized form (what is stored: letters
 * outside ASCII are percent-encoded, so one typed character may take nine).
 */
export const MAX_THUMBNAIL_URL_LENGTH = 1000;
/**
 * Typed text longer than this is refused before it is parsed (a pasted page, not an address). It
 * is far above MAX_THUMBNAIL_URL_LENGTH, since normalizing can shorten an address (":443", "./").
 */
const MAX_TYPED_URL_LENGTH = 20_000;
const KEY_PREFIX = 'th.';

/** The parts of chrome.storage.sync used (a fake implements it in unit tests). */
export interface ThumbnailArea {
  get(keys: null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | string[]): Promise<void>;
  getBytesInUse(keys?: string | string[] | null): Promise<number>;
  onChanged: {
    addListener(callback: (changes: Record<string, chrome.storage.StorageChange>) => void): void;
  };
}

type ThumbnailUrlResult = { ok: true; url: string } | { ok: false; message: string };

/**
 * Checks a typed thumbnail address: trimmed, an http: or https: URL whose normalized form (the
 * address kept) has at most MAX_THUMBNAIL_URL_LENGTH characters.
 */
export function normalizeThumbnailUrl(raw: string): ThumbnailUrlResult {
  const value = raw.trim();
  if (value === '') return { ok: false, message: t('thumb.urlEmpty') };
  const tooLong: ThumbnailUrlResult = {
    ok: false,
    message: t('thumb.urlTooLong', { n: num(MAX_THUMBNAIL_URL_LENGTH) }),
  };
  if (value.length > MAX_TYPED_URL_LENGTH) return tooLong;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return { ok: false, message: t('thumb.urlScheme') };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, message: t('thumb.urlScheme') };
  }
  if (parsed.href.length > MAX_THUMBNAIL_URL_LENGTH) return tooLong;
  return { ok: true, url: parsed.href };
}

/**
 * True for a stored address that passes the check addresses are typed with: values written by
 * another version, or damaged, are taken as no address (and left in storage as they are).
 */
function isStoredUrl(value: unknown): value is string {
  return typeof value === 'string' && normalizeThumbnailUrl(value).ok;
}

/** Most characters of a thumbnail's text (063), counted as they show (graphemes: 👍🏽 or 한 is one). */
export const MAX_THUMBNAIL_TEXT = 12;

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** The characters of `text` as they show (graphemes). */
export function textCharacters(text: string): string[] {
  return [...graphemes.segment(text)].map((part) => part.segment);
}

/**
 * Typed thumbnail text as it is kept (063): on one line (blanks, line breaks among them, as one
 * space; other control characters dropped), trimmed, and its first MAX_THUMBNAIL_TEXT characters.
 */
export function normalizeThumbnailText(raw: string): string {
  // Control characters that are not blanks go first, so blanks on both sides of one still make one space.
  const line = raw.replace(/[^\P{Cc}\s]/gu, '').replace(/\s+/g, ' ').trim();
  return textCharacters(line).slice(0, MAX_THUMBNAIL_TEXT).join('').trimEnd();
}

/**
 * A look typed for a bookmark's picture (063): its text, shown large, and its color, the background
 * (FolderColor, as folders take, 057). Either may be missing, not both.
 */
export interface ThumbnailLook {
  text?: string;
  color?: FolderColor;
}

/** `look` as kept, checked: undefined when nothing of it is left (no text once normalized, no known color). */
export function normalizeLook(look: ThumbnailLook): ThumbnailLook | undefined {
  const text = look.text === undefined ? '' : normalizeThumbnailText(look.text);
  const color = isFolderColor(look.color) ? look.color : undefined;
  if (text === '' && color === undefined) return undefined;
  return { ...(text !== '' && { text }), ...(color !== undefined && { color }) };
}

/**
 * The look of a stored value { t?: text, c?: color } (063): its text normalized and a known color.
 * Other values (an array, a color another version added, other fields) give what is known of them,
 * or nothing; they are left in storage as they are.
 */
function storedLook(value: unknown): ThumbnailLook | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const { t: text, c: color } = value as { t?: unknown; c?: unknown };
  return normalizeLook({ ...(typeof text === 'string' && { text }), ...(isFolderColor(color) && { color }) });
}

/** What a bookmark has chosen: an image address, or a look (063). */
type Choice = string | ThumbnailLook;

/** A stored value as a choice: an address that passes the check, else a look, else nothing (also read by backups, 073). */
export function storedChoice(value: unknown): Choice | undefined {
  return isStoredUrl(value) ? value : storedLook(value);
}

/** Whether two choices are the same (looks by their text and color). */
function sameChoice(a: Choice | undefined, b: Choice | undefined): boolean {
  if (typeof a === 'object' && typeof b === 'object') return a.text === b.text && a.color === b.color;
  return a === b;
}

/** A choice as it is written: the address, or { t, c } with only what the look has (also by backups, 073). */
export function toStored(choice: Choice): unknown {
  if (typeof choice === 'string') return choice;
  return { ...(choice.text !== undefined && { t: choice.text }), ...(choice.color !== undefined && { c: choice.color }) };
}

/** Thrown by set() and setLook() when the choice does not fit in what is left of the sync quota (bytes or items). */
export class ThumbnailQuotaError extends Error {
  constructor() {
    super(t('thumb.quota'));
  }
}

export class ThumbnailStore {
  /** The address or look chosen for each URL key. */
  private readonly chosen = new Map<string, Choice>();
  private readonly listeners = new Set<(keys: string[]) => void>();

  private constructor(private readonly area: ThumbnailArea) {}

  static async open(area: ThumbnailArea = chrome.storage.sync): Promise<ThumbnailStore> {
    const store = new ThumbnailStore(area);
    area.onChanged.addListener((changes) => store.handleChanges(changes));
    const items = await area.get(null);
    for (const [item, value] of Object.entries(items)) {
      const choice = item.startsWith(KEY_PREFIX) ? storedChoice(value) : undefined;
      if (choice !== undefined) store.chosen.set(item.slice(KEY_PREFIX.length), choice);
    }
    return store;
  }

  /** The thumbnail address chosen for URL key `key`, if any. */
  get(key: string): string | undefined {
    const choice = this.chosen.get(key);
    return typeof choice === 'string' ? choice : undefined;
  }

  /** The look (text and color) chosen for URL key `key`, if any (063). */
  getLook(key: string): ThumbnailLook | undefined {
    const choice = this.chosen.get(key);
    return typeof choice === 'object' ? { ...choice } : undefined;
  }

  /**
   * Sets the address of `key` (in place of its look, if it has one), or with undefined removes what
   * it has chosen (address or look), and writes it to storage.sync. Throws ThumbnailQuotaError when
   * it does not fit, or the error of the write.
   */
  async set(key: string, url: string | undefined): Promise<void> {
    await this.write(key, url);
  }

  /**
   * Sets the look of `key` (063; in place of its address, if it has one), or with undefined (or a look
   * with nothing left once checked, normalizeLook) removes its look, leaving an address as it is.
   * Throws as set().
   */
  async setLook(key: string, look: ThumbnailLook | undefined): Promise<void> {
    const kept = look === undefined ? undefined : normalizeLook(look);
    if (kept === undefined && typeof this.chosen.get(key) !== 'object') return;
    await this.write(key, kept);
  }

  /** Every URL key with an address or a look (080), whether this PC has a bookmark of it or not. */
  keys(): string[] {
    return [...this.chosen.keys()];
  }

  /**
   * Takes every bookmark's address and look away (066: 초기화), values this version cannot read too,
   * in one write. Throws the error of the write (nothing is taken away then).
   */
  async clear(): Promise<void> {
    await this.remove(Object.keys(await this.area.get(null)).filter((item) => item.startsWith(KEY_PREFIX)));
  }

  /** Takes away the addresses and looks of `keys` (080: 저장 공간's 정리), as clear() does all. */
  forget(keys: readonly string[]): Promise<void> {
    return this.remove(keys.map((key) => KEY_PREFIX + key));
  }

  /** Removes storage.sync's `items` ("th.<key>") in one write. */
  private async remove(items: readonly string[]): Promise<void> {
    if (items.length === 0) return;
    const before = items.flatMap((item): [string, Choice][] => {
      const key = item.slice(KEY_PREFIX.length);
      const choice = this.chosen.get(key);
      return choice === undefined ? [] : [[key, choice]];
    });
    // Known before the write, so its onChanged echo is not a change.
    for (const [key] of before) this.chosen.delete(key);
    try {
      await this.area.remove([...items]);
    } catch (error) {
      for (const [key, choice] of before) this.chosen.set(key, choice);
      throw error;
    }
    if (before.length > 0) this.emit(before.map(([key]) => key));
  }

  private async write(key: string, choice: Choice | undefined): Promise<void> {
    const previous = this.chosen.get(key);
    if (sameChoice(previous, choice)) return;
    const item = KEY_PREFIX + key;
    const stored = choice === undefined ? undefined : toStored(choice);
    if (stored !== undefined && !(await fitsInSync(this.area, item, stored, previous === undefined))) throw new ThumbnailQuotaError();
    // Known before the write, so its onChanged echo (which may come first) is not a change.
    this.remember(key, choice);
    try {
      if (stored === undefined) await this.area.remove(item);
      else await this.area.set({ [item]: stored });
    } catch (error) {
      this.remember(key, previous);
      throw error;
    }
    this.emit([key]);
  }

  /** Calls `listener` with the URL keys whose address or look changed (here or on another PC). */
  onChange(listener: (keys: string[]) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private handleChanges(changes: Record<string, chrome.storage.StorageChange>): void {
    const changed: string[] = [];
    for (const [item, { newValue }] of Object.entries(changes)) {
      if (!item.startsWith(KEY_PREFIX)) continue;
      const key = item.slice(KEY_PREFIX.length);
      const choice = storedChoice(newValue);
      if (sameChoice(this.chosen.get(key), choice)) continue; // already known (the echo of a write here)
      this.remember(key, choice);
      changed.push(key);
    }
    if (changed.length > 0) this.emit(changed);
  }

  private remember(key: string, choice: Choice | undefined): void {
    if (choice === undefined) this.chosen.delete(key);
    else this.chosen.set(key, choice);
  }

  private emit(keys: string[]): void {
    for (const listener of this.listeners) listener(keys);
  }
}
