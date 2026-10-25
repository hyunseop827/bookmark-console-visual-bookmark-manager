// In-memory chrome.storage.sync with the same size limits, for unit tests.
import { QUOTA_BYTES, QUOTA_BYTES_PER_ITEM, itemBytes } from '../../../src/storage/codec';
import type { SyncArea } from '../../../src/storage/metadata-store';

type Listener = (changes: Record<string, chrome.storage.StorageChange>) => void;

export class FakeSyncArea implements SyncArea {
  readonly items = new Map<string, unknown>();
  readonly setCalls: Record<string, unknown>[] = [];
  readonly removeCalls: string[][] = [];
  failNextSet: Error | undefined;
  private readonly listeners = new Set<Listener>();

  onChanged = {
    addListener: (listener: Listener) => void this.listeners.add(listener),
  };

  async get(keys?: string | string[] | null): Promise<Record<string, unknown>> {
    const wanted = keys == null ? [...this.items.keys()] : typeof keys === 'string' ? [keys] : keys;
    const result: Record<string, unknown> = {};
    for (const key of wanted) if (this.items.has(key)) result[key] = structuredClone(this.items.get(key));
    return result;
  }

  async set(items: Record<string, unknown>): Promise<void> {
    if (this.failNextSet) {
      const error = this.failNextSet;
      this.failNextSet = undefined;
      throw error;
    }
    for (const [key, value] of Object.entries(items)) {
      if (itemBytes(key, value) > QUOTA_BYTES_PER_ITEM) throw new Error(`QUOTA_BYTES_PER_ITEM quota exceeded: ${key}`);
    }
    const next = new Map(this.items);
    for (const [key, value] of Object.entries(items)) next.set(key, structuredClone(value));
    if (this.bytesOf(next) > QUOTA_BYTES) throw new Error('QUOTA_BYTES quota exceeded');
    this.setCalls.push(items);
    this.write(items, []);
  }

  async remove(keys: string | string[]): Promise<void> {
    const list = typeof keys === 'string' ? [keys] : keys;
    this.removeCalls.push(list);
    this.write({}, list);
  }

  async getBytesInUse(keys?: string | string[] | null): Promise<number> {
    if (keys == null) return this.bytesOf(this.items);
    const list = typeof keys === 'string' ? [keys] : keys;
    return this.bytesOf(new Map(list.filter((key) => this.items.has(key)).map((key) => [key, this.items.get(key)])));
  }

  /** Simulates a write made by another PC: changes the data and fires onChanged without set(). */
  remoteWrite(items: Record<string, unknown>, removed: string[] = []): void {
    this.write(items, removed);
  }

  private bytesOf(map: Map<string, unknown>): number {
    let sum = 0;
    for (const [key, value] of map) sum += itemBytes(key, value);
    return sum;
  }

  private write(items: Record<string, unknown>, removed: string[]): void {
    const changes: Record<string, chrome.storage.StorageChange> = {};
    for (const [key, value] of Object.entries(items)) {
      changes[key] = { oldValue: this.items.get(key), newValue: structuredClone(value) };
      this.items.set(key, structuredClone(value));
    }
    for (const key of removed) {
      if (!this.items.has(key)) continue;
      changes[key] = { oldValue: this.items.get(key) };
      this.items.delete(key);
    }
    if (Object.keys(changes).length === 0) return;
    // Chrome delivers onChanged asynchronously.
    queueMicrotask(() => {
      for (const listener of this.listeners) listener(changes);
    });
  }
}
