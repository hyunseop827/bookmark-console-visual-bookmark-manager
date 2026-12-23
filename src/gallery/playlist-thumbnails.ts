// Thumbnails of YouTube playlists, asked from YouTube's oEmbed endpoint (it allows extension pages
// by CORS, so it needs no host permission of its own) and cached per PC in chrome.storage.local, by
// playlist id: found thumbnails for 30 days, none found for a day. A failed request (offline, or cut
// off while reading the answer) is not cached, so the next load asks again (076: not before, however
// often its tile comes near); nor is one stopped when previews go off (076). The gallery asks, and
// shows what it found, only while previews are on (061: the access to websites the user grants).
import { CacheWriter } from './cache-writer';
import { RequestCancelled, RequestLimiter } from './request-limiter';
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
  remove(keys: string[]): Promise<void>;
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
  /**
   * The ids whose request failed since forgetFailures() (076): not asked again until then, as each of
   * their tiles coming near the screen again would. Kept in this page only.
   */
  private readonly failed = new Set<string>();
  private readonly limiter = new RequestLimiter(MAX_REQUESTS);
  /** Answers go to storage together (076). */
  private readonly writer: CacheWriter;
  /** Set by close(): YouTube is not asked from then. */
  private closed = false;

  constructor(
    private readonly area: LocalArea,
    private readonly fetcher: (url: string, init: RequestInit) => Promise<Response> = (url, init) => fetch(url, init),
    private readonly now: () => number = Date.now,
  ) {
    this.writer = new CacheWriter(area);
  }

  /**
   * Reads the cache from storage. Entries expired, or not well formed, go out of it (080): those of
   * bookmarks gone are never asked for again, and stayed on the PC for good.
   */
  async load(): Promise<void> {
    const gone: string[] = [];
    for (const [key, value] of Object.entries(await this.area.get(null))) {
      if (!key.startsWith(KEY_PREFIX)) continue;
      if (isEntry(value) && this.isFresh(value)) this.entries.set(key.slice(KEY_PREFIX.length), value);
      else gone.push(key);
    }
    // Not waited for, nor missed: refused, they go the next time.
    if (gone.length > 0) this.area.remove(gone).catch(() => undefined);
  }

  /** Whether `entry` still counts. One stored "later" than now (the clock was set back) does not. */
  private isFresh(entry: Entry): boolean {
    const age = this.now() - entry.t;
    return age >= 0 && age < (entry.u === null ? MISSING_TTL_MS : FOUND_TTL_MS);
  }

  /** The cached thumbnail of `id`: its URL, null when it has none, undefined when unknown or expired. */
  get(id: string): string | null | undefined {
    const entry = this.entries.get(id);
    return entry && this.isFresh(entry) ? entry.u : undefined;
  }

  /**
   * The thumbnail of `id`, asked from YouTube when not cached: its URL, null when it has none, or
   * undefined when the request failed or was stopped by cancelAll() (or asked for after close()).
   * Requests for the same id share one; one that failed is not sent again before forgetFailures().
   */
  request(id: string): Promise<string | null | undefined> {
    const cached = this.get(id);
    if (cached !== undefined) return Promise.resolve(cached);
    if (this.failed.has(id) || this.closed) return Promise.resolve(undefined);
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

  /** Lets the requests that failed be sent again (076: when the gallery loads, as before, or previews turn on). */
  forgetFailures(): void {
    this.failed.clear();
  }

  /** Writes the answers not written to storage yet, now (when the page goes away). */
  flush(): Promise<void> {
    return this.writer.flush();
  }

  /**
   * Stops every request and writes no answer from now, not even one come in already (076: before
   * 모두 초기화 clears storage.local; the page opens again after it). YouTube is not asked after it.
   */
  close(): void {
    this.closed = true;
    this.cancelAll();
    this.writer.close();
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
    } catch (error) {
      // Failed, or stopped (RequestCancelled): not cached. Only a failure waits for forgetFailures().
      if (!(error instanceof RequestCancelled)) this.failed.add(id);
      return undefined;
    }
    const entry = { u: found, t: this.now() };
    this.entries.set(id, entry);
    this.writer.write(KEY_PREFIX + id, entry);
    return found;
  }
}
