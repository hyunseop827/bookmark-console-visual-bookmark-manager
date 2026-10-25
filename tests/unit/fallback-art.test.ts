import { describe, expect, it } from 'vitest';
import { hueOf, initialOf } from '../../src/gallery/fallback-art';

describe('initialOf', () => {
  it('returns the first character upper-cased', () => {
    expect(initialOf('youtube')).toBe('Y');
    expect(initialOf('  힙합')).toBe('힙');
    expect(initialOf('123')).toBe('1');
  });

  it('keeps multi-code-point characters whole', () => {
    expect(initialOf('👨‍👩‍👧 family')).toBe('👨‍👩‍👧');
    expect(initialOf('🎵 music')).toBe('🎵');
  });

  it('returns "?" for empty or blank text', () => {
    expect(initialOf('')).toBe('?');
    expect(initialOf('   ')).toBe('?');
  });
});

describe('hueOf', () => {
  it('is stable and within [0, 360)', () => {
    for (const key of ['', 'youtube.com', '아주 긴 '.repeat(1000), '🎵']) {
      const hue = hueOf(key);
      expect(hue).toBe(hueOf(key));
      expect(Number.isInteger(hue)).toBe(true);
      expect(hue).toBeGreaterThanOrEqual(0);
      expect(hue).toBeLessThan(360);
    }
  });

  it('usually differs between sites', () => {
    expect(hueOf('youtube.com')).not.toBe(hueOf('github.com'));
  });
});
