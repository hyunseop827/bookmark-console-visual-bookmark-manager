import { describe, expect, it } from 'vitest';
import { t } from '../../src/gallery/i18n';
import { DEFAULT_THEME, THEME_CHOICES, isThemeChoice } from '../../src/gallery/theme';

describe('theme choices', () => {
  it('are 라이트 and 다크 only, 다크 the default', () => {
    expect(THEME_CHOICES.map((choice) => t(choice.name))).toEqual(['라이트', '다크']);
    expect(DEFAULT_THEME).toBe('dark');
  });

  it('know light and dark only: 030 시스템 is no longer a choice', () => {
    for (const value of ['light', 'dark']) expect(isThemeChoice(value)).toBe(true);
    for (const value of ['system', '', 'Dark', 'auto', null, undefined, 0]) expect(isThemeChoice(value)).toBe(false);
  });
});
