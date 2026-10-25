// Metadata (tags, thumbnail choices) is linked to bookmarks by URL, not by bookmark id: ids differ
// on every PC, while the URL syncs with the bookmark. The key is a short hash of the normalized
// URL, so bookmarks of the same page share their metadata.
import { parseYouTubeUrl } from '../gallery/youtube';

/**
 * Query parameters that only track where a click came from; they do not change the page. Every
 * name starting with "utm_" counts, whatever follows.
 */
const TRACKING_PARAMS = /^(utm_[\s\S]*|fbclid|gclid|dclid|msclkid|mc_eid|igshid|si)$/i;

/** Length of a metadata key: 8 base64url characters = 48 bits. */
export const KEY_LENGTH = 8;

/**
 * The form of `url` that decides which bookmarks share metadata:
 * - YouTube videos become "youtube:<id>" (watch, youtu.be, shorts... of one video are the same);
 * - http(s) URLs take the browser's canonical form (lower-case host, Punycode for international
 *   hosts, percent-encoded path) and lose the fragment, tracking parameters (any letter case), a
 *   leading "www.", the default port and the "/" of an empty path; user info is kept; the
 *   remaining query parameters are sorted by name and written in form encoding ("?a" → "?a=",
 *   "%20" → "+"), which servers read the same way;
 * - other URLs are only trimmed.
 */
export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  const videoId = parseYouTubeUrl(trimmed)?.videoId;
  if (videoId) return `youtube:${videoId}`;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return trimmed;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return trimmed;

  const params = [...parsed.searchParams].filter(([name]) => !TRACKING_PARAMS.test(name));
  params.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const query = new URLSearchParams(params).toString();
  const password = parsed.password ? `:${parsed.password}` : '';
  const userInfo = parsed.username || password ? `${parsed.username}${password}@` : '';
  const host = parsed.host.replace(/^www\./, '');
  const path = parsed.pathname === '/' ? '' : parsed.pathname;
  return `${parsed.protocol}//${userInfo}${host}${path}${query ? `?${query}` : ''}`;
}

function base64url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Metadata key of a bookmark URL: the first 48 bits of SHA-256(normalizeUrl(url)), base64url. */
export async function urlKey(url: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalizeUrl(url)));
  return base64url(new Uint8Array(digest, 0, 6));
}
