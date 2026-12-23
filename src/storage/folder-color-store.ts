// Folder colors (057), kept in chrome.storage.sync so every PC shows them: one item "fc" holding
// { folder key (folder-colors.ts): color }, apart from the tag document (codec.ts) and thumbnail
// addresses ("th.<key>"), which older versions keep reading and saving as before. Each change is one
// write, after checking that it fits: a color applied in the thumbnail editor (064; until then, the
// color dialog's, once it closed) is written once; colors carried over to renamed or moved folders,
// all in one. Its shape stays as 057 made it (064 keeps a folder's text and image in "fl.<key>"
// items, folder-look-store.ts): an older version would drop values of another shape from "fc" and
// rewrite it without them.
// The same store keeps folder shapes (067) in their own item "fs" ({ folder key: shape }), carried over
// to renamed or moved folders the same way (FolderShapeStore): older versions do not know the item.
import { fitsInSync } from './quota';
import { FOLDER_KEY, isFolderColor, type FolderColor, type FolderMove } from '../gallery/folder-colors';
import { isFolderShape, type FolderShape } from '../gallery/folder-shape';
import { t } from '../gallery/i18n';

export const FOLDER_COLORS_ITEM = 'fc';
/** The folder shapes' item (067). */
export const FOLDER_SHAPES_ITEM = 'fs';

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

/** Thrown when the shapes do not fit in what is left of the sync quota (067). */
class FolderShapeQuotaError extends Error {
  constructor() {
    super(t('shape.quota'));
  }
}

/** What a store keeps for folders: its item, the values it knows, and the error when they do not fit. */
interface FolderValueKind<V extends string> {
  readonly item: string;
  readonly isValue: (value: unknown) => value is V;
  readonly quotaError: () => Error;
}

/** The values kept in `value` (the stored item): only keys of 8 hex digits with a value `isValue` knows. */
export function parseFolderValues<V extends string>(value: unknown, isValue: (value: unknown) => value is V): Map<string, V> {
  const values = new Map<string, V>();
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return values;
  for (const [key, kept] of Object.entries(value as Record<string, unknown>)) {
    if (FOLDER_KEY.test(key) && isValue(kept)) values.set(key, kept);
  }
  return values;
}

const COLORS: FolderValueKind<FolderColor> = { item: FOLDER_COLORS_ITEM, isValue: isFolderColor, quotaError: () => new FolderColorQuotaError() };
const SHAPES: FolderValueKind<FolderShape> = { item: FOLDER_SHAPES_ITEM, isValue: isFolderShape, quotaError: () => new FolderShapeQuotaError() };

/** Folder colors (057) in "fc". */
export type FolderColorStore = FolderValueStore<FolderColor>;
export const FolderColorStore = { open: (area?: FolderColorArea) => FolderValueStore.open(COLORS, area) };
/** Folder shapes (067) in "fs". */
export type FolderShapeStore = FolderValueStore<FolderShape>;
export const FolderShapeStore = { open: (area?: FolderColorArea) => FolderValueStore.open(SHAPES, area) };

/** A value for each folder key (colors 057, shapes 067), all in one item. */
class FolderValueStore<V extends string> {
  private colors = new Map<string, V>();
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
  private turn: { readonly held: Map<string, V | undefined>; said: boolean } | undefined;

  private constructor(
    private readonly area: FolderColorArea,
    private readonly kind: FolderValueKind<V>,
  ) {}

  static async open<V extends string>(kind: FolderValueKind<V>, area: FolderColorArea = chrome.storage.sync): Promise<FolderValueStore<V>> {
    const store = new FolderValueStore(area, kind);
    area.onChanged.addListener((changes) => store.handleChanges(changes));
    const items = await area.get(null);
    store.colors = parseFolderValues(items[kind.item], kind.isValue);
    return store;
  }

  /** The color kept for folder key `key`, if any. */
  get(key: string): V | undefined {
    return this.colors.get(key);
  }

  /**
   * Whether a color is kept for folder key `key` (064: what is carried over and remembered, folder-carry.ts):
   * for a key the write being made changes, as it was before it, never by a step that may yet be put
   * back; other keys (another PC's changes among them) as they are.
   */
  has(key: string): boolean {
    const held = this.turn?.held;
    if (held?.has(key)) return held.get(key) !== undefined;
    return this.colors.has(key);
  }

  /** Whether two folder keys have the same color now, one being written included (080, folder-carry.ts). */
  same(key: string, other: string): boolean {
    return this.colors.get(key) === this.colors.get(other);
  }

  /** Sets (or, with undefined, takes away) the color of `key`, in one write, after the writes before it. */
  set(key: string, color: V | undefined): Promise<void> {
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
  move(moves: readonly FolderMove[]): Promise<void> {
    return this.inTurn(async () => {
      const carried = moves.flatMap(({ from, to, keep }) => {
        const color = this.colors.get(from);
        return color === undefined ? [] : [{ from, to, keep, color }];
      });
      if (carried.length === 0) return;
      const next = new Map(this.colors);
      for (const { from, keep } of carried) if (!keep) next.delete(from);
      for (const { to, color } of carried) next.set(to, color);
      try {
        await this.write(next);
      } catch (error) {
        const stored = await this.area.get(null).catch(() => undefined);
        if (stored) this.colors = parseFolderValues(stored[this.kind.item], this.kind.isValue);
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

  /** Takes away the colors of `keys` (080: 저장 공간's 정리), in one write, after the writes before it. */
  forget(keys: readonly string[]): Promise<void> {
    return this.inTurn(async () => {
      const next = new Map(this.colors);
      for (const key of keys) next.delete(key);
      if (next.size < this.colors.size) await this.write(next);
    });
  }

  /** Every folder key with a color (080). */
  keys(): string[] {
    return [...this.colors.keys()];
  }

  /** Runs `write` once the writes before it are done (whether they worked or not). */
  private inTurn<T>(write: () => Promise<T>): Promise<T> {
    const run = async () => {
      const turn = { held: new Map<string, V | undefined>(), said: false };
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

  private async write(next: Map<string, V>): Promise<void> {
    const value = Object.fromEntries(next);
    if (next.size > 0 && !(await fitsInSync(this.area, this.kind.item, value, this.colors.size === 0))) throw this.kind.quotaError();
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
      if (next.size === 0) await this.area.remove(this.kind.item);
      else await this.area.set({ [this.kind.item]: value });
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
    const change = changes[this.kind.item];
    if (!change) return;
    const next = parseFolderValues(change.newValue, this.kind.isValue);
    const same = next.size === this.colors.size && [...next].every(([key, color]) => this.colors.get(key) === color);
    if (same) return;
    this.colors = next;
    this.emit();
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }
}
