// Web previews: the image a page names for itself (og:image, twitter:image...), fetched by the
// gallery straight from the bookmarked site once the user grants access to websites (optional host
// permissions), without cookies. Results are cached per PC in chrome.storage.local by URL key:
// an image for 30 days, none for 7 days, a failed request (offline, timeout) for a day so dead
// sites are not asked on every visit.
import { RequestLimiter } from './request-limiter';

export const FOUND_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const MISSING_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const FAILED_TTL_MS = 24 * 60 * 60 * 1000;
export const MAX_REQUESTS = 4;
/** Only the start of a page is read: the image is named in its head. */
export const MAX_PAGE_BYTES = 1024 * 1024;
export const TIMEOUT_MS = 10_000;
/** The origins the user grants to turn web previews on. */
export const PREVIEW_ORIGINS = ['http://*/*', 'https://*/*'];
const KEY_PREFIX = 'og:';

/** Meta tags naming the page's image, most preferred first, then <link rel="image_src">. */
const META_NAMES = ['og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src'];
const HTML_TYPES = ['text/html', 'application/xhtml+xml'];

/** A cached answer: the image or null, when it was stored (ms since 1970), and 1 when the request failed. */
interface Entry {
  u: string | null;
  t: number;
  e?: 1;
}

/** The parts of chrome.storage.local used (a fake implements it in unit tests). */
export interface LocalArea {
  get(keys: null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

/** True for an http: or https: address, the only images used. */
export function isWebImageUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
    if (name[0] === '#') {
      const code = name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    return ENTITIES[name.toLowerCase()] ?? whole;
  });
}

/** The attributes of one start tag's text (names in lower case, values with entities decoded). */
function attributesOf(tag: string): Map<string, string> {
  const attributes = new Map<string, string>();
  const pattern = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  // Skip the tag name.
  pattern.lastIndex = tag.search(/\s|$/);
  for (let match = pattern.exec(tag); match; match = pattern.exec(tag)) {
    const name = match[1]!.toLowerCase();
    if (!attributes.has(name)) attributes.set(name, decodeEntities(match[2] ?? match[3] ?? match[4] ?? ''));
  }
  return attributes;
}

/**
 * Text that is not markup, as an HTML parser sees it: comments, and the contents of scripts,
 * styles, titles and text areas, each up to its end or, when it is not closed, the end of the page.
 */
const NOT_MARKUP = /<!--[\s\S]*?(?:-->|$)|<(script|style|title|textarea)\b[\s\S]*?(?:<\/\1\s*>|$)/gi;
/** A <meta> or <link> start tag; a quoted attribute value may hold ">". */
const PREVIEW_TAG = /<(?:meta|link)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;

/**
 * The image `html` names for itself, as an absolute http(s) address resolved against `pageUrl`, or
 * undefined. Text that is not markup (NOT_MARKUP) is skipped, so tags written in it are not taken.
 */
export function findPreviewImage(html: string, pageUrl: string): string | undefined {
  const text = html.replace(NOT_MARKUP, ' ');
  const found = new Map<string, string>();
  for (const [tag] of text.matchAll(PREVIEW_TAG)) {
    const attributes = attributesOf(tag);
    if (/^<link/i.test(tag)) {
      const rel = (attributes.get('rel') ?? '').toLowerCase().split(/\s+/);
      const href = attributes.get('href');
      if (rel.includes('image_src') && href && !found.has('image_src')) found.set('image_src', href);
      continue;
    }
    const name = (attributes.get('property') ?? attributes.get('name') ?? '').toLowerCase();
    const content = attributes.get('content');
    if (META_NAMES.includes(name) && content && !found.has(name)) found.set(name, content);
  }
  for (const name of [...META_NAMES, 'image_src']) {
    const value = found.get(name)?.trim();
    if (!value) continue;
    try {
      const url = new URL(value, pageUrl).href;
      if (isWebImageUrl(url)) return url;
    } catch {
      // Not an address: try the next one.
    }
  }
  return undefined;
}

/** Reads at most `limit` bytes of `response`'s body as text, in the charset its type names (else UTF-8). */
async function readStart(response: Response, limit: number): Promise<string> {
  const charset = /charset\s*=\s*"?([^";\s]+)/i.exec(response.headers.get('content-type') ?? '')?.[1];
  let decoder: TextDecoder;
  try {
    decoder = new TextDecoder(charset ?? 'utf-8');
  } catch {
    decoder = new TextDecoder('utf-8');
  }
  const reader = response.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < limit) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  void reader.cancel().catch(() => {});
  const bytes = new Uint8Array(Math.min(size, limit));
  let offset = 0;
  for (const chunk of chunks) {
    const part = chunk.subarray(0, bytes.length - offset);
    bytes.set(part, offset);
    offset += part.length;
    if (offset >= bytes.length) break;
  }
  return decoder.decode(bytes);
}

function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false;
  const { u, t, e } = value as Record<string, unknown>;
  return (u === null || isWebImageUrl(u)) && typeof t === 'number' && (e === undefined || (e === 1 && u === null));
}

export class WebPreviews {
  private readonly entries = new Map<string, Entry>();
  private readonly pending = new Map<string, Promise<string | null>>();
  private readonly limiter = new RequestLimiter(MAX_REQUESTS);

  constructor(
    private readonly area: LocalArea,
    private readonly fetcher: (url: string, init: RequestInit) => Promise<Response> = (url, init) => fetch(url, init),
    private readonly now: () => number = Date.now,
  ) {}

  /** Reads the cache from storage (entries that are not well formed are ignored). */
  async load(): Promise<void> {
    const stored = await this.area.get(null);
    for (const [key, value] of Object.entries(stored)) {
      if (key.startsWith(KEY_PREFIX) && isEntry(value)) this.entries.set(key.slice(KEY_PREFIX.length), value);
    }
  }

  /**
   * The cached preview of URL key `key`: its image, null when it has none (or the request failed),
   * undefined when unknown or expired (also when stored "later" than now: the clock was set back).
   */
  get(key: string): string | null | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    const ttl = entry.u !== null ? FOUND_TTL_MS : entry.e ? FAILED_TTL_MS : MISSING_TTL_MS;
    const age = this.now() - entry.t;
    return age >= 0 && age < ttl ? entry.u : undefined;
  }

  /** The preview of `pageUrl` (URL key `key`), fetched when not cached. Requests for the same key share one. */
  request(key: string, pageUrl: string): Promise<string | null> {
    const cached = this.get(key);
    if (cached !== undefined) return Promise.resolve(cached);
    let pending = this.pending.get(key);
    if (!pending) {
      pending = this.fetchPreview(key, pageUrl).finally(() => this.pending.delete(key));
      this.pending.set(key, pending);
    }
    return pending;
  }

  private async fetchPreview(key: string, pageUrl: string): Promise<string | null> {
    let entry: Entry;
    try {
      const found = await this.limiter.run(() => this.lookUp(pageUrl));
      entry = { u: found, t: this.now() };
    } catch {
      entry = { u: null, t: this.now(), e: 1 };
    }
    this.entries.set(key, entry);
    try {
      await this.area.set({ [KEY_PREFIX + key]: entry });
    } catch {
      // Kept in memory for this page.
    }
    return entry.u;
  }

  /** The image of the page, or null when it has none; throws when the page could not be fetched. */
  private async lookUp(pageUrl: string): Promise<string | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await this.fetcher(pageUrl, { credentials: 'omit', redirect: 'follow', signal: controller.signal });
      const type = (response.headers.get('content-type') ?? '').split(';')[0]!.trim().toLowerCase();
      if (!response.ok || !HTML_TYPES.includes(type)) {
        void response.body?.cancel().catch(() => {});
        return null;
      }
      const html = await readStart(response, MAX_PAGE_BYTES);
      return findPreviewImage(html, response.url || pageUrl) ?? null;
    } finally {
      clearTimeout(timer);
    }
  }
}
