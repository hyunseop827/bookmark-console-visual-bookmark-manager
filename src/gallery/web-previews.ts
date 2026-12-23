// Web previews: the image a page names for itself (og:image, twitter:image...), fetched by the
// gallery straight from the bookmarked site once the user grants access to websites (optional host
// permissions), without cookies. Results are cached per PC in chrome.storage.local by URL key:
// an image for 30 days, none for 7 days, a failed request (offline, timeout) for a day so dead
// sites are not asked on every visit. Requests stopped when previews go off (076) are not cached.
import { CacheWriter } from './cache-writer';
import { RequestCancelled, RequestLimiter } from './request-limiter';

export const FOUND_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const MISSING_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const FAILED_TTL_MS = 24 * 60 * 60 * 1000;
export const MAX_REQUESTS = 4;
/** Only the start of a page is read: the image is named in its head. */
export const MAX_PAGE_BYTES = 1024 * 1024;
const TIMEOUT_MS = 10_000;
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
  remove(keys: string[]): Promise<void>;
}

/** Name endings of hosts on the local network (besides names without a dot). */
const LOCAL_SUFFIXES = ['.localhost', '.local', '.internal', '.lan', '.home.arpa', '.intranet'];
/** IPv4 ranges that are not on the public internet, as [first octets, prefix length]. */
const PRIVATE_IPV4: [number[], number][] = [
  [[0], 8],
  [[10], 8],
  [[100, 64], 10],
  [[127], 8],
  [[169, 254], 16],
  [[172, 16], 12],
  [[192, 0, 0], 24],
  [[192, 168], 16],
  [[198, 18], 15],
  [[224], 3],
];

function isPublicIpv4(octets: number[]): boolean {
  const address = ((octets[0]! << 24) | (octets[1]! << 16) | (octets[2]! << 8) | octets[3]!) >>> 0;
  return !PRIVATE_IPV4.some(([start, bits]) => {
    const base = ((start[0] ?? 0) << 24 | (start[1] ?? 0) << 16 | (start[2] ?? 0) << 8) >>> 0;
    return (address ^ base) >>> (32 - bits) === 0;
  });
}

/**
 * True for an http: or https: address on the public internet: the only pages fetched and images
 * used for previews. Hosts on the local network (single names, local name endings, private,
 * loopback, link-local and reserved IPs) are not, so the gallery sends no request to routers or
 * other devices at home or at work. A public name that resolves to a local IP cannot be told here.
 */
export function isPublicWebUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  const host = url.hostname.toLowerCase().replace(/\.+$/, '');
  if (host.startsWith('[')) return /^\[[23][0-9a-f]{3}:/.test(host); // IPv6: global unicast 2000::/3 only
  const ipv4 = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host);
  if (ipv4) return isPublicIpv4(ipv4.slice(1).map(Number));
  return host.includes('.') && !LOCAL_SUFFIXES.some((suffix) => host.endsWith(suffix));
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

/** Elements whose content is text, not markup, up to their end tag (or the end of the page). */
const TEXT_ELEMENTS = new Set(['script', 'style', 'title', 'textarea']);

function isSpace(char: string | undefined): boolean {
  return char === ' ' || char === '\t' || char === '\n' || char === '\r' || char === '\f';
}

interface Tag {
  /** In lower case. */
  name: string;
  /** Names in lower case (the first of repeated ones kept), values with character references decoded. */
  attributes: Map<string, string>;
  /** An end tag: only the head's is told (076, holdsHeadEnd), with no attributes. */
  end?: true;
}

/**
 * The start tags of `html`, and the end tag of its head (076), read in one pass the way an HTML parser
 * splits it up (simplified): comments, declarations (<!...>, <?...>), other end tags and the contents
 * of TEXT_ELEMENTS are skipped, and an attribute value runs to its closing quote, or, unquoted, to a
 * space or ">". What is left open (a comment, a quote, a title...) runs to the end of the page. Each
 * character is read a bounded number of times, so long or broken pages take time in proportion to
 * their length.
 */
function* tags(html: string): Generator<Tag> {
  const length = html.length;
  /**
   * Where each text was found last (the end of the page when it is not there). Searches only move
   * forward, so a later search from before that place finds the same one: no stretch of the page
   * is searched twice for the same text, even for text that is never there.
   */
  const lastFound = new Map<string, number>();
  /** Index of `text` from `from`, or the end of the page. */
  const find = (text: string, from: number) => {
    const known = lastFound.get(text);
    if (known !== undefined && known >= from) return known;
    const index = html.indexOf(text, from);
    const found = index < 0 ? length : index;
    lastFound.set(text, found);
    return found;
  };
  let i = 0;
  while (i < length) {
    i = find('<', i) + 1;
    if (i > length) return;
    const next = html[i];
    if (html.startsWith('!--', i)) {
      // "<!-->" and "<!--->" are empty comments that end right there; others end at the first
      // "-->" or "--!>" (a parse error HTML parsers accept).
      if (html.startsWith('>', i + 3)) i += 4;
      else if (html.startsWith('->', i + 3)) i += 5;
      else i = Math.min(length, find('-->', i + 3) + 3, find('--!>', i + 3) + 4);
      continue;
    }
    if (next === '!' || next === '?' || next === '/') {
      // From the "<": an end tag of the head is told once its name has ended.
      const headEnd = next === '/' && HEAD_END_TAG.test(html.slice(i - 1, i - 1 + HEAD_END_BACK + 1));
      i = Math.min(length, find('>', i) + 1);
      if (headEnd) yield { name: 'head', attributes: new Map(), end: true };
      continue;
    }
    if (next === undefined || !/[a-z]/i.test(next)) continue;

    let end = i;
    while (end < length && !isSpace(html[end]) && html[end] !== '/' && html[end] !== '>') end += 1;
    const name = html.slice(i, end).toLowerCase();
    const attributes = new Map<string, string>();
    i = end;
    while (i < length) {
      const char = html[i]!;
      if (char === '>') {
        i += 1;
        break;
      }
      if (isSpace(char) || char === '/') {
        i += 1;
        continue;
      }
      // An attribute name runs to a space, "/", ">" or "=" (but takes a leading "=" as a letter).
      end = i + 1;
      while (end < length && !isSpace(html[end]) && html[end] !== '/' && html[end] !== '>' && html[end] !== '=') end += 1;
      const attribute = html.slice(i, end).toLowerCase();
      i = end;
      while (isSpace(html[i])) i += 1;
      let value = '';
      if (html[i] === '=') {
        i += 1;
        while (isSpace(html[i])) i += 1;
        const quote = html[i];
        if (quote === '"' || quote === "'") {
          end = find(quote, i + 1);
          value = html.slice(i + 1, end);
          i = Math.min(length, end + 1);
        } else {
          end = i;
          while (end < length && !isSpace(html[end]) && html[end] !== '>') end += 1;
          value = html.slice(i, end);
          i = end;
        }
      }
      if (!attributes.has(attribute)) attributes.set(attribute, decodeEntities(value));
    }
    yield { name, attributes };

    if (TEXT_ELEMENTS.has(name)) {
      // Its content is text: go on from its end tag (skipped as an end tag on the next round).
      const close = new RegExp(`</${name}(?=[\\t\\n\\f\\r />]|$)`, 'gi');
      close.lastIndex = i;
      i = close.exec(html)?.index ?? length;
    }
  }
}

/**
 * The image `html` names for itself, as an absolute public http(s) address (isPublicWebUrl)
 * resolved against `pageUrl`, or undefined. Only real <meta> and <link> tags count (tags), not text that looks like them.
 */
export function findPreviewImage(html: string, pageUrl: string): string | undefined {
  const found = new Map<string, string>();
  for (const { name: tag, attributes, end } of tags(html)) {
    if (end) continue;
    if (tag === 'link') {
      const rel = (attributes.get('rel') ?? '').toLowerCase().split(/\s+/);
      const href = attributes.get('href');
      if (rel.includes('image_src') && href && !found.has('image_src')) found.set('image_src', href);
      continue;
    }
    if (tag !== 'meta') continue;
    const name = (attributes.get('property') ?? attributes.get('name') ?? '').toLowerCase();
    const content = attributes.get('content');
    if (META_NAMES.includes(name) && content && !found.has(name)) found.set(name, content);
  }
  for (const name of [...META_NAMES, 'image_src']) {
    const value = found.get(name)?.trim();
    if (!value) continue;
    try {
      const url = new URL(value, pageUrl).href;
      if (isPublicWebUrl(url)) return url;
    } catch {
      // Not an address: try the next one.
    }
  }
  return undefined;
}

/** The text of the end tag of a page's head (any letter case), after which the image is not named (076). */
const HEAD_END = /<\/head[\t\n\f\r />]/gi;
/** HEAD_END at the start of a text (tags). */
const HEAD_END_TAG = /^<\/head[\t\n\f\r />]/i;
/** How far back a search for HEAD_END starts in the text read before: an end tag split between two parts. */
const HEAD_END_BACK = '</head'.length;

/**
 * Whether `html` holds the end tag of the page's head as markup (076): not its text in a script, a
 * comment or an attribute value, where reading on finds the image named after it.
 */
function holdsHeadEnd(html: string): boolean {
  for (const tag of tags(html)) if (tag.end) return true;
  return false;
}

/**
 * Reads at most `limit` bytes of `response`'s body as text, in the charset its type names (else
 * UTF-8), and no more once the part read holds the end of the page's head (076: its end tag as markup,
 * holdsHeadEnd, even split between two parts), as the image is named in the head: the rest of the page
 * is not downloaded.
 */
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
  let text = '';
  let size = 0;
  while (size < limit) {
    const { done, value } = await reader.read();
    if (done) break;
    const part = value.subarray(0, limit - size);
    size += part.length;
    HEAD_END.lastIndex = Math.max(0, text.length - HEAD_END_BACK);
    text += decoder.decode(part, { stream: true });
    // Its text first, then the page read as markup up to there.
    if (HEAD_END.test(text) && holdsHeadEnd(text)) break;
  }
  void reader.cancel().catch(() => {});
  return text + decoder.decode();
}

function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false;
  const { u, t, e } = value as Record<string, unknown>;
  return (u === null || isPublicWebUrl(u)) && typeof t === 'number' && (e === undefined || (e === 1 && u === null));
}

export class WebPreviews {
  private readonly entries = new Map<string, Entry>();
  private readonly pending = new Map<string, Promise<string | null>>();
  private readonly limiter = new RequestLimiter(MAX_REQUESTS);
  /** Answers go to storage together (076). */
  private readonly writer: CacheWriter;
  /** Set by close(): no page is fetched from then. */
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
   * bookmarks gone are never fetched again, and stayed on the PC for good.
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
    return age >= 0 && age < (entry.u !== null ? FOUND_TTL_MS : entry.e ? FAILED_TTL_MS : MISSING_TTL_MS);
  }

  /**
   * The cached preview of URL key `key`: its image, null when it has none (or the request failed),
   * undefined when unknown or expired.
   */
  get(key: string): string | null | undefined {
    const entry = this.entries.get(key);
    return entry && this.isFresh(entry) ? entry.u : undefined;
  }

  /**
   * The preview of `pageUrl` (URL key `key`), fetched when not cached. Requests for the same key share
   * one. A request stopped by cancelAll() ends with null, and so does one asked for after close().
   */
  request(key: string, pageUrl: string): Promise<string | null> {
    const cached = this.get(key);
    if (cached !== undefined) return Promise.resolve(cached);
    if (this.closed) return Promise.resolve(null);
    let pending = this.pending.get(key);
    if (!pending) {
      const fetched: Promise<string | null> = this.fetchPreview(key, pageUrl).finally(() => {
        // Not one asked for after a cancelAll() meanwhile.
        if (this.pending.get(key) === fetched) this.pending.delete(key);
      });
      pending = fetched;
      this.pending.set(key, fetched);
    }
    return pending;
  }

  /**
   * Stops every request (076: previews turned off): the waiting ones are not sent, the ones under way
   * are cut off. Each ends with null and none is cached, so it is fetched when asked for again.
   */
  cancelAll(): void {
    this.pending.clear();
    this.limiter.cancel();
  }

  /** Writes the answers not written to storage yet, now (when the page goes away). */
  flush(): Promise<void> {
    return this.writer.flush();
  }

  /**
   * Stops every request and writes no answer from now, not even one come in already (076: before
   * 모두 초기화 clears storage.local; the page opens again after it). No page is fetched after it.
   */
  close(): void {
    this.closed = true;
    this.cancelAll();
    this.writer.close();
  }

  private async fetchPreview(key: string, pageUrl: string): Promise<string | null> {
    let entry: Entry;
    try {
      const found = await this.limiter.run((signal) => this.lookUp(pageUrl, signal));
      entry = { u: found, t: this.now() };
    } catch (error) {
      // Stopped, not failed: nothing is kept (a failure would keep it from being asked for a day).
      if (error instanceof RequestCancelled) return null;
      entry = { u: null, t: this.now(), e: 1 };
    }
    this.entries.set(key, entry);
    this.writer.write(KEY_PREFIX + key, entry);
    return entry.u;
  }

  /**
   * The image of the page, or null when it has none; throws when the page could not be fetched, or
   * when `cancel` aborts (fetching or reading the page cut off).
   */
  private async lookUp(pageUrl: string, cancel: AbortSignal): Promise<string | null> {
    const controller = new AbortController();
    if (!isPublicWebUrl(pageUrl)) return null;
    const stop = () => controller.abort();
    const timer = setTimeout(stop, TIMEOUT_MS);
    cancel.addEventListener('abort', stop);
    try {
      const response = await this.fetcher(pageUrl, {
        credentials: 'omit',
        redirect: 'follow',
        referrerPolicy: 'no-referrer',
        signal: controller.signal,
      });
      const finalUrl = response.url || pageUrl;
      const type = (response.headers.get('content-type') ?? '').split(';')[0]!.trim().toLowerCase();
      // A page that redirected onto the local network is not read.
      if (!response.ok || !HTML_TYPES.includes(type) || !isPublicWebUrl(finalUrl)) {
        void response.body?.cancel().catch(() => {});
        return null;
      }
      const html = await readStart(response, MAX_PAGE_BYTES);
      return findPreviewImage(html, finalUrl) ?? null;
    } finally {
      clearTimeout(timer);
      cancel.removeEventListener('abort', stop);
    }
  }
}
