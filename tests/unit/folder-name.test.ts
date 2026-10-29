import { describe, expect, it } from 'vitest';
import { folderName } from '../../src/gallery/folder-name';

describe('folderName', () => {
  it("shows Chrome's name as it is, an emoji at its start included", () => {
    expect(folderName('음악')).toBe('음악');
    expect(folderName('🎵 음악')).toBe('🎵 음악');
    expect(folderName('  공부  ')).toBe('공부');
  });

  it('names a blank folder', () => {
    for (const title of ['', '   ', '​', 'ㅤ']) expect(folderName(title)).toBe('이름 없는 폴더');
  });
});
