import { describe, expect, it } from 'vitest';
import { MAX_WATCH_VIDEOS, isYouTubeImageUrl, parseYouTubeUrl, playlistOembedUrl, playlistOnlyId, videoIds, watchVideosUrl, youtubeThumbnailUrl } from '../../src/gallery/youtube';

const ID = 'dQw4w9WgXcQ';

describe('parseYouTubeUrl', () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtube.com/watch?v=${ID}&t=42s`,
    `http://www.youtube.com/watch?feature=share&v=${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://music.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}`,
    `https://youtu.be/${ID}?si=abc&t=10`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/shorts/${ID}/`,
    `https://www.youtube.com/live/${ID}?feature=share`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
    `https://www.youtube.com/v/${ID}`,
    `https://WWW.YOUTUBE.COM/watch?v=${ID}`,
  ])('finds the video id in %s', (url) => {
    expect(parseYouTubeUrl(url)?.videoId).toBe(ID);
  });

  it('finds both the video and the playlist', () => {
    expect(parseYouTubeUrl(`https://www.youtube.com/watch?v=${ID}&list=PLabc123_-`)).toEqual({
      videoId: ID,
      playlistId: 'PLabc123_-',
    });
  });

  it('recognizes playlist-only links', () => {
    expect(parseYouTubeUrl('https://www.youtube.com/playlist?list=PLabc123')).toEqual({ playlistId: 'PLabc123' });
    expect(parseYouTubeUrl('https://music.youtube.com/playlist?list=OLAK5uy_abc')).toEqual({ playlistId: 'OLAK5uy_abc' });
  });

  it.each([
    'https://www.youtube.com/',
    'https://www.youtube.com/@channel',
    'https://www.youtube.com/feed/subscriptions',
    'https://www.youtube.com/results?search_query=hiphop',
    'https://www.youtube.com/watch',
    'https://www.youtube.com/watch?v=',
    'https://www.youtube.com/watch?v=short',
    `https://www.youtube.com/watch?v=${ID}x`,
    'https://www.youtube.com/watch?v=dQw4w9WgXc!',
    'https://youtu.be/',
    `https://notyoutube.com/watch?v=${ID}`,
    `https://youtube.com.evil.example/watch?v=${ID}`,
    `https://www.youtube.com.evil.example/shorts/${ID}`,
    `ftp://www.youtube.com/watch?v=${ID}`,
    `javascript:alert('https://youtu.be/${ID}')`,
    'not a url',
    '',
  ])('rejects %s', (url) => {
    expect(parseYouTubeUrl(url)).toBeNull();
  });

  it('ignores an invalid playlist id but keeps the video', () => {
    expect(parseYouTubeUrl(`https://youtu.be/${ID}?list=`)).toEqual({ videoId: ID });
    expect(parseYouTubeUrl(`https://youtu.be/${ID}?list=a%20b`)).toEqual({ videoId: ID });
  });
});

describe('youtubeThumbnailUrl', () => {
  it('returns the hqdefault image for video links', () => {
    expect(youtubeThumbnailUrl(`https://youtu.be/${ID}`)).toBe(`https://i.ytimg.com/vi/${ID}/hqdefault.jpg`);
  });

  it('returns undefined for playlist-only and non-YouTube links', () => {
    expect(youtubeThumbnailUrl('https://www.youtube.com/playlist?list=PLabc123')).toBeUndefined();
    expect(youtubeThumbnailUrl('https://example.com/')).toBeUndefined();
  });
});

describe('playlistOnlyId', () => {
  it('is the playlist of a link without a video', () => {
    expect(playlistOnlyId('https://www.youtube.com/playlist?list=PLabc123')).toBe('PLabc123');
    expect(playlistOnlyId('https://music.youtube.com/playlist?list=OLAK5uy_x&si=track')).toBe('OLAK5uy_x');
    expect(playlistOnlyId('https://m.youtube.com/watch?list=PLabc123')).toBe('PLabc123');
  });

  it('is undefined for video links (even with a playlist), and for other links', () => {
    expect(playlistOnlyId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabc123')).toBeUndefined();
    expect(playlistOnlyId('https://youtu.be/dQw4w9WgXcQ?list=PLabc123')).toBeUndefined();
    expect(playlistOnlyId('https://www.youtube.com/playlist')).toBeUndefined();
    expect(playlistOnlyId('https://example.com/playlist?list=PLabc123')).toBeUndefined();
  });
});

describe('playlistOembedUrl', () => {
  it('asks about the plain playlist URL built from the id', () => {
    expect(playlistOembedUrl('PLabc123')).toBe(
      'https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fplaylist%3Flist%3DPLabc123&format=json',
    );
  });
});

describe('isYouTubeImageUrl', () => {
  it('accepts https images on the subdomains of ytimg.com', () => {
    expect(isYouTubeImageUrl('https://i.ytimg.com/vi/abc/hqdefault.jpg')).toBe(true);
    expect(isYouTubeImageUrl('https://i9.ytimg.com/s_p/abc/mqdefault.jpg')).toBe(true);
  });

  it('refuses other schemes, hosts and values', () => {
    expect(isYouTubeImageUrl('http://i.ytimg.com/vi/abc/hqdefault.jpg')).toBe(false);
    expect(isYouTubeImageUrl('https://evil.example/a.jpg')).toBe(false);
    expect(isYouTubeImageUrl('https://ytimg.com.evil.example/a.jpg')).toBe(false);
    expect(isYouTubeImageUrl('https://notytimg.com/a.jpg')).toBe(false);
    expect(isYouTubeImageUrl('https://ytimg.com/a.jpg')).toBe(false);
    expect(isYouTubeImageUrl('')).toBe(false);
    expect(isYouTubeImageUrl('not a url')).toBe(false);
    expect(isYouTubeImageUrl(undefined)).toBe(false);
    expect(isYouTubeImageUrl(42)).toBe(false);
  });
});

describe('videos watched one after another (080)', () => {
  it('takes the videos in order, each once whatever its link looks like', () => {
    expect(
      videoIds([
        `https://youtu.be/${ID}?si=abc`,
        'https://a.example/watch?v=aaaaaaaaaaa',
        'https://www.youtube.com/playlist?list=PLabc123',
        'https://www.youtube.com/shorts/bbbbbbbbbbb',
        `https://www.youtube.com/watch?v=${ID}&t=42s`,
      ]),
    ).toEqual([ID, 'bbbbbbbbbbb']);
    expect(videoIds([])).toEqual([]);
  });

  it('puts only their ids in the address, no more than YouTube takes', () => {
    expect(watchVideosUrl([ID, 'bbbbbbbbbbb'])).toBe(`https://www.youtube.com/watch_videos?video_ids=${ID},bbbbbbbbbbb`);
    const many = Array.from({ length: MAX_WATCH_VIDEOS + 5 }, (_, i) => String(i).padStart(11, '0'));
    expect(new URL(watchVideosUrl(many)).searchParams.get('video_ids')!.split(',')).toEqual(many.slice(0, MAX_WATCH_VIDEOS));
  });
});
