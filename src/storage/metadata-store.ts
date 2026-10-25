// Bookmark metadata kept in chrome.storage.sync so it follows the user's Chrome account to every PC.
//
// Writes are batched: edits mark keys dirty and a save runs SAVE_DELAY_MS after the last edit, at
// most once per MIN_SAVE_INTERVAL_MS (storage.sync allows 120 writes a minute and 1,800 an hour).
// Changes saved on another PC arrive through onChanged and replace the local copy (last write
// wins), except for keys edited here that are not saved yet.
import {
  CHUNK_PREFIX,
  MANIFEST_KEY,
  QUOTA_BYTES,
  assemble,
  chunkKey,
  decodeMetadata,
  encodeMetadata,
  itemBytes,
  toItems,
  type Metadata,
} from './codec';

export const SAVE_DELAY_MS = 1000;
/** 2 s apart keeps a long editing session under the 1,800 writes an hour limit. */
export const MIN_SAVE_INTERVAL_MS = 2000;
/** Share of the sync quota at which the gallery warns that space is running out. */
export const NEAR_LIMIT_RATIO = 0.9;
export const MAX_TAG_LENGTH = 50;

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
  /** storage.sync rejected the write (e.g. rate limit); it is retried with the next save. */
  | { type: 'write'; message: string };

export interface Usage {
  bytes: number;
  quota: number;
  ratio: number;
  nearLimit: boolean;
}

/** Trims tags, joins inner whitespace, cuts them to MAX_TAG_LENGTH characters and drops empty or repeated ones (ignoring case). */
export function normalizeTags(tags: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    const tag = [...raw.trim().replace(/\s+/g, ' ')].slice(0, MAX_TAG_LENGTH).join('').trim();
    const folded = tag.toLocaleLowerCase();
    if (!tag || seen.has(folded)) continue;
    seen.add(folded);
    result.push(tag);
  }
  return result;
}

const CHUNK_KEY = new RegExp(`^${CHUNK_PREFIX}\\d+$`);

function newRevision(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export class MetadataStore {
  private data: Metadata = { tags: new Map() };
  private readonly dirty = new Set<string>();
  /** False until a complete, readable snapshot was loaded; no saves happen before that. */
  private ready = false;
  private savedRevision: string | undefined;
  /** Number of chunks written by the last save we know of, so shrinking can remove the rest. */
  private savedChunkCount = 0;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private lastSaveAt = -Infinity;
  private saving: Promise<void> = Promise.resolve();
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

  getTags(key: string): string[] {
    return [...(this.data.tags.get(key) ?? [])];
  }

  /** Every tag in use with the number of keys that carry it, most used first, then by name. */
  allTags(): { tag: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const tags of this.data.tags.values()) {
      for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return [...counts]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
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
    const ratio = bytes / QUOTA_BYTES;
    return { bytes, quota: QUOTA_BYTES, ratio, nearLimit: ratio >= NEAR_LIMIT_RATIO };
  }

  /** Saves pending edits now (e.g. when the page is hidden). */
  async flush(): Promise<void> {
    clearTimeout(this.saveTimer);
    this.saveTimer = undefined;
    await this.enqueueSave();
  }

  private emitChange(): void {
    for (const listener of this.changeListeners) listener();
  }

  private emitError(error: StoreError): void {
    for (const listener of this.errorListeners) listener(error);
  }

  private async reload(): Promise<void> {
    const assembled = assemble(await this.area.get(null));
    if (assembled.state === 'incomplete') return; // wait for the rest of the save to arrive
    if (assembled.state === 'empty') {
      this.applySnapshot({ tags: new Map() }, undefined, 0);
      return;
    }
    let snapshot: Metadata;
    try {
      snapshot = decodeMetadata(assembled.text);
    } catch (error) {
      this.ready = false;
      this.emitError({ type: 'unreadable', message: (error as Error).message });
      return;
    }
    this.applySnapshot(snapshot, assembled.revision, assembled.chunkCount);
  }

  /** Takes a saved snapshot as the new state, keeping local edits that are not saved yet. */
  private applySnapshot(snapshot: Metadata, revision: string | undefined, chunkCount: number): void {
    for (const key of this.dirty) {
      const local = this.data.tags.get(key);
      if (local) snapshot.tags.set(key, local);
      else snapshot.tags.delete(key);
    }
    this.data = snapshot;
    this.savedRevision = revision;
    this.savedChunkCount = chunkCount;
    const wasReady = this.ready;
    this.ready = true;
    this.emitChange();
    if (!wasReady && this.dirty.size > 0) this.scheduleSave();
  }

  private async handleChanges(changes: Record<string, chrome.storage.StorageChange>): Promise<void> {
    const touched = Object.keys(changes).some((key) => key === MANIFEST_KEY || CHUNK_KEY.test(key));
    if (!touched) return;
    const manifest = changes[MANIFEST_KEY]?.newValue as { r?: string } | undefined;
    if (manifest?.r !== undefined && manifest.r === this.savedRevision) return; // our own save
    await this.saving;
    await this.reload();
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

  private enqueueSave(): Promise<void> {
    this.saving = this.saving.then(() => this.save());
    return this.saving;
  }

  private async save(): Promise<void> {
    if (!this.ready || this.dirty.size === 0) return;
    const revision = newRevision();
    const items = toItems(encodeMetadata(this.data), revision);
    const bytes = Object.entries(items).reduce((sum, [key, value]) => sum + itemBytes(key, value), 0);
    if (bytes > QUOTA_BYTES) {
      this.emitError({ type: 'quota', bytes });
      return;
    }

    const chunkCount = Object.keys(items).length - 1;
    const savedKeys = new Set(this.dirty);
    this.dirty.clear();
    this.lastSaveAt = Date.now();
    try {
      // Mark the revision first so the onChanged echo of this write is recognized as ours.
      const previousRevision = this.savedRevision;
      this.savedRevision = revision;
      try {
        await this.area.set(items);
      } catch (error) {
        this.savedRevision = previousRevision;
        throw error;
      }
      const stale = [];
      for (let index = chunkCount; index < this.savedChunkCount; index += 1) stale.push(chunkKey(index));
      this.savedChunkCount = chunkCount;
      if (stale.length > 0) await this.area.remove(stale);
    } catch (error) {
      for (const key of savedKeys) this.dirty.add(key);
      this.emitError({ type: 'write', message: (error as Error).message });
      this.scheduleSave();
    }
  }
}
