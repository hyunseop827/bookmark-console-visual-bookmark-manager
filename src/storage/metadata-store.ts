// Bookmark metadata kept in chrome.storage.sync so it follows the user's Chrome account to every PC.
//
// Writes are batched: edits mark keys dirty and a save runs SAVE_DELAY_MS after the last edit, at
// most once per MIN_SAVE_INTERVAL_MS (storage.sync allows 120 writes a minute and 1,800 an hour).
// Changes saved on another PC arrive through onChanged and replace the local copy (last write
// wins), except for keys edited here that are not saved yet. A save reads one that came while it
// measured storage before it writes (078); one saved elsewhere as its own write goes out (its change
// told after the write was sent) is written over, or writes over it: storage.sync has no transaction.
import { trimBlank } from '../gallery/bookmarks';
import {
  CHUNK_KEY,
  MANIFEST_KEY,
  MAX_ITEMS,
  QUOTA_BYTES,
  assemble,
  chunkSlots,
  decodeMetadata,
  encodeMetadata,
  itemBytes,
  toItems,
  type Metadata,
} from './codec';
import { TAG_ITEMS_RESERVED } from './quota';

export const SAVE_DELAY_MS = 1000;
/** 2 s apart keeps a long editing session under the 1,800 writes an hour limit. */
export const MIN_SAVE_INTERVAL_MS = 2000;
/** Share of the sync quota at which the gallery warns that space is running out. */
const NEAR_LIMIT_RATIO = 0.9;
/** Longest tag, in characters (code points). Longer tags are dropped, not cut. */
export const MAX_TAG_LENGTH = 25;
/** Most tags a bookmark keeps; the ones after the first MAX_TAGS are dropped. */
export const MAX_TAGS = 10;

/** The parts of chrome.storage.sync the store uses (a fake implements it in unit tests). */
export interface SyncArea {
  get(keys?: string | string[] | null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | string[]): Promise<void>;
  getBytesInUse(keys?: string | string[] | null): Promise<number>;
  onChanged: {
    addListener(callback: (changes: Record<string, chrome.storage.StorageChange>) => void): void;
  };
}

export type StoreError =
  /** The saved data could not be read (newer format or damaged); saving is disabled to protect it. */
  | { type: 'unreadable'; message: string }
  /** The data no longer fits in the sync quota; the edits stay local until tags are removed. */
  | { type: 'quota'; bytes: number }
  /** storage.sync rejected the write (e.g. rate limit), or did not answer before it (079); it is retried with the next save. */
  | { type: 'write'; message: string };

interface Usage {
  bytes: number;
  quota: number;
  /** How full storage.sync is: of its bytes or (080) of its items, whichever is nearer its end. */
  ratio: number;
  nearLimit: boolean;
}

/**
 * Cleans one tag: Unicode NFC form, invisible characters and whitespace trimmed (as for card
 * titles), inner whitespace joined into one space. Empty when nothing is left.
 */
export function cleanTag(raw: string): string {
  return trimBlank(raw.normalize('NFC')).replace(/\s+/g, ' ');
}

/** True when a cleaned tag is longer than MAX_TAG_LENGTH characters. */
export function isTooLong(tag: string): boolean {
  return [...tag].length > MAX_TAG_LENGTH;
}

/** tagKey of a tag cleanTag has cleaned already. */
function caseKey(cleaned: string): string {
  return cleaned.toLowerCase();
}

/**
 * What spellings of one tag share: tags that differ only in letter case (AI, ai) are the same tag
 * (078). Cleaned (cleanTag), then in lower case without the PC's locale, so every PC decides the same.
 */
export function tagKey(tag: string): string {
  return caseKey(cleanTag(tag));
}

/**
 * Cleans tags (cleanTag) and drops empty tags, tags longer than MAX_TAG_LENGTH and repeats that
 * differ only in letter case (tagKey), keeping the order, without a limit on the count.
 */
export function uniqueTags(tags: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    const tag = cleanTag(raw);
    const key = caseKey(tag);
    if (!tag || isTooLong(tag) || seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
  }
  return result;
}

/** The tags a bookmark keeps: uniqueTags, then the first MAX_TAGS of them. */
export function normalizeTags(tags: readonly string[]): string[] {
  return uniqueTags(tags).slice(0, MAX_TAGS);
}

/** A new revision for the tag document (also made by backups when they import tags, 073). */
export function newRevision(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** One key's tags before and after a change to a tag on every key (078), as revertTagEdit takes it back. */
export interface TagChange {
  key: string;
  before: string[];
  /** [] when the key was left without tags (it is gone then). */
  after: string[];
}

/**
 * What renameTag, deleteTag and revertTagEdit did: the keys they changed, or nothing at all while no
 * readable snapshot is loaded (`notReady`: the change could not be saved).
 */
export type TagEdit = { ok: true; changes: TagChange[] } | { ok: false; reason: 'notReady' };

/** True when two lists hold the same tags, spelled the same, in the same order. */
function sameTags(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((tag, index) => tag === b[index]);
}

export class MetadataStore {
  private data: Metadata = { tags: new Map() };
  private readonly dirty = new Set<string>();
  /** False until a complete, readable snapshot was loaded; no saves happen before that. */
  private ready = false;
  private savedRevision: string | undefined;
  /** Chunk slots present in storage, so a smaller save can blank the ones it no longer needs. */
  private chunkSlots = 0;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private lastSaveAt = -Infinity;
  private saving: Promise<void> = Promise.resolve();
  /**
   * Goes up with every change to the tags kept (emitChange: an edit here, a snapshot taken in) and with
   * a write made at once (saveNow), so that a save tells one made while it waited for the sizes (078).
   */
  private version = 0;
  /**
   * Saves made elsewhere (another PC, another page of the extension) told by onChanged, and how many of
   * them are taken in (a reload asked after they were told has read storage): a save that finds one
   * not taken in yet reads it first, rather than writing over it (078).
   */
  private seenChanges = 0;
  private loadedChanges = 0;
  private readonly changeListeners = new Set<() => void>();
  private readonly errorListeners = new Set<(error: StoreError) => void>();

  private constructor(private readonly area: SyncArea) {}

  static async open(area: SyncArea = chrome.storage.sync): Promise<MetadataStore> {
    const store = new MetadataStore(area);
    area.onChanged.addListener((changes) => void store.handleChanges(changes));
    await store.reload();
    return store;
  }

  /** True when edits can be saved (a complete, readable snapshot is loaded). */
  isReady(): boolean {
    return this.ready;
  }

  /** True when every edit has been written to storage.sync. */
  isSaved(): boolean {
    return this.dirty.size === 0;
  }

  getTags(key: string): string[] {
    return [...(this.data.tags.get(key) ?? [])];
  }

  /** Every key with tags (080), whether this PC has a bookmark of it or not. */
  keys(): string[] {
    return [...this.data.tags.keys()];
  }

  /** Replaces the tags of `key` and schedules a save. */
  setTags(key: string, tags: readonly string[]): void {
    const normalized = normalizeTags(tags);
    if (normalized.length === 0) this.data.tags.delete(key);
    else this.data.tags.set(key, normalized);
    this.dirty.add(key);
    this.scheduleSave();
    this.emitChange();
  }

  /**
   * Renames tag `from`, every spelling of it (tagKey), to `to` on every key (078): keys of pages this
   * PC has no bookmark of too, else the old name would come back on the PCs that have one. The new
   * name takes the old one's place among the key's tags; a key that has `to` already keeps the first
   * of the two (normalizeTags), so renaming a tag to another's name joins the two, and no key gets
   * more tags. One save for all of it. `to` must be a tag the store keeps once cleaned (not empty, not
   * too long; tags.ts parseTagName checks names typed): else it throws, changing nothing.
   */
  renameTag(from: string, to: string): TagEdit {
    const name = cleanTag(to);
    if (name === '' || isTooLong(name)) throw new RangeError(`not a tag the store keeps: ${JSON.stringify(to)}`);
    if (!this.ready) return { ok: false, reason: 'notReady' };
    const key = tagKey(from);
    const changes: TagChange[] = [];
    for (const [entry, before] of this.data.tags) {
      if (!before.some((tag) => tagKey(tag) === key)) continue;
      const after = normalizeTags(before.map((tag) => (tagKey(tag) === key ? name : tag)));
      if (!sameTags(after, before)) changes.push({ key: entry, before, after });
    }
    return this.commit(changes);
  }

  /** Takes tag `tag`, every spelling of it (tagKey), off every key (078); keys left without tags go. One save for all of it. */
  deleteTag(tag: string): TagEdit {
    if (!this.ready) return { ok: false, reason: 'notReady' };
    const key = tagKey(tag);
    const changes: TagChange[] = [];
    for (const [entry, before] of this.data.tags) {
      const after = before.filter((name) => tagKey(name) !== key);
      if (after.length !== before.length) changes.push({ key: entry, before, after });
    }
    return this.commit(changes);
  }

  /** Takes away the tags of `keys` (080: 저장 공간's 정리). One save for all of it. */
  forget(keys: readonly string[]): TagEdit {
    if (!this.ready) return { ok: false, reason: 'notReady' };
    const changes = keys.flatMap((key): TagChange[] => {
      const before = this.data.tags.get(key);
      return before === undefined ? [] : [{ key, before, after: [] }];
    });
    return this.commit(changes);
  }

  /**
   * Undoes `changes` (renameTag's or deleteTag's, 078): each key whose tags are still what the change
   * left gets back what it had; a key changed again since (here, in another tab or on another PC)
   * keeps that newer edit. One save for all of it.
   */
  revertTagEdit(changes: readonly TagChange[]): TagEdit {
    if (!this.ready) return { ok: false, reason: 'notReady' };
    const reverted: TagChange[] = [];
    for (const { key, before, after } of changes) {
      const now = this.data.tags.get(key) ?? [];
      if (!sameTags(now, after)) continue;
      const back = normalizeTags(before);
      if (!sameTags(back, now)) reverted.push({ key, before: now, after: back });
    }
    return this.commit(reverted);
  }

  /**
   * Takes every tag away (066: 초기화) and saves at once, edits not saved yet included. Whether it is
   * saved (isSaved) tells if the write went through. When what is kept cannot be read (newer format,
   * damaged: nothing is saved over it), its items are removed instead and the store starts empty;
   * throws the error of that write.
   */
  async clear(): Promise<void> {
    if (!this.ready) {
      clearTimeout(this.saveTimer);
      this.saveTimer = undefined;
      await this.saving;
      const items = Object.keys(await this.area.get(null)).filter((key) => key === MANIFEST_KEY || CHUNK_KEY.test(key));
      if (items.length > 0) await this.area.remove(items);
      this.dirty.clear();
      this.data = { tags: new Map() };
      await this.reload();
      return;
    }
    for (const key of this.data.tags.keys()) this.dirty.add(key);
    this.data.tags.clear();
    this.emitChange();
    await this.flush();
  }

  onChange(listener: () => void): () => void {
    this.changeListeners.add(listener);
    return () => this.changeListeners.delete(listener);
  }

  onError(listener: (error: StoreError) => void): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  async usage(): Promise<Usage> {
    const bytes = await this.area.getBytesInUse(null);
    // Each thumbnail and folder look is an item of its own: they may run out of items first (080), at the
    // number past which quota.ts takes no new one.
    const items = Object.keys(await this.area.get(null)).length;
    const ratio = Math.max(bytes / QUOTA_BYTES, items / (MAX_ITEMS - TAG_ITEMS_RESERVED));
    return { bytes, quota: QUOTA_BYTES, ratio, nearLimit: ratio >= NEAR_LIMIT_RATIO };
  }

  /**
   * Saves pending edits now (e.g. when the page is hidden). Rejects when storage.sync did not answer, for
   * who waits for it (a backup, a reset); the others need not catch it (079, enqueueSave).
   */
  flush(): Promise<void> {
    clearTimeout(this.saveTimer);
    this.saveTimer = undefined;
    return this.enqueueSave();
  }

  /**
   * Writes the edits not saved yet in this very turn (the quick add's window going away, 078; the
   * gallery's tab, 079: nothing a page waits for comes back once it is gone), without measuring
   * storage.sync first as a save does: should they not fit, storage.sync refuses the whole write and
   * keeps what it had. Nothing is written while a save made elsewhere is still to be read (it would be
   * written over): the edits wait for a save then.
   */
  saveNow(): void {
    if (!this.ready || this.dirty.size === 0 || this.loadedChanges !== this.seenChanges) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = undefined;
    // A save waiting for the sizes starts over, and finds nothing left to save.
    this.version += 1;
    const revision = newRevision();
    const items = toItems(encodeMetadata(this.data), revision, this.chunkSlots);
    const bytes = Object.keys(items).reduce((sum, key) => sum + itemBytes(key, items[key]), 0);
    const written = this.write(items, revision, bytes);
    this.saving = this.saving.then(() => written);
  }

  private emitChange(): void {
    this.version += 1;
    for (const listener of this.changeListeners) listener();
  }

  /**
   * Takes the `after` of each change as its key's tags (a key with none goes), then schedules one save
   * for all of them and tells listeners once (078: a change to many keys is one storage.sync write).
   */
  private commit(changes: TagChange[]): TagEdit {
    for (const { key, after } of changes) {
      if (after.length === 0) this.data.tags.delete(key);
      else this.data.tags.set(key, [...after]);
      this.dirty.add(key);
    }
    if (changes.length > 0) {
      this.scheduleSave();
      this.emitChange();
    }
    return { ok: true, changes };
  }

  private emitError(error: StoreError): void {
    for (const listener of this.errorListeners) listener(error);
  }

  private async reload(): Promise<void> {
    // Every save made elsewhere told so far is in what is read now (taken in below, in this turn).
    const seen = this.seenChanges;
    const items = await this.area.get(null);
    this.loadedChanges = Math.max(this.loadedChanges, seen);
    const slots = chunkSlots(items);
    const assembled = assemble(items);
    if (assembled.state === 'incomplete') return; // wait for the rest of the save to arrive
    if (assembled.state === 'empty') {
      this.applySnapshot({ tags: new Map() }, undefined, slots);
      return;
    }
    let snapshot: Metadata;
    try {
      if (assembled.state === 'invalid') throw new Error(assembled.reason);
      snapshot = decodeMetadata(assembled.text);
    } catch (error) {
      this.ready = false;
      this.emitError({ type: 'unreadable', message: (error as Error).message });
      return;
    }
    this.applySnapshot(snapshot, assembled.revision, slots);
  }

  /**
   * Takes a saved snapshot as the new state, keeping local edits that are not saved yet. Tags that
   * break the current rules (saved by an older version: too long, too many) are cleaned and the
   * cleaned tags saved, so every PC ends up with them.
   */
  private applySnapshot(snapshot: Metadata, revision: string | undefined, slots: number): void {
    for (const key of this.dirty) {
      const local = this.data.tags.get(key);
      if (local) snapshot.tags.set(key, local);
      else snapshot.tags.delete(key);
    }
    let cleaned = false;
    for (const [key, tags] of snapshot.tags) {
      const kept = normalizeTags(tags);
      if (kept.join('\n') === tags.join('\n')) continue;
      if (kept.length === 0) snapshot.tags.delete(key);
      else snapshot.tags.set(key, kept);
      this.dirty.add(key);
      cleaned = true;
    }
    this.data = snapshot;
    this.savedRevision = revision;
    this.chunkSlots = slots;
    const wasReady = this.ready;
    this.ready = true;
    this.emitChange();
    // Local edits already have a save scheduled once ready; only a first load or a cleanup adds one.
    if (this.dirty.size > 0 && (!wasReady || cleaned)) this.scheduleSave();
  }

  private async handleChanges(changes: Record<string, chrome.storage.StorageChange>): Promise<void> {
    const touched = Object.keys(changes).some((key) => key === MANIFEST_KEY || CHUNK_KEY.test(key));
    if (!touched) return;
    const manifest = changes[MANIFEST_KEY]?.newValue as { r?: string } | undefined;
    if (manifest?.r !== undefined && manifest.r === this.savedRevision) return; // our own save
    // Marked now: a save already under way reads it before it writes (save), not after.
    this.seenChanges += 1;
    await this.saving;
    // Not read (storage.sync did not answer, 079): it is still marked, so the next save reads it first.
    await this.reload().catch(() => {});
  }

  private scheduleSave(): void {
    if (!this.ready) return; // saved once a readable snapshot is loaded
    clearTimeout(this.saveTimer);
    const wait = Math.max(SAVE_DELAY_MS, this.lastSaveAt + MIN_SAVE_INTERVAL_MS - Date.now());
    this.saveTimer = setTimeout(() => {
      this.saveTimer = undefined;
      void this.enqueueSave();
    }, wait);
  }

  /**
   * A save after the ones before it, whatever became of them (079). One that fails before it writes
   * (storage.sync does not tell its sizes, or what another PC saved) is told and made again as a refused
   * write is (write), its edits still marked; the promise returned rejects, with no need to be caught.
   */
  private enqueueSave(): Promise<void> {
    const save = this.saving.then(() => this.save());
    this.saving = save.catch((error: unknown) => {
      this.emitError({ type: 'write', message: (error as Error).message });
      this.scheduleSave();
    });
    return save;
  }

  private async save(): Promise<void> {
    if (!this.ready || this.dirty.size === 0) return;
    const version = this.version;
    const revision = newRevision();
    const items = toItems(encodeMetadata(this.data), revision, this.chunkSlots);
    // The quota is shared with anything else in storage.sync: count what is there besides the
    // items this save replaces.
    const ownKeys = Object.keys(items);
    const otherBytes = (await this.area.getBytesInUse(null)) - (await this.area.getBytesInUse(ownKeys));
    // A save made elsewhere came meanwhile (its reload waits for this save): read it first, so that it
    // is written with the edits, or (newer data, damaged) not written over (078).
    if (this.loadedChanges !== this.seenChanges) {
      await this.reload();
      return this.save();
    }
    // The tags changed meanwhile (an edit here, a snapshot taken in, a write made at once) or can no
    // longer be saved over: `items` is not what is kept, and the edit would pass for saved unwritten (078).
    if (this.version !== version || !this.ready) return this.save();
    const bytes = otherBytes + ownKeys.reduce((sum, key) => sum + itemBytes(key, items[key]), 0);
    if (bytes > QUOTA_BYTES) {
      this.emitError({ type: 'quota', bytes });
      return;
    }
    await this.write(items, revision, bytes);
  }

  /**
   * Writes `items` (the edits not saved yet, as revision `revision`; `bytes`: their size with what else
   * storage.sync holds, as far as it is known) and takes them as saved; on a refusal they wait for the
   * next save. storage.sync is asked in this turn, before anything is waited for (saveNow).
   */
  private async write(items: Record<string, unknown>, revision: string, bytes: number): Promise<void> {
    const savedKeys = new Set(this.dirty);
    this.dirty.clear();
    this.lastSaveAt = Date.now();
    // Mark the revision first so the onChanged echo of this write is recognized as ours.
    const previousRevision = this.savedRevision;
    this.savedRevision = revision;
    try {
      await this.area.set(items);
      this.chunkSlots = Math.max(this.chunkSlots, Object.keys(items).length - 1);
    } catch (error) {
      // Unless a write made meanwhile (saveNow) is the one kept now.
      if (this.savedRevision === revision) this.savedRevision = previousRevision;
      for (const key of savedKeys) this.dirty.add(key);
      const message = (error as Error).message;
      // Chrome's own size check (e.g. other data grew meanwhile): like the check above, keep the
      // edits and wait for the next edit instead of retrying a write that cannot fit.
      if (/QUOTA_BYTES(?!_PER_ITEM)\b/.test(message) && !/WRITE_OPERATIONS/.test(message)) {
        this.emitError({ type: 'quota', bytes });
        return;
      }
      this.emitError({ type: 'write', message });
      this.scheduleSave();
    }
  }
}
