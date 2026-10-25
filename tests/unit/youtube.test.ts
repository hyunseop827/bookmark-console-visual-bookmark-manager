import { describe, expect, it } from 'vitest';
import { parseYouTubeUrl, youtubeThumbnailUrl } from '../../src/gallery/youtube';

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
