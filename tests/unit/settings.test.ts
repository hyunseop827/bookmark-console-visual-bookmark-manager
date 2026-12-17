import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FOLDER_SHAPE_KEY } from '../../src/gallery/folder-shape';
import { MESSAGES } from '../../src/gallery/messages';
import { SETTINGS_KEYS } from '../../src/gallery/reset';
import { OTHER_KEYS, SETTINGS } from '../../src/gallery/settings';

/** Kept in sessionStorage, by a tab while it opens again: no settings. */
const SESSION_KEYS = ['gallery.importDone', 'gallery.languageReopen', 'gallery.resetDone'];

describe('the table of this PC’s display settings (079)', () => {
  it('has every key the gallery keeps something under, so that none is forgotten by a reset or a backup', () => {
    const used = readdirSync('src/gallery')
      .filter((file) => file.endsWith('.ts'))
      .flatMap((file) => [...readFileSync(`src/gallery/${file}`, 'utf8').matchAll(/(['"`])(gallery\.\w+)\1/g)].map((match) => match[2]!));
    const known = [...Object.values(SETTINGS), ...OTHER_KEYS].map(({ key }) => key);
    expect([...new Set(used)].sort()).toEqual([...known, ...SESSION_KEYS].sort());
  });

  it('is told whole by the notes of 초기화 and 백업: as many names as there are settings', () => {
    const { 'reset.settingsNote': reset, 'backup.settingsCount': backup } = MESSAGES;
    // The old shape of every folder is put back too, but nothing shows it any more (068).
    const putBack = SETTINGS_KEYS.filter((key) => key !== FOLDER_SHAPE_KEY).length;
    expect(reset.ko.split('.')[0]!.split(', ')).toHaveLength(putBack);
    expect(reset.en.split('.')[0]!.split(', ')).toHaveLength(putBack);
    // The page's own text, before the messages are put in it.
    expect(readFileSync('src/gallery/index.html', 'utf8')).toContain(`data-i18n="reset.settingsNote">${reset.ko}<`);
    const saved = Object.keys(SETTINGS).length;
    expect(backup.ko.split(': ')[1]!.split(' 가운데')[0]!.split(', ')).toHaveLength(saved);
    for (const text of [backup.en, backup.enOne]) expect(text.split('.')[0]!.split(/, | and /)).toHaveLength(saved);
  });
});
