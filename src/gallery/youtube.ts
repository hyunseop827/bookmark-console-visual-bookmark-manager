// Recognizes YouTube links so their cards can show the video thumbnail. The thumbnail is a plain
// image from i.ytimg.com and needs no permission of its own, but the gallery shows it (so asks for it)
// only while previews are on (061): one switch, the access to websites the user grants, for every
// picture fetched from the web. Playlist links have no thumbnail of their own in the URL; YouTube's
// oEmbed endpoint gives one (see playlist-thumbnails.ts).

interface YouTubeRef {
  videoId?: string;
  playlistId?: string;
}

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID = /^[A-Za-z0-9_-]{2,}$/;
const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);
/** First path segments followed by the video id: /shorts/<id>, /live/<id>, /embed/<id>, /v/<id>. */
const VIDEO_PATHS = new Set(['shorts', 'live', 'embed', 'v']);

/** The video and/or playlist a YouTube URL points to, or null when it is not a YouTube video or playlist link. */
export function parseYouTubeUrl(url: string): YouTubeRef | null {
  // Every YouTube host has these letters: thousands of other addresses are told without parsing them (080).
  if (!/youtu/i.test(url)) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  const host = parsed.hostname;
  const [, first = '', second = ''] = parsed.pathname.split('/');
  let candidate: string | null = null;
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    candidate = first;
  } else if (YOUTUBE_HOSTS.has(host)) {
    if (first === 'watch') candidate = parsed.searchParams.get('v');
    else if (VIDEO_PATHS.has(first)) candidate = second;
  } else {
    return null;
  }

  const videoId = candidate && VIDEO_ID.test(candidate) ? candidate : undefined;
  const list = parsed.searchParams.get('list');
  const playlistId = list && PLAYLIST_ID.test(list) ? list : undefined;
  if (!videoId && !playlistId) return null;
  return { ...(videoId && { videoId }), ...(playlistId && { playlistId }) };
}

/** Thumbnail image URL for a YouTube video link, or undefined for other links and playlist-only links. */
export function youtubeThumbnailUrl(url: string): string | undefined {
  const videoId = parseYouTubeUrl(url)?.videoId;
  return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : undefined;
}

/** The most videos YouTube takes in one list made of video ids (watchVideosUrl); it drops the rest. */
export const MAX_WATCH_VIDEOS = 50;

/** The videos of `urls`, in order, each once (080: the same video may be bookmarked in several forms). */
export function videoIds(urls: readonly string[]): string[] {
  return [...new Set(urls.map((url) => parseYouTubeUrl(url)?.videoId).filter((id) => id !== undefined))];
}

/**
 * The page that plays videos `ids` one after another (080): YouTube makes a list of them that belongs to
 * nobody and goes to its first. Only the ids go in the address, and MAX_WATCH_VIDEOS of them at most.
 */
export function watchVideosUrl(ids: readonly string[]): string {
  return `https://www.youtube.com/watch_videos?video_ids=${ids.slice(0, MAX_WATCH_VIDEOS).join(',')}`;
}

/** The playlist id of a YouTube link that has a playlist but no video, else undefined. */
export function playlistOnlyId(url: string): string | undefined {
  const ref = parseYouTubeUrl(url);
  return ref && !ref.videoId ? ref.playlistId : undefined;
}

/**
 * The oEmbed request for a playlist. The URL asked about is built from the id alone, so every form
 * of the link (m., music., tracking parameters...) asks the same and sends nothing else.
 */
export function playlistOembedUrl(playlistId: string): string {
  const playlist = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;
  return `https://www.youtube.com/oembed?url=${encodeURIComponent(playlist)}&format=json`;
}

/** True for an https image on YouTube's image hosts (the subdomains of ytimg.com), the only thumbnails used. */
export function isYouTubeImageUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const { protocol, hostname } = new URL(value);
    return protocol === 'https:' && hostname.endsWith('.ytimg.com');
  } catch {
    return false;
  }
}

/**
 * i.ytimg.com answers unknown or removed videos with a 120×90 grey placeholder instead of an
 * error; real hqdefault images are 480×360.
 */
export const PLACEHOLDER_MAX_WIDTH = 120;
