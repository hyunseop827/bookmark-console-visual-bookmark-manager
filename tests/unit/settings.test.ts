import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FOLDER_SHAPE_KEY } from '../../src/gallery/folder-shape';
import { MESSAGES } from '../../src/gallery/messages';
import { SETTINGS_KEYS } from '../../src/gallery/reset';
import { OTHER_KEYS, SETTINGS } from '../../src/gallery/settings';

/** Kept in sessionStorage, by a tab while it opens again: no settings. */
const SESSION_KEYS = ['gallery.importDone', 'gallery.languageReopen', 'gallery.resetDone'];
/** The extension's sources, in folders too (079). */
const sources = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.ts'))
  .map((file) => ({ file, text: readFileSync(`src/${file}`, 'utf8') }));

describe('the table of this PC’s display settings (079)', () => {
  it('has every key the gallery keeps something under, so that none is forgotten by a reset or a backup', () => {
    // A key is the whole string that starts so, up to the quote it began with: other characters than letters too.
    const used = sources.flatMap(({ text }) => [...text.matchAll(/(['"`])(gallery\.(?:(?!\1).)*)\1/g)].map((match) => match[2]!));
    const known = [...Object.values(SETTINGS), ...OTHER_KEYS].map(({ key }) => key);
    expect([...new Set(used)].sort()).toEqual([...known, ...SESSION_KEYS].sort());
  });

  it('sees every key whole: none is put together from parts, which the look above would miss (079)', () => {
    const parts = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/(['"`])gallery\.?\1|`gallery\.[^`]*\$\{/g)].map((match) => `${file.split('\\').join('/')}: ${match[0]}`),
    );
    // 'gallery' alone could begin a key put together elsewhere (`${start}.name`): it is only the page in front (data-front).
    expect(parts).toEqual(["gallery/folder-windows.ts: 'gallery'"]);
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
