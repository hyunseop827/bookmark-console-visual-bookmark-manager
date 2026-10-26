import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FOLDER_ICON,
  ICON_CATEGORIES,
  ICON_CHOICES,
  folderLabel,
  folderName,
  joinFolderIcon,
  splitFolderIcon,
  typedIcon,
  withFolderIcon,
} from '../../src/gallery/folder-icon';

describe('splitFolderIcon', () => {
  it('takes the emoji a name starts with as its icon, without the space after it', () => {
    expect(splitFolderIcon('🎵 음악')).toEqual({ icon: '🎵', name: '음악' });
    expect(splitFolderIcon('🎵음악')).toEqual({ icon: '🎵', name: '음악' });
    expect(splitFolderIcon('🎵   음악 모음')).toEqual({ icon: '🎵', name: '음악 모음' });
    expect(splitFolderIcon('  🎵 음악')).toEqual({ icon: '🎵', name: '음악' });
    expect(splitFolderIcon('🎵')).toEqual({ icon: '🎵', name: '' });
  });

  it('takes any emoji, whole: joined, skin tone, flag, keycap and variation selector forms', () => {
    expect(splitFolderIcon('🦊 여우').icon).toBe('🦊');
    expect(splitFolderIcon('👨‍👩‍👧 가족').icon).toBe('👨‍👩‍👧');
    expect(splitFolderIcon('👍🏽 좋아요').icon).toBe('👍🏽');
    expect(splitFolderIcon('🇰🇷 한국').icon).toBe('🇰🇷');
    expect(splitFolderIcon('1️⃣ 첫째').icon).toBe('1️⃣');
    expect(splitFolderIcon('❤️ 사랑').icon).toBe('❤️');
    expect(splitFolderIcon('✈️ 여행').icon).toBe('✈️');
  });

  it('takes only the first emoji; the rest stays in the name', () => {
    expect(splitFolderIcon('🎵🎸 밴드')).toEqual({ icon: '🎵', name: '🎸 밴드' });
  });

  it('gives no icon to names that start with text, or with a symbol drawn as text', () => {
    expect(splitFolderIcon('음악 🎵')).toEqual({ icon: undefined, name: '음악 🎵' });
    expect(splitFolderIcon('© 2024')).toEqual({ icon: undefined, name: '© 2024' });
    expect(splitFolderIcon('❤ 사랑')).toEqual({ icon: undefined, name: '❤ 사랑' });
    expect(splitFolderIcon('1 첫째')).toEqual({ icon: undefined, name: '1 첫째' });
    expect(splitFolderIcon('# 메모')).toEqual({ icon: undefined, name: '# 메모' });
    // The text variation selector asks for an emoji drawn as text.
    expect(splitFolderIcon('🎵︎ 음악')).toEqual({ icon: undefined, name: '🎵︎ 음악' });
    expect(splitFolderIcon('')).toEqual({ icon: undefined, name: '' });
    expect(splitFolderIcon('   ')).toEqual({ icon: undefined, name: '   ' });
  });
});

describe('joinFolderIcon and withFolderIcon', () => {
  it('puts the icon in front with one space, or alone for a blank name', () => {
    expect(joinFolderIcon('🎵', '음악')).toBe('🎵 음악');
    expect(joinFolderIcon('🎵', '  음악')).toBe('🎵 음악');
    expect(joinFolderIcon('🎵', '')).toBe('🎵');
    expect(joinFolderIcon('🎵', '   ')).toBe('🎵');
    expect(joinFolderIcon('🎵', '​')).toBe('🎵');
    expect(joinFolderIcon('🎵', 'ㅤ ')).toBe('🎵');
    expect(joinFolderIcon(undefined, '  음악')).toBe('  음악');
  });

  it('sets, replaces and removes the icon, keeping the name', () => {
    expect(withFolderIcon('음악', '🎵')).toBe('🎵 음악');
    expect(withFolderIcon('🎵 음악', '📚')).toBe('📚 음악');
    expect(withFolderIcon('🦊음악', '📚')).toBe('📚 음악');
    expect(withFolderIcon('🎵 음악', undefined)).toBe('음악');
    expect(withFolderIcon('🎵', undefined)).toBe('');
    expect(withFolderIcon('', '🎵')).toBe('🎵');
  });
});

describe('folderName and folderLabel', () => {
  it('show the name without the icon, or 이름 없는 폴더 when it is blank', () => {
    expect(folderName('🎵 음악')).toBe('음악');
    expect(folderName('🎵')).toBe('이름 없는 폴더');
    expect(folderName('  ')).toBe('이름 없는 폴더');
    expect(folderName(' 음악 ')).toBe('음악');
  });

  it('show the icon before the name for the path and messages', () => {
    expect(folderLabel('🎵 음악')).toBe('🎵 음악');
    expect(folderLabel('🎵음악')).toBe('🎵 음악');
    expect(folderLabel('🎵')).toBe('🎵 이름 없는 폴더');
    expect(folderLabel('음악')).toBe('음악');
  });
});

describe('ICON_CATEGORIES', () => {
  it('has categories shown by one of their own emoji, each a grid of up to three rows', () => {
    expect(ICON_CATEGORIES.length).toBeGreaterThanOrEqual(6);
    for (const { symbol, label, icons } of ICON_CATEGORIES) {
      expect(icons.map(({ icon }) => icon)).toContain(symbol);
      expect(label).not.toBe('');
      expect(icons.length).toBeGreaterThan(0);
      expect(icons.length).toBeLessThanOrEqual(21);
    }
  });

  it('offers distinct single emoji that every OS draws as emoji, each read back as an icon', () => {
    expect(ICON_CHOICES.length).toBeGreaterThanOrEqual(100);
    expect(new Set(ICON_CHOICES.map(({ icon }) => icon)).size).toBe(ICON_CHOICES.length);
    expect(new Set(ICON_CHOICES.map(({ label }) => label)).size).toBe(ICON_CHOICES.length);
    for (const { icon, label } of ICON_CHOICES) {
      expect([...icon]).toHaveLength(1);
      expect(icon).toMatch(/^\p{Emoji_Presentation}$/u);
      expect(icon).not.toBe(DEFAULT_FOLDER_ICON);
      expect(label).not.toBe('');
      expect(splitFolderIcon(`${icon} 이름`)).toEqual({ icon, name: '이름' });
    }
  });
});

describe('typedIcon', () => {
  it('takes exactly one emoji, without the blanks around it', () => {
    expect(typedIcon('🦖')).toBe('🦖');
    expect(typedIcon('  🦖 ')).toBe('🦖');
    expect(typedIcon('\u200b🦖')).toBe('🦖');
    expect(typedIcon('🇰🇷')).toBe('🇰🇷');
    expect(typedIcon('👨‍👩‍👧')).toBe('👨‍👩‍👧');
    expect(typedIcon('❤️')).toBe('❤️');
  });

  it('refuses text, several emoji, emoji drawn as text and nothing', () => {
    for (const text of ['', '   ', 'a', '🎵🎸', '🎵 🎸', '🎵 음악', '❤', '©', '1', '🎵\uFE0E']) {
      expect(typedIcon(text)).toBeUndefined();
    }
  });
});
