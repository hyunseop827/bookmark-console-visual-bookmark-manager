// Thumbnails of YouTube playlists, asked from YouTube's oEmbed endpoint (it allows extension pages
// by CORS, so no host permission is needed) and cached per PC in chrome.storage.local, by playlist
// id: found thumbnails for 30 days, none found for a day. A failed request (offline) is not cached,
// so the next load asks again.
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

function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false;
  const { u, t } = value as Record<string, unknown>;
  return (u === null || typeof u === 'string') && typeof t === 'number';
}

export class PlaylistThumbnails {
  private readonly entries = new Map<string, Entry>();
  private readonly pending = new Map<string, Promise<string | null | undefined>>();
  private running = 0;
  private readonly waiting: (() => void)[] = [];

  constructor(
    private readonly area: LocalArea,
    private readonly fetcher: (url: string) => Promise<Response> = (url) => fetch(url),
    private readonly now: () => number = Date.now,
  ) {}

  /** Reads the cache from storage (entries that are not well formed are ignored). */
  async load(): Promise<void> {
    const stored = await this.area.get(null);
    for (const [key, value] of Object.entries(stored)) {
      if (key.startsWith(KEY_PREFIX) && isEntry(value)) this.entries.set(key.slice(KEY_PREFIX.length), value);
    }
  }

  /** The cached thumbnail of `id`: its URL, null when it has none, undefined when unknown or expired. */
  get(id: string): string | null | undefined {
    const entry = this.entries.get(id);
    if (!entry) return undefined;
    const ttl = entry.u === null ? MISSING_TTL_MS : FOUND_TTL_MS;
    return this.now() - entry.t < ttl ? entry.u : undefined;
  }

  /**
   * The thumbnail of `id`, asked from YouTube when not cached: its URL, null when it has none, or
   * undefined when the request failed. Requests for the same id share one.
   */
  request(id: string): Promise<string | null | undefined> {
    const cached = this.get(id);
    if (cached !== undefined) return Promise.resolve(cached);
    let pending = this.pending.get(id);
    if (!pending) {
      pending = this.fetchThumbnail(id).finally(() => this.pending.delete(id));
      this.pending.set(id, pending);
    }
    return pending;
  }

  private async fetchThumbnail(id: string): Promise<string | null | undefined> {
    await this.turn();
    let found: string | null;
    try {
      const response = await this.fetcher(playlistOembedUrl(id));
      found = null;
      if (response.ok) {
        try {
          const body: unknown = await response.json();
          const url = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).thumbnail_url : undefined;
          if (isYouTubeImageUrl(url)) found = url;
        } catch {
          // Not JSON: no thumbnail.
        }
      }
    } catch {
      return undefined;
    } finally {
      this.done();
    }
    const entry = { u: found, t: this.now() };
    this.entries.set(id, entry);
    try {
      await this.area.set({ [KEY_PREFIX + id]: entry });
    } catch {
      // Kept in memory for this page; asked again next time.
    }
    return found;
  }

  /** Waits until fewer than MAX_REQUESTS requests run. */
  private turn(): Promise<void> {
    if (this.running < MAX_REQUESTS) {
      this.running += 1;
      return Promise.resolve();
    }
    return new Promise((resolve) => this.waiting.push(resolve));
  }

  /** Ends a request: the next waiting one takes its place. */
  private done(): void {
    const next = this.waiting.shift();
    if (next) next();
    else this.running -= 1;
  }
}
