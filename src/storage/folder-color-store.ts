// Folder colors (057), kept in chrome.storage.sync so every PC shows them: one item "fc" holding
// { folder key (folder-colors.ts): color }, apart from the tag document (codec.ts) and thumbnail
// addresses ("th.<key>"), which older versions keep reading and saving as before. Each change is one
// write, after checking that it fits: a color applied in the thumbnail editor (064; until then, the
// color dialog's, once it closed) is written once; colors carried over to renamed or moved folders,
// all in one. Its shape stays as 057 made it (064 keeps a folder's text and image in "fl.<key>"
// items, folder-look-store.ts): an older version would drop values of another shape from "fc" and
// rewrite it without them.
import { MAX_ITEMS, QUOTA_BYTES, QUOTA_BYTES_PER_ITEM, itemBytes } from './codec';
import { TAG_ITEMS_RESERVED } from './thumbnail-store';
import { isFolderColor, type FolderColor } from '../gallery/folder-colors';
import { t } from '../gallery/i18n';

export const FOLDER_COLORS_ITEM = 'fc';

/** The parts of chrome.storage.sync used (a fake implements it in unit tests). */
export interface FolderColorArea {
  get(keys: null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string): Promise<void>;
  getBytesInUse(keys?: string | string[] | null): Promise<number>;
  onChanged: {
    addListener(callback: (changes: Record<string, chrome.storage.StorageChange>) => void): void;
  };
}

/** Thrown when the colors do not fit in what is left of the sync quota. */
export class FolderColorQuotaError extends Error {
  constructor() {
    super(t('color.quota'));
  }
}

/** The colors kept in `value` (the stored item): only keys of 8 hex digits with a known color. */
export function parseFolderColors(value: unknown): Map<string, FolderColor> {
  const colors = new Map<string, FolderColor>();
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return colors;
  for (const [key, color] of Object.entries(value as Record<string, unknown>)) {
    if (/^[0-9a-f]{8}$/.test(key) && isFolderColor(color)) colors.set(key, color);
  }
  return colors;
}

export class FolderColorStore {
  private colors = new Map<string, FolderColor>();
  private readonly listeners = new Set<() => void>();
  /**
   * The last write (064: a set or a move), which the next waits for: one at a time, each with what the
   * last left (a color applied while colors are being carried over is written after it, as it ended).
   */
  private writes: Promise<unknown> = Promise.resolve();
  /**
   * The write being made (its turn): the colors of the keys it changes as they were before it (`has`
   * answers from them meanwhile), said changed once it is done.
   */
  private turn: { readonly held: Map<string, FolderColor | undefined>; said: boolean } | undefined;

  private constructor(private readonly area: FolderColorArea) {}

  static async open(area: FolderColorArea = chrome.storage.sync): Promise<FolderColorStore> {
    const store = new FolderColorStore(area);
    area.onChanged.addListener((changes) => store.handleChanges(changes));
    const items = await area.get(null);
    store.colors = parseFolderColors(items[FOLDER_COLORS_ITEM]);
    return store;
  }

  /** The color kept for folder key `key`, if any. */
  get(key: string): FolderColor | undefined {
    return this.colors.get(key);
  }

  /**
   * Whether a color is kept for folder key `key` (064: what is carried over and remembered, gallery.ts):
   * for a key the write being made changes, as it was before it, never by a step that may yet be put
   * back; other keys (another PC's changes among them) as they are.
   */
  has(key: string): boolean {
    const held = this.turn?.held;
    if (held?.has(key)) return held.get(key) !== undefined;
    return this.colors.has(key);
  }

  /** Sets (or, with undefined, takes away) the color of `key`, in one write, after the writes before it. */
  set(key: string, color: FolderColor | undefined): Promise<void> {
    return this.inTurn(async () => {
      if (this.colors.get(key) === color) return;
      const next = new Map(this.colors);
      if (color === undefined) next.delete(key);
      else next.set(key, color);
      await this.write(next);
    });
  }

  /**
   * Carries colors from one key to another (folders renamed or moved), all at once and in one write:
   * each color is read before any is moved, so folders that swapped names (a → b and b → a) or moved
   * along a chain keep their own colors. A move from a key with no color does nothing (064: the folder
   * moved has a look of its own but no color), and nothing is written when no color moves. When it fails,
   * the colors are read again as stored and said changed. After the writes before it; a color set
   * meanwhile is written after it.
   */
  move(moves: readonly { from: string; to: string }[]): Promise<void> {
    return this.inTurn(async () => {
      const carried = moves.flatMap(({ from, to }) => {
        const color = this.colors.get(from);
        return color === undefined ? [] : [{ from, to, color }];
      });
      if (carried.length === 0) return;
      const next = new Map(this.colors);
      for (const { from } of carried) next.delete(from);
      for (const { to, color } of carried) next.set(to, color);
      try {
        await this.write(next);
      } catch (error) {
        const stored = await this.area.get(null).catch(() => undefined);
        if (stored) this.colors = parseFolderColors(stored[FOLDER_COLORS_ITEM]);
        this.say();
        throw error;
      }
    });
  }

  /**
   * Takes every folder's color away (066: 초기화; values this version cannot read too, the item goes),
   * in one write, after the writes before it.
   */
  clear(): Promise<void> {
    return this.inTurn(() => this.write(new Map()));
  }

  /** Runs `write` once the writes before it are done (whether they worked or not). */
  private inTurn<T>(write: () => Promise<T>): Promise<T> {
    const run = async () => {
      const turn = { held: new Map<string, FolderColor | undefined>(), said: false };
      this.turn = turn;
      try {
        return await write();
      } finally {
        this.turn = undefined;
        // Said once, as they are now (put back or not): listeners see no step between.
        if (turn.said || turn.held.size > 0) this.emit();
      }
    };
    const done = this.writes.then(run, run);
    this.writes = done.catch(() => undefined);
    return done;
  }

  /** Calls `listener` when colors change (here or on another PC). */
  onChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private async write(next: Map<string, FolderColor>): Promise<void> {
    const value = Object.fromEntries(next);
    if (next.size > 0) {
      const otherBytes = (await this.area.getBytesInUse(null)) - (await this.area.getBytesInUse(FOLDER_COLORS_ITEM));
      const bytes = itemBytes(FOLDER_COLORS_ITEM, value);
      if (bytes > QUOTA_BYTES_PER_ITEM || otherBytes + bytes > QUOTA_BYTES) throw new FolderColorQuotaError();
      if (this.colors.size === 0) {
        const items = Object.keys(await this.area.get(null)).length;
        if (items + 1 > MAX_ITEMS - TAG_ITEMS_RESERVED) throw new FolderColorQuotaError();
      }
    }
    const previous = this.colors;
    const held = this.turn?.held;
    if (held) {
      for (const key of new Set([...previous.keys(), ...next.keys()])) {
        if (previous.get(key) !== next.get(key) && !held.has(key)) held.set(key, previous.get(key));
      }
    }
    // Known before the write, so its onChanged echo is not a change.
    this.colors = next;
    try {
      if (next.size === 0) await this.area.remove(FOLDER_COLORS_ITEM);
      else await this.area.set({ [FOLDER_COLORS_ITEM]: value });
    } catch (error) {
      this.colors = previous;
      throw error;
    }
    this.say();
  }

  /** Says the colors changed: once the write being made is done, or now outside one. */
  private say(): void {
    if (this.turn) this.turn.said = true;
    else this.emit();
  }

  private handleChanges(changes: Record<string, chrome.storage.StorageChange>): void {
    const change = changes[FOLDER_COLORS_ITEM];
    if (!change) return;
    const next = parseFolderColors(change.newValue);
    const same = next.size === this.colors.size && [...next].every(([key, color]) => this.colors.get(key) === color);
    if (same) return;
    this.colors = next;
    this.emit();
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }
}
