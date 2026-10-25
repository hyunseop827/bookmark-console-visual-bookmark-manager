import { describe, expect, it } from 'vitest';
import { KEY_LENGTH, normalizeUrl, urlKey } from '../../src/storage/url-key';

describe('normalizeUrl', () => {
  it('maps every link to one YouTube video to the same form', () => {
    const forms = [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/dQw4w9WgXcQ?si=abc',
      'https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=30s',
      'https://www.youtube.com/shorts/dQw4w9WgXcQ',
      'https://music.youtube.com/watch?v=dQw4w9WgXcQ&list=PLx',
    ];
    for (const form of forms) expect(normalizeUrl(form)).toBe('youtube:dQw4w9WgXcQ');
  });

  it('drops the fragment, tracking parameters, www., default port and root slash', () => {
    expect(normalizeUrl('https://www.Example.com:443/?utm_source=x&fbclid=y#top')).toBe('https://example.com');
    expect(normalizeUrl('http://example.com:80/a/b/?b=2&a=1&gclid=z')).toBe('http://example.com/a/b/?a=1&b=2');
    expect(normalizeUrl('https://example.com:8443/a')).toBe('https://example.com:8443/a');
  });

  it('keeps scheme, path case and meaningful parameters apart', () => {
    expect(normalizeUrl('http://example.com/a')).not.toBe(normalizeUrl('https://example.com/a'));
    expect(normalizeUrl('https://example.com/A')).not.toBe(normalizeUrl('https://example.com/a'));
    expect(normalizeUrl('https://example.com/?id=1')).not.toBe(normalizeUrl('https://example.com/?id=2'));
  });

  it('keeps user info, so different accounts stay apart', () => {
    expect(normalizeUrl('https://user:pw@example.com/a')).toBe('https://user:pw@example.com/a');
    expect(normalizeUrl('https://user@www.example.com/')).toBe('https://user@example.com');
    expect(normalizeUrl('https://a@example.com/')).not.toBe(normalizeUrl('https://b@example.com/'));
  });

  it('uses the canonical URL form and drops tracking parameters in any case', () => {
    expect(normalizeUrl('HTTPS://WWW.EXAMPLE.COM')).toBe('https://example.com');
    expect(normalizeUrl('https://例え.jp/パス')).toBe('https://xn--r8jz45g.jp/%E3%83%91%E3%82%B9');
    expect(normalizeUrl('https://example.com/?UTM_Source=x&Si=1&utm_=k&utm_a-b=2&utm_캠페인=3&Fbclid=4&x=1')).toBe(
      'https://example.com?x=1',
    );
    expect(normalizeUrl('https://example.com/?utmsource=1')).toBe('https://example.com?utmsource=1');
    expect(normalizeUrl('https://example.com/?q=a%20b&a')).toBe('https://example.com?a=&q=a+b');
  });

  it('only trims other and invalid URLs', () => {
    expect(normalizeUrl('  chrome://settings/  ')).toBe('chrome://settings/');
    expect(normalizeUrl('javascript:alert(1)')).toBe('javascript:alert(1)');
    expect(normalizeUrl('not a url')).toBe('not a url');
    expect(normalizeUrl('')).toBe('');
  });
});

describe('urlKey', () => {
  it('is 8 base64url characters and the same for equivalent URLs', async () => {
    const key = await urlKey('https://www.example.com/?utm_source=x');
    expect(key).toMatch(new RegExp(`^[A-Za-z0-9_-]{${KEY_LENGTH}}$`));
    expect(await urlKey('https://example.com/')).toBe(key);
    expect(await urlKey('https://example.com/other')).not.toBe(key);
  });

  it('handles empty and very long URLs', async () => {
    expect(await urlKey('')).toHaveLength(KEY_LENGTH);
    expect(await urlKey(`https://example.com/${'a'.repeat(100_000)}`)).toHaveLength(KEY_LENGTH);
  });
});
