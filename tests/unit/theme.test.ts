import { describe, expect, it } from 'vitest';
import { isThemeChoice, resolveTheme } from '../../src/gallery/theme';

describe('resolveTheme', () => {
  it('follows the system for 시스템 and keeps a chosen theme', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

describe('isThemeChoice', () => {
  it('knows the three choices only', () => {
    for (const value of ['system', 'light', 'dark']) expect(isThemeChoice(value)).toBe(true);
    for (const value of ['', 'Dark', 'auto', null, undefined, 0]) expect(isThemeChoice(value)).toBe(false);
  });
});
