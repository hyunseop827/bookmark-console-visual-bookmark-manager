import { describe, expect, it } from 'vitest';
import { BASE_Z, LEVELS, windowLevel } from '../../src/gallery/folder-windows';

describe('windowLevel (056, 061)', () => {
  it('puts each window one level over the one behind it', () => {
    expect([0, 1, 2].map((index) => windowLevel(index, 3))).toEqual([BASE_Z, BASE_Z + 1, BASE_Z + 2]);
  });

  it('stays under the top bar (40) however many windows are open, the front one highest', () => {
    for (const count of [LEVELS, LEVELS + 1, 100]) {
      const levels = Array.from({ length: count }, (_, index) => windowLevel(index, count));
      expect(Math.max(...levels)).toBe(BASE_Z + LEVELS - 1);
      expect(BASE_Z + LEVELS - 1).toBeLessThan(40);
      expect(levels.at(-1)).toBe(BASE_Z + LEVELS - 1);
      // The front LEVELS windows keep their order; those further back share the lowest level.
      expect(new Set(levels.slice(-LEVELS)).size).toBe(LEVELS);
      expect(levels.slice(0, count - LEVELS + 1).every((level) => level === BASE_Z)).toBe(true);
    }
  });
});
