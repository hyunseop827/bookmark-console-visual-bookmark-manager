// Folder looks (064): text typed for a folder, or the address of an image, kept in chrome.storage.sync
// so every PC shows them. Each folder key (folder-colors.ts: the key its color is kept under in "fc",
// which stays as it is) has its own item "fl.<key>" holding { t: text } or { u: image address }: one
// item per folder, as thumbnails are kept ("th.<key>"), since an item holds at most 8 KB and a few
// image addresses would fill one item for all. Older versions do not know these items, so they neither
// read nor remove them (the tag document is "m" and "c<n>", thumbnails "th.<key>", colors "fc"). Values
// this version cannot read (another shape, a damaged address) are taken as no look and left as they
// are. Each change is one write, after checking that it fits in the sync quota, as thumbnail-store.ts.
import { FOLDER_KEY, type FolderMove } from '../gallery/folder-colors';
import { fitsInSync } from './quota';
import { ThumbnailQuotaError, normalizeThumbnailText, normalizeThumbnailUrl } from './thumbnail-store';

const KEY_PREFIX = 'fl.';

/**
 * What a folder shows in place of its papers (064): text, large, or an image (its address). A folder
 * has one or the other; its color is kept apart, in "fc" (057).
 */
type FolderLook = { text: string; url?: undefined } | { url: string; text?: undefined };

/** The parts of chrome.storage.sync used (a fake implements it in unit tests). */
export interface FolderLookArea {
  get(keys: null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | string[]): Promise<void>;
  getBytesInUse(keys?: string | string[] | null): Promise<number>;
  onChanged: {
    addListener(callback: (changes: Record<string, chrome.storage.StorageChange>) => void): void;
  };
}

/**
 * The look of a stored value: { t } with text that is left once normalized (as thumbnails' text, 063:
 * one line, at most 12 characters), or { u } with an address that passes the check addresses are typed
 * with (020). A value with both (written by hand, or by a later version) is taken as its image, which
 * the editor shows first too. Anything else is no look.
 */
export function storedFolderLook(value: unknown): FolderLook | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const { t: text, u: url } = value as { t?: unknown; u?: unknown };
  if (typeof url === 'string' && normalizeThumbnailUrl(url).ok) return { url };
  if (typeof text === 'string') {
    const kept = normalizeThumbnailText(text);
    if (kept !== '') return { text: kept };
  }
  return undefined;
}

/** Whether two looks are the same. */
function sameLook(a: FolderLook | undefined, b: FolderLook | undefined): boolean {
  return a?.text === b?.text && a?.url === b?.url;
}

export class FolderLookStore {
  /** The look of each folder key, as this version reads it. */
  private readonly looks = new Map<string, FolderLook>();
  /** Every "fl.<key>" item as stored, read or not: a folder renamed or moved carries its own as it is. */
  private readonly stored = new Map<string, unknown>();
  private readonly listeners = new Set<(keys: string[]) => void>();
  /**
   * The last write (a set or a move), which the next waits for: one at a time, each with what the last
   * left (a look applied while a folder's look is being carried over is written after it, as it ended).
   */
  private writes: Promise<unknown> = Promise.resolve();
  /**
   * The write being made (its turn): the items it writes as they were before it (`held`: `has`
   * answers from them meanwhile), and the keys it changed (`said` once it is done, with those held).
   */
  private turn: { readonly held: Map<string, unknown>; readonly said: Set<string> } | undefined;

  private constructor(private readonly area: FolderLookArea) {}

  static async open(area: FolderLookArea = chrome.storage.sync): Promise<FolderLookStore> {
    const store = new FolderLookStore(area);
    area.onChanged.addListener((changes) => store.handleChanges(changes));
    const items = await area.get(null);
    for (const [item, value] of Object.entries(items)) {
      const key = keyOf(item);
      if (key !== undefined) store.remember(key, value);
    }
    return store;
  }

  /** The look kept for folder key `key`, if any. */
  get(key: string): FolderLook | undefined {
    const look = this.looks.get(key);
    return look === undefined ? undefined : { ...look };
  }

  /**
   * Whether an item is kept for folder key `key`, read or not (a value of another shape, which shows
   * no look here, too): its folder carries it along when renamed or moved, as it is (move). For a key
   * the write being made writes, as it was before it: what is carried over and remembered (folder-carry.ts)
   * never goes by a step that may yet be put back. Other keys (another PC's changes among them) as
   * they are; the keys written are said changed once the write is done.
   */
  has(key: string): boolean {
    const held = this.turn?.held;
    if (held?.has(key)) return held.get(key) !== undefined;
    return this.stored.has(key);
  }

  /** Whether two folder keys have the same item now, one being written included (080, folder-carry.ts). */
  same(key: string, other: string): boolean {
    return JSON.stringify(this.stored.get(key)) === JSON.stringify(this.stored.get(other));
  }

  /**
   * Sets the look of `key` (text, or an image address: each in place of the other), or with undefined
   * removes it, and writes it to storage.sync; nothing is written when it is so already. The text is
   * kept normalized (text of blanks only is no look: as undefined); an address must pass the check it
   * is typed with. A value this version cannot read is replaced by a look set, and left as it is by
   * undefined (it shows no look here). Throws ThumbnailQuotaError when it does not fit, or the error
   * of the write. Written after the writes before it.
   */
  async set(key: string, look: FolderLook | undefined): Promise<void> {
    let kept: FolderLook | undefined;
    if (look?.url !== undefined) {
      const checked = normalizeThumbnailUrl(look.url);
      if (!checked.ok) throw new Error(checked.message);
      kept = { url: checked.url };
    } else if (look !== undefined) {
      const text = normalizeThumbnailText(look.text);
      kept = text === '' ? undefined : { text };
    }
    return this.inTurn(async () => {
      await this.write(key, kept);
    });
  }

  /**
   * 글자·색 applied to `key`, in one turn: its text set (undefined: text taken away, an image or a value
   * this version cannot read left as it is), then `after` (the color's write). When `after` fails, what
   * was stored under `key` when this turn began is put back (so the folder never shows half of what was
   * applied, and nothing written by an earlier turn, such as a move, is undone), and its error thrown.
   * Only what this turn wrote is put back, and only while it is still there: nothing when nothing was
   * written (the same text, or no text over none), nor over another PC's write since. When putting back
   * fails too, the text stays as written. Whether the text was set or taken away.
   */
  setText(key: string, text: string | undefined, after: () => Promise<void>): Promise<boolean> {
    const typed = text === undefined ? '' : normalizeThumbnailText(text);
    return this.inTurn(async () => {
      const previous = this.stored.get(key);
      const changes = typed !== '' || this.looks.get(key)?.text !== undefined;
      let wrote = false;
      if (typed !== '') wrote = await this.write(key, { text: typed });
      else if (changes) wrote = await this.write(key, undefined);
      // What this turn left under `key` (another PC's write replaces it, and is then not undone).
      const written = this.stored.get(key);
      try {
        await after();
      } catch (error) {
        if (wrote && this.stored.get(key) === written) {
          await this.putBack(key, previous).catch(() => {
            // Left as written: the next look applied replaces it.
          });
        }
        throw error;
      }
      return changes;
    });
  }

  /** Writes `value` back as the item of `key` as it was stored (undefined: none). */
  private async putBack(key: string, value: unknown): Promise<void> {
    const item = KEY_PREFIX + key;
    const now = this.stored.get(key);
    this.hold(key);
    this.remember(key, value);
    try {
      if (value === undefined) await this.area.remove(item);
      else await this.area.set({ [item]: value });
    } catch (error) {
      this.remember(key, now);
      throw error;
    }
    this.say([key]);
  }

  /** Writes the look of `key`, in a turn; whether anything was written. */
  private async write(key: string, kept: FolderLook | undefined): Promise<boolean> {
    if (sameLook(this.looks.get(key), kept)) return false;
    const item = KEY_PREFIX + key;
    const previous = this.stored.get(key);
    const value = kept === undefined ? undefined : kept.url !== undefined ? { u: kept.url } : { t: kept.text };
    if (value !== undefined && !(await fitsInSync(this.area, item, value, previous === undefined))) throw new ThumbnailQuotaError();
    // Known before the write, so its onChanged echo (which may come first) is not a change.
    this.hold(key);
    this.remember(key, value);
    try {
      if (value === undefined) await this.area.remove(item);
      else await this.area.set({ [item]: value });
    } catch (error) {
      this.remember(key, previous);
      throw error;
    }
    this.say([key]);
    return true;
  }

  /**
   * Takes every folder's text and image address away (066: 초기화), values this version cannot read
   * too, in one write, after the writes before it. When it fails, nothing is taken away.
   */
  clear(): Promise<void> {
    return this.inTurn(() => this.remove(this.keys()));
  }

  /** Takes away the text and image address of `wanted` (080: 저장 공간's 정리), as clear() does all. */
  forget(wanted: readonly string[]): Promise<void> {
    return this.inTurn(() => this.remove(wanted.filter((key) => this.stored.has(key))));
  }

  /** Every folder key with an item (080), read or not. */
  keys(): string[] {
    return [...this.stored.keys()];
  }

  /** Removes the items of `keys`, in a turn. */
  private async remove(keys: readonly string[]): Promise<void> {
    if (keys.length === 0) return;
    const before = new Map(this.stored);
    for (const key of keys) this.hold(key);
    for (const key of keys) this.remember(key, undefined);
    try {
      await this.area.remove(keys.map((key) => KEY_PREFIX + key));
    } catch (error) {
      for (const [key, value] of before) this.remember(key, value);
      throw error;
    }
    this.say([...keys]);
  }

  /**
   * Carries looks from one key to another (folders renamed or moved, folder-colors.ts colorMoves), all
   * at once: each item is read before any is moved, so folders that swapped names or moved along a
   * chain keep their own. A move from a key with no item does nothing (what is under the new key
   * stays), as for colors (057). Each item is carried as it is stored (fields this version does not
   * know too); those carried are written in one write, and the old ones removed in another. Nothing is
   * checked: with no room for both, Chrome refuses the write. When it fails, the keys it touched are
   * read again as stored (part of it may have been written) and said changed. Written after the writes
   * before it; a look set meanwhile is written after it.
   */
  move(moves: readonly FolderMove[]): Promise<void> {
    return this.inTurn(() => this.carry(moves));
  }

  private async carry(moves: readonly FolderMove[]): Promise<void> {
    const carried = moves.flatMap(({ from, to }) => (this.stored.has(from) ? [{ to, value: this.stored.get(from) }] : []));
    if (carried.length === 0) return;
    const targets = new Set(carried.map(({ to }) => to));
    const gone = [...new Set(moves.filter(({ from, keep }) => !keep && this.stored.has(from)).map(({ from }) => from))].filter((from) => !targets.has(from));
    const before = new Map(this.stored);
    for (const key of [...gone, ...targets]) this.hold(key);
    for (const from of gone) this.remember(from, undefined);
    for (const { to, value } of carried) this.remember(to, value);
    try {
      await this.area.set(Object.fromEntries(carried.map(({ to, value }) => [KEY_PREFIX + to, value])));
      if (gone.length > 0) await this.area.remove(gone.map((from) => KEY_PREFIX + from));
    } catch (error) {
      // What storage has now: part of the move may have been written.
      const keys = [...gone, ...targets];
      const stored = await this.area.get(null).catch(() => undefined);
      for (const key of keys) this.remember(key, stored ? stored[KEY_PREFIX + key] : before.get(key));
      this.say(keys);
      throw error;
    }
    this.say([...gone, ...targets]);
  }

  /** Keeps what `key` holds now as it was before the write being made, for `has`. */
  private hold(key: string): void {
    const held = this.turn?.held;
    if (held && !held.has(key)) held.set(key, this.stored.get(key));
  }

  /** Says `keys` changed: once the write being made is done, or now outside one. */
  private say(keys: string[]): void {
    if (this.turn) for (const key of keys) this.turn.said.add(key);
    else this.emit(keys);
  }

  /** Runs `write` once the writes before it are done (whether they worked or not). */
  private inTurn<T>(write: () => Promise<T>): Promise<T> {
    const run = async () => {
      const turn = { held: new Map<string, unknown>(), said: new Set<string>() };
      this.turn = turn;
      try {
        return await write();
      } finally {
        this.turn = undefined;
        // The keys written, as they are now (put back or not), said once: listeners see no step between.
        const keys = new Set([...turn.said, ...turn.held.keys()]);
        if (keys.size > 0) this.emit([...keys]);
      }
    };
    const done = this.writes.then(run, run);
    this.writes = done.catch(() => undefined);
    return done;
  }

  /** Calls `listener` with the folder keys whose look changed (here or on another PC). */
  onChange(listener: (keys: string[]) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private handleChanges(changes: Record<string, chrome.storage.StorageChange>): void {
    const changed: string[] = [];
    for (const [item, { newValue }] of Object.entries(changes)) {
      const key = keyOf(item);
      if (key === undefined) continue;
      const before = this.looks.get(key);
      this.remember(key, newValue);
      // Already known (the echo of a write here), or nothing this version shows changed.
      if (!sameLook(before, this.looks.get(key))) changed.push(key);
    }
    if (changed.length > 0) this.emit(changed);
  }

  /** Keeps `value` as the item of `key` (undefined: none), and the look read from it. */
  private remember(key: string, value: unknown): void {
    if (value === undefined) this.stored.delete(key);
    else this.stored.set(key, value);
    const look = value === undefined ? undefined : storedFolderLook(value);
    if (look === undefined) this.looks.delete(key);
    else this.looks.set(key, look);
  }

  private emit(keys: string[]): void {
    for (const listener of this.listeners) listener(keys);
  }
}

/** The folder key of sync item `item` ("fl.<key>"), or undefined for other items. */
function keyOf(item: string): string | undefined {
  if (!item.startsWith(KEY_PREFIX)) return undefined;
  const key = item.slice(KEY_PREFIX.length);
  return FOLDER_KEY.test(key) ? key : undefined;
}
