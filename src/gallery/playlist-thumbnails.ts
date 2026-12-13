// Thumbnails of YouTube playlists, asked from YouTube's oEmbed endpoint (it allows extension pages
// by CORS, so it needs no host permission of its own) and cached per PC in chrome.storage.local, by
// playlist id: found thumbnails for 30 days, none found for a day. A failed request (offline, or cut
// off while reading the answer) is not cached, so the next load asks again; nor is one stopped when
// previews go off (076). The gallery asks, and shows what it found, only while previews are on (061:
// the access to websites the user grants).
import { CacheWriter } from './cache-writer';
import { RequestLimiter } from './request-limiter';
import { isYouTubeImageUrl, playlistOembedUrl } from './youtube';

export const FOUND_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const MISSING_TTL_MS = 24 * 60 * 60 * 1000;
/** At most this many oEmbed requests run at once; the others wait their turn. */
export const MAX_REQUESTS = 4;
const KEY_PREFIX = 'ytpl:';

/** A cached answer: the thumbnail URL or null when there is none, and when it was stored (ms since 1970). */
interface Entry {
  u: string | null;
  t: number;
}

/** The parts of chrome.storage.local used (a fake implements it in unit tests). */
export interface LocalArea {
  get(keys: null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

/** A stored entry, its thumbnail checked again like a fresh answer. */
function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false;
  const { u, t } = value as Record<string, unknown>;
  return (u === null || isYouTubeImageUrl(u)) && typeof t === 'number';
}

export class PlaylistThumbnails {
  private readonly entries = new Map<string, Entry>();
  private readonly pending = new Map<string, Promise<string | null | undefined>>();
  private readonly limiter = new RequestLimiter(MAX_REQUESTS);
  /** Answers go to storage together (076). */
  private readonly writer: CacheWriter;

  constructor(
    private readonly area: LocalArea,
    private readonly fetcher: (url: string, init: RequestInit) => Promise<Response> = (url, init) => fetch(url, init),
    private readonly now: () => number = Date.now,
  ) {
    this.writer = new CacheWriter(area);
  }

  /** Reads the cache from storage (entries that are not well formed are ignored). */
  async load(): Promise<void> {
    const stored = await this.area.get(null);
    for (const [key, value] of Object.entries(stored)) {
      if (key.startsWith(KEY_PREFIX) && isEntry(value)) this.entries.set(key.slice(KEY_PREFIX.length), value);
    }
  }

  /**
   * The cached thumbnail of `id`: its URL, null when it has none, undefined when unknown or expired.
   * An entry stored "later" than now (the clock was set back) counts as expired.
   */
  get(id: string): string | null | undefined {
    const entry = this.entries.get(id);
    if (!entry) return undefined;
    const ttl = entry.u === null ? MISSING_TTL_MS : FOUND_TTL_MS;
    const age = this.now() - entry.t;
    return age >= 0 && age < ttl ? entry.u : undefined;
  }

  /**
   * The thumbnail of `id`, asked from YouTube when not cached: its URL, null when it has none, or
   * undefined when the request failed or was stopped by cancelAll(). Requests for the same id share one.
   */
  request(id: string): Promise<string | null | undefined> {
    const cached = this.get(id);
    if (cached !== undefined) return Promise.resolve(cached);
    let pending = this.pending.get(id);
    if (!pending) {
      const fetched: Promise<string | null | undefined> = this.fetchThumbnail(id).finally(() => {
        // Not one asked for after a cancelAll() meanwhile.
        if (this.pending.get(id) === fetched) this.pending.delete(id);
      });
      pending = fetched;
      this.pending.set(id, fetched);
    }
    return pending;
  }

  /**
   * Stops every request (076: previews turned off): the waiting ones are not sent, the ones under way
   * are cut off. Each ends as failed (undefined), not cached, so it is asked again when asked for.
   */
  cancelAll(): void {
    this.pending.clear();
    this.limiter.cancel();
  }

  /** Writes the answers not written to storage yet, now (when the page goes away). */
  flush(): Promise<void> {
    return this.writer.flush();
  }

  private async fetchThumbnail(id: string): Promise<string | null | undefined> {
    let found: string | null;
    try {
      found = await this.limiter.run(async (signal) => {
        const response = await this.fetcher(playlistOembedUrl(id), { signal });
        if (!response.ok) return null;
        try {
          const body: unknown = await response.json();
          const url = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).thumbnail_url : undefined;
          return isYouTubeImageUrl(url) ? url : null;
        } catch (error) {
          // Not JSON: no thumbnail. Anything else (the answer cut off) is a failed request.
          if (error instanceof SyntaxError) return null;
          throw error;
        }
      });
    } catch {
      // Failed, or stopped (RequestCancelled): not cached.
      return undefined;
    }
    const entry = { u: found, t: this.now() };
    this.entries.set(id, entry);
    this.writer.write(KEY_PREFIX + id, entry);
    return found;
  }
}
