// Carrying what a folder has here over when it is renamed or moved: its color (057), its look (064) and
// its shape (067), each in a store of its own, kept by the folder's place (folder-colors.ts folderKey).
// This PC keeps which of its folders (by id) had something under which key, so a folder found under
// another key is known again (colorMoves) and what it had goes with it. Out of gallery.ts in 079.
import { colorMoves, type FolderMove, type InOtherSet } from './folder-colors';

/** What is carried, as its store keeps it (folder-color-store.ts, folder-look-store.ts). */
interface CarriedStore {
  /** Whether the store has something under a key (for looks, an item this version cannot read too). */
  has(key: string): boolean;
  /** Whether it has the same under two keys now (080). */
  same(key: string, other: string): boolean;
  move(moves: readonly FolderMove[]): Promise<void>;
}

/** The parts of chrome.storage.local used (a fake implements them in unit tests). */
export interface CarryArea {
  get(item: string): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

/** The record kept in `area` under `item` (folder id → the key its value was under), or none. */
async function keptFolders(area: CarryArea, item: string): Promise<Record<string, string>> {
  try {
    const kept = (await area.get(item))[item];
    if (typeof kept === 'object' && kept !== null && !Array.isArray(kept)) {
      return Object.fromEntries(Object.entries(kept).filter((entry): entry is [string, string] => typeof entry[1] === 'string'));
    }
  } catch {
    // Without it, values of folders renamed or moved while the gallery was closed are not carried over.
  }
  return {};
}

/**
 * Carries what one store has, by a record of its own. One for each store, so that each carries its own:
 * when one fails, only it tries again at the next load (the others have done their part, and doing it
 * again would move what another folder has there now).
 */
export class FolderCarrier {
  /** Folders being carried now: id → the key carried from, kept until it is done, whatever comes meanwhile. */
  private readonly carrying = new Map<string, string>();

  private constructor(
    private readonly area: CarryArea,
    /** Where the record is kept in storage.local. */
    private readonly item: string,
    private readonly store: CarriedStore,
    /** Each folder's key as of the last load, by its id (filled again at every load). */
    private readonly keys: ReadonlyMap<string, string>,
    private readonly inOtherSet: InOtherSet,
    /** Folder id → the key its value was under. */
    private kept: Record<string, string>,
  ) {}

  /** Carries what `store` has for the folders of `keys`, going on from the record this PC kept under `item`. */
  static async open(
    item: string,
    store: CarriedStore,
    keys: ReadonlyMap<string, string>,
    inOtherSet: InOtherSet,
    area: CarryArea = chrome.storage.local,
  ): Promise<FolderCarrier> {
    return new FolderCarrier(area, item, store, keys, inOtherSet, await keptFolders(area, item));
  }

  /**
   * Carries over what the store has for the folders renamed or moved since it last saw them. A folder
   * carried is remembered under the key it went to (the keys may have changed again since, for the next
   * load to carry it on); one whose carrying failed stays under the key it came from, for the next load
   * to try again. The error when it failed.
   */
  async carry(): Promise<{ error: unknown } | undefined> {
    const moves = colorMoves(
      this.kept,
      this.keys,
      (key) => this.store.has(key),
      (key, other) => this.store.same(key, other),
      this.inOtherSet,
    );
    if (moves.length === 0) {
      this.remember();
      return undefined;
    }
    // The folder each move is for, by the keys as they are now.
    const going = new Map<string, string>();
    for (const [id, from] of Object.entries(this.kept)) {
      const to = this.keys.get(id);
      if (to !== undefined && moves.some((move) => move.from === from && move.to === to)) {
        going.set(id, to);
        this.carrying.set(id, from);
      }
    }
    let failed: { error: unknown } | undefined;
    try {
      await this.store.move(moves);
    } catch (error) {
      failed = { error };
    }
    const carried = new Map<string, string>();
    for (const [id, to] of going) {
      // Not when its look was applied here meanwhile (settle): that one stands.
      if (!this.carrying.delete(id)) continue;
      if (failed === undefined) carried.set(id, to);
    }
    this.remember(carried);
    return failed;
  }

  /**
   * The old keys of folders here whose value is still to be carried over (080): the carrying failed (no room
   * for it), or is held back by another folder of the same name in the same place. It is theirs, not left over
   * from a folder gone.
   */
  waiting(): string[] {
    return Object.entries(this.kept).flatMap(([id, was]) => (this.keys.has(id) && this.keys.get(id) !== was ? [was] : []));
  }

  /**
   * Something was applied here to folder `id` (064), in the store: it stands, for the folders that share its
   * key too (080). What was left to carry over to them (a carrying that failed, one held back) is not carried
   * any more, nor is what was left under the key to carry to another folder (this folder's value is there
   * now): each is remembered under its key now.
   */
  settle(id: string): void {
    const key = this.keys.get(id);
    this.carrying.delete(id);
    const at = new Map<string, string>();
    if (key !== undefined) {
      at.set(id, key);
      for (const [other, was] of Object.entries(this.kept)) {
        const now = this.keys.get(other);
        if (other === id || now === undefined || now === was || (was !== key && now !== key)) continue;
        this.carrying.delete(other);
        at.set(other, now);
      }
    }
    this.remember(at);
  }

  /**
   * Keeps on this PC which folders (by id) have something in the store under which key, for colorMoves.
   * `at`: folders known to be under a key now (carried there, or settled), in place of what was kept. A
   * folder being carried stays under the key it comes from; so does one whose carrying is still due (it
   * has another key now, and something is left under the key it had: a carrying that failed, one held back
   * by another folder under the same key (colorMoves), or one that the next load makes).
   */
  remember(at: ReadonlyMap<string, string> = new Map()): void {
    const next: Record<string, string> = {};
    for (const [id, key] of this.keys) {
      const from = this.carrying.get(id);
      const was = at.get(id) ?? this.kept[id];
      if (from !== undefined) next[id] = from;
      else if (was !== undefined && was !== key && this.store.has(was)) next[id] = was;
      else if (this.store.has(key)) next[id] = key;
    }
    if (JSON.stringify(next) === JSON.stringify(this.kept)) return;
    this.kept = next;
    this.area.set({ [this.item]: next }).catch(() => {
      // Not kept: colors and looks still show; only carrying them over after a rename elsewhere needs it.
    });
  }
}
