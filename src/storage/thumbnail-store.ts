// Thumbnail addresses chosen for bookmarks, kept in chrome.storage.sync so every PC shows them. Each
// URL key (url-key.ts) has its own item "th.<key>" holding the address, apart from the tag document
// (codec.ts: "m", "c0"...): older versions that do not know these items ignore them and keep
// reading and saving tags. Addresses are set one at a time by hand, so each change is written at
// once (one write), after checking that it fits in the sync quota.
import { QUOTA_BYTES, itemBytes } from './codec';

/** Longest thumbnail address kept, in characters. */
export const MAX_THUMBNAIL_URL_LENGTH = 1000;
const KEY_PREFIX = 'th.';

/** The parts of chrome.storage.sync used (a fake implements it in unit tests). */
export interface ThumbnailArea {
  get(keys: null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string): Promise<void>;
  getBytesInUse(keys?: string | string[] | null): Promise<number>;
  onChanged: {
    addListener(callback: (changes: Record<string, chrome.storage.StorageChange>) => void): void;
  };
}

export type ThumbnailUrlResult = { ok: true; url: string } | { ok: false; message: string };

/**
 * Checks a typed thumbnail address: trimmed, an http: or https: URL of at most
 * MAX_THUMBNAIL_URL_LENGTH characters. The address kept is its normalized form.
 */
export function normalizeThumbnailUrl(raw: string): ThumbnailUrlResult {
  const value = raw.trim();
  if (value === '') return { ok: false, message: '이미지 주소를 넣어 주세요.' };
  if ([...value].length > MAX_THUMBNAIL_URL_LENGTH) {
    return { ok: false, message: `주소가 너무 깁니다(${MAX_THUMBNAIL_URL_LENGTH.toLocaleString('ko-KR')}자까지).` };
  }
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return { ok: false, message: 'http:// 또는 https:// 이미지 주소를 넣어 주세요.' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, message: 'http:// 또는 https:// 이미지 주소를 넣어 주세요.' };
  }
  return { ok: true, url: parsed.href };
}

/** Thrown by set() when the address does not fit in what is left of the sync quota. */
export class ThumbnailQuotaError extends Error {
  constructor() {
    super('썸네일 주소를 저장할 공간이 없습니다.');
  }
}

export class ThumbnailStore {
  private readonly urls = new Map<string, string>();
  private readonly listeners = new Set<(keys: string[]) => void>();

  private constructor(private readonly area: ThumbnailArea) {}

  static async open(area: ThumbnailArea = chrome.storage.sync): Promise<ThumbnailStore> {
    const store = new ThumbnailStore(area);
    area.onChanged.addListener((changes) => store.handleChanges(changes));
    const items = await area.get(null);
    for (const [item, value] of Object.entries(items)) {
      if (item.startsWith(KEY_PREFIX) && typeof value === 'string') store.urls.set(item.slice(KEY_PREFIX.length), value);
    }
    return store;
  }

  /** The thumbnail address chosen for URL key `key`, if any. */
  get(key: string): string | undefined {
    return this.urls.get(key);
  }

  /**
   * Sets (or, with undefined, removes) the address of `key` and writes it to storage.sync. Throws
   * ThumbnailQuotaError when it does not fit, or the error of the write.
   */
  async set(key: string, url: string | undefined): Promise<void> {
    const previous = this.urls.get(key);
    if (previous === url) return;
    const item = KEY_PREFIX + key;
    if (url !== undefined) {
      const otherBytes = (await this.area.getBytesInUse(null)) - (await this.area.getBytesInUse(item));
      if (otherBytes + itemBytes(item, url) > QUOTA_BYTES) throw new ThumbnailQuotaError();
    }
    // Known before the write, so its onChanged echo (which may come first) is not a change.
    this.remember(key, url);
    try {
      if (url === undefined) await this.area.remove(item);
      else await this.area.set({ [item]: url });
    } catch (error) {
      this.remember(key, previous);
      throw error;
    }
    this.emit([key]);
  }

  /** Calls `listener` with the URL keys whose address changed (here or on another PC). */
  onChange(listener: (keys: string[]) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private handleChanges(changes: Record<string, chrome.storage.StorageChange>): void {
    const changed: string[] = [];
    for (const [item, { newValue }] of Object.entries(changes)) {
      if (!item.startsWith(KEY_PREFIX)) continue;
      const key = item.slice(KEY_PREFIX.length);
      const url = typeof newValue === 'string' ? newValue : undefined;
      if (this.urls.get(key) === url) continue; // already known (the echo of a write here)
      this.remember(key, url);
      changed.push(key);
    }
    if (changed.length > 0) this.emit(changed);
  }

  private remember(key: string, url: string | undefined): void {
    if (url === undefined) this.urls.delete(key);
    else this.urls.set(key, url);
  }

  private emit(keys: string[]): void {
    for (const listener of this.listeners) listener(keys);
  }
}
