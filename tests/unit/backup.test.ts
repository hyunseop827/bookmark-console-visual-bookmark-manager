// 백업 (073): what is read from what this extension keeps, the file's text, reading a file back (what is
// not a backup, a newer one, entries that break their rules), and what an import writes to storage.sync
// and this PC's settings.
import { describe, expect, it } from 'vitest';
import {
  backupFileName,
  backupText,
  blobToDataUrl,
  dataUrlToBlob,
  parseBackupText,
  partCounts,
  planSyncImport,
  readFolders,
  readSettings,
  readTags,
  readThumbnails,
  settingsItems,
  writeSyncPlan,
  type BackupData,
  type BackupPart,
} from '../../src/gallery/backup';
import { MAX_ITEMS, QUOTA_BYTES, assemble, decodeMetadata, encodeMetadata, itemBytes, toItems } from '../../src/storage/codec';
import { parseShortcuts } from '../../src/gallery/shortcuts';

/** URL keys (8 base64url characters) and folder keys (8 hex digits). */
const A = 'AAAAAAAA';
const B = 'BBBB-_bb';
const C = 'CCCCCCCC';
const D = 'DDDDDDDD';
const F = 'abcdef01';
const G = '12345678';
const H = 'fedcba98';
const ALL: ReadonlySet<BackupPart> = new Set(['tags', 'thumbnails', 'folders', 'photos', 'settings']);
const META = { exportedAt: '2026-12-10T10:30:00.000Z', extensionVersion: '0.1.0' };
const NONE_SKIPPED = { tags: 0, thumbnails: 0, folders: 0, photos: 0, settings: 0 };

/** storage.sync with `tags` saved as the tag store saves them, and `rest`. */
function sync(tags: Record<string, string[]>, rest: Record<string, unknown> = {}): Record<string, unknown> {
  return { ...toItems(encodeMetadata({ tags: new Map(Object.entries(tags)) }), 'r0'), ...rest };
}

/** The tags of the tag document in `items`. */
function tagsIn(items: Record<string, unknown>): Record<string, string[]> {
  const assembled = assemble(items);
  if (assembled.state !== 'ready') throw new Error(`tag document: ${assembled.state}`);
  return Object.fromEntries(decodeMetadata(assembled.text).tags);
}

/** `current` once `plan` is written: its items set, then those removed. */
function written(current: Record<string, unknown>, plan: { set: Record<string, unknown>; remove: string[] }): Record<string, unknown> {
  const next = { ...current, ...plan.set };
  for (const item of plan.remove) delete next[item];
  return next;
}

/** Bytes storage.sync counts for `items`. */
const bytesOf = (items: Record<string, unknown>) => Object.entries(items).reduce((sum, [key, value]) => sum + itemBytes(key, value), 0);

/**
 * storage.sync holding `items` that, as Chrome's, refuses a write that would go past its quota (bytes
 * or items); what it holds is `kept`.
 */
function quotaArea(items: Record<string, unknown>) {
  const kept: Record<string, unknown> = { ...items };
  return {
    kept,
    async set(next: Record<string, unknown>) {
      const after = { ...kept, ...next };
      if (bytesOf(after) > QUOTA_BYTES || Object.keys(after).length > MAX_ITEMS) throw new Error('QUOTA_BYTES quota exceeded');
      Object.assign(kept, next);
    },
    async remove(keys: string[]) {
      for (const key of keys) delete kept[key];
    },
  };
}

/** A backup file's text with `parts`. */
const fileText = (parts: Record<string, unknown>) => JSON.stringify({ app: 'bookmark-gallery', kind: 'backup', version: 1, ...parts });

/** A URL key for `n` (8 base64url characters). */
const urlKeyOf = (n: number) => `k${String(n).padStart(7, '0')}`;

describe('reading what is kept', () => {
  it('reads the tags, thumbnails and folders of storage.sync as their stores do, leaving out what they would not show', () => {
    const items = sync(
      { [A]: ['힙합', 'lofi'] },
      {
        [`th.${A}`]: 'https://img.example/a.png',
        [`th.${B}`]: { t: '글', c: 'teal' },
        'th.short': 'https://img.example/x.png',
        [`th.${C}`]: 'javascript:alert(1)',
        fc: { [F]: 'red', [G]: 'no-such-color', XYZ: 'red' },
        fs: { [F]: 'grid' },
        [`fl.${F}`]: { t: '폴' },
        [`fl.${G}`]: { u: 'https://img.example/g.png' },
        'fl.nothex!!': { t: 'x' },
        other: 1,
      },
    );
    expect(readTags(items)).toEqual(new Map([[A, ['힙합', 'lofi']]]));
    expect(readThumbnails(items)).toEqual(
      new Map<string, unknown>([
        [A, { url: 'https://img.example/a.png' }],
        [B, { text: '글', color: 'teal' }],
      ]),
    );
    expect(readFolders(items)).toEqual(
      new Map<string, unknown>([
        [F, { color: 'red', shape: 'grid', text: '폴' }],
        [G, { url: 'https://img.example/g.png' }],
      ]),
    );
  });

  it('says when the tags cannot be read now: none kept, a newer or damaged document, a save still arriving', () => {
    expect(readTags({ other: 1 })).toEqual(new Map());
    expect(readTags({ m: { v: 2, r: 'x', n: 1 }, c0: { r: 'x', s: '{}' } })).toBe('unreadable');
    expect(readTags({ m: { v: 1, r: 'x', n: 1 }, c0: { r: 'x', s: '{' } })).toBe('unreadable');
    expect(readTags({ m: { v: 1, r: 'x', n: 2 }, c0: { r: 'x', s: '{' } })).toBe('incomplete');
  });

  it('reads the display settings saved on this PC, those it can; the folders’ views by folder key', () => {
    const stored: Record<string, string> = {
      'gallery.theme': 'light',
      'gallery.backdrop': 'no-such-backdrop',
      'gallery.view': 'list',
      'gallery.folderViews': JSON.stringify({ 10: 'small', 11: 'large', 12: 'list', 99: 'list' }),
      'gallery.sort': 'name',
      'gallery.shortcuts': JSON.stringify({ search: 'S' }),
      'gallery.folderWindow': '{"x":1}',
      'gallery.recentFolders': '["1"]',
      'gallery.shortcutHint': 'shown',
      'gallery.folderShape': 'grid',
    };
    // Folders 10 and 12 have the same key (the same name in the same place); 99 is not here.
    const keys: Record<string, string> = { 10: F, 11: G, 12: F };
    expect(readSettings((item) => stored[item] ?? null, (id) => keys[id])).toEqual({
      theme: 'light',
      view: 'list',
      folderViews: { [F]: 'small', [G]: 'large' },
      sort: 'name',
      shortcuts: parseShortcuts(JSON.stringify({ search: 'S' })),
    });
    expect(readSettings(() => null, () => undefined)).toEqual({});
  });

  it('counts what each part holds', () => {
    const data: BackupData = {
      tags: new Map([[A, ['x']]]),
      photos: { bookmarks: new Map([[A, 'data:image/webp;base64,']]), folders: new Map([[F, 'data:image/webp;base64,'], [G, 'data:image/webp;base64,']]) },
      settings: { theme: 'dark', view: 'list', folderViews: { [F]: 'small' } },
    };
    expect(partCounts(data)).toEqual({ tags: 1, thumbnails: 0, folders: 0, photos: 3, settings: 3 });
  });
});

describe('the file', () => {
  const data: BackupData = {
    tags: new Map([[A, ['힙합', 'lofi']]]),
    thumbnails: new Map<string, { url: string } | { text?: string; color?: 'teal' }>([
      [A, { url: 'https://img.example/a.png' }],
      [B, { text: '글', color: 'teal' }],
    ]),
    folders: new Map([[F, { color: 'red' as const, shape: 'grid' as const, text: '폴' }]]),
    photos: { bookmarks: new Map([[A, 'data:image/webp;base64,AAEC']]), folders: new Map([[F, 'data:image/png;base64,AAEC']]) },
    settings: { theme: 'light', view: 'list', folderViews: { [F]: 'small' } },
  };

  it('holds the chosen parts only, and reads back as it was written', () => {
    const text = backupText(data, new Set(['tags', 'photos']), META);
    expect(Object.keys(JSON.parse(text)).sort()).toEqual(['app', 'exportedAt', 'extensionVersion', 'kind', 'photos', 'tags', 'version']);
    expect(parseBackupText(text)).toEqual({
      ok: true,
      backup: { data: { tags: data.tags, photos: data.photos }, exportedAt: new Date(META.exportedAt), skipped: NONE_SKIPPED },
    });
    const all = parseBackupText(backupText(data, ALL, META));
    expect(all.ok && all.backup.data).toEqual(data);
  });

  it('has a chosen part that holds nothing, as an empty part', () => {
    const read = parseBackupText(backupText({}, ALL, META));
    expect(read.ok && read.backup.data).toEqual({
      tags: new Map(),
      thumbnails: new Map(),
      folders: new Map(),
      photos: { bookmarks: new Map(), folders: new Map() },
      settings: {},
    });
  });

  it('is named after the day and time it was made', () => {
    expect(backupFileName(new Date(2026, 11, 10, 9, 5))).toBe('bookmark-gallery-backup-20261210-0905.json');
  });
});

describe('reading a file', () => {
  it('refuses what is not a backup of this extension, and a backup of a newer version', () => {
    const notBackups = [
      '',
      'not json',
      '[]',
      'null',
      JSON.stringify({ app: 'other', kind: 'backup', version: 1 }),
      JSON.stringify({ app: 'bookmark-gallery', version: 1 }),
      fileText({ version: 0 }),
      fileText({ version: 1.5 }),
      fileText({ version: '1' }),
    ];
    for (const text of notBackups) expect(parseBackupText(text)).toEqual({ ok: false, reason: 'notBackup' });
    expect(parseBackupText(fileText({ version: 2 }))).toEqual({ ok: false, reason: 'newer' });
  });

  it('leaves out the entries that break the rules they are kept by, whole, counting them by part', () => {
    const read = parseBackupText(
      fileText({
        exportedAt: 'not a date',
        tags: { [A]: ['  힙합 ', '힙합', 'x'.repeat(26)], short: ['a'], [B]: [], [C]: 'nope' },
        thumbnails: {
          [A]: { url: 'ftp://img.example/a.png' },
          // A color not known leaves out the text that would be read too.
          [B]: { text: 'abc', color: 'nope' },
          [C]: { text: '글자가아주아주아주긴글자입니다', color: 'teal', note: '모르는 이름은 보지 않음' },
          [D]: { text: '   ' },
        },
        // F: the image wins over the text, as the store reads them. H: a color not known leaves out its shape.
        folders: { [F]: { shape: 'grid', url: 'https://img.example/f.png', text: '무시' }, XYZ12345: { color: 'red' }, [G]: {}, [H]: { color: 'nope', shape: 'film' } },
        photos: { bookmarks: { [A]: 'data:image/webp;base64,AAEC', [B]: 'https://img.example/b.png' }, folders: { [F]: 'data:text/plain;base64,AAEC' } },
        settings: { theme: 'sepia', view: 'list', folderViews: { [F]: 'small', [G]: 'huge' }, shortcuts: 'S', extra: 1 },
        cache: { anything: 1 },
      }),
    );
    expect(read).toEqual({
      ok: true,
      backup: {
        data: {
          tags: new Map([[A, ['힙합']]]),
          thumbnails: new Map([[C, { text: '글자가아주아주아주긴글자', color: 'teal' }]]),
          folders: new Map([[F, { shape: 'grid', url: 'https://img.example/f.png' }]]),
          photos: { bookmarks: new Map([[A, 'data:image/webp;base64,AAEC']]), folders: new Map() },
          settings: { view: 'list', folderViews: { [F]: 'small' } },
        },
        exportedAt: undefined,
        skipped: { tags: 3, thumbnails: 3, folders: 3, photos: 2, settings: 3 },
      },
    });
  });

  it('takes a part as in the file only when its value is an object; the photos’ two groups, as empty when they are not', () => {
    for (const tags of [[], null, 'x', 0]) {
      expect(parseBackupText(fileText({ tags }))).toEqual({ ok: true, backup: { data: {}, exportedAt: undefined, skipped: NONE_SKIPPED } });
    }
    expect(parseBackupText(fileText({ photos: { bookmarks: [], folders: 'x' } }))).toEqual({
      ok: true,
      backup: { data: { photos: { bookmarks: new Map(), folders: new Map() } }, exportedAt: undefined, skipped: NONE_SKIPPED },
    });
  });
});

describe('importing into storage.sync', () => {
  it('puts the file’s value in place for each key it has and keeps the others, in one write', () => {
    const current = sync(
      { [A]: ['old'], [B]: ['keep'] },
      {
        [`th.${A}`]: 'https://img.example/old.png',
        [`th.${B}`]: { t: 'B' },
        fc: { [F]: 'blue', [G]: 'red' },
        fs: { [F]: 'film' },
        [`fl.${F}`]: { u: 'https://img.example/old.png' },
        [`fl.${G}`]: { t: 'G' },
        other: 1,
      },
    );
    const data: BackupData = {
      tags: new Map([
        [A, ['new']],
        [C, ['c']],
      ]),
      thumbnails: new Map([[A, { text: '새', color: 'teal' as const }]]),
      folders: new Map([[F, { color: 'red' as const, text: '폴' }]]),
    };
    const plan = planSyncImport(current, data, ALL, 'r1');
    if (!plan.ok) throw new Error(plan.reason);
    const after = written(current, plan);
    expect(tagsIn(after)).toEqual({ [A]: ['new'], [B]: ['keep'], [C]: ['c'] });
    expect(after.m).toMatchObject({ v: 1, r: 'r1' });
    expect(after[`th.${A}`]).toEqual({ t: '새', c: 'teal' });
    expect(after[`th.${B}`]).toEqual({ t: 'B' });
    // F takes the file's color and text, and loses the shape and image the file does not have; G stays.
    expect(after.fc).toEqual({ [F]: 'red', [G]: 'red' });
    expect(after.fs).toBeUndefined();
    expect(after[`fl.${F}`]).toEqual({ t: '폴' });
    expect(after[`fl.${G}`]).toEqual({ t: 'G' });
    expect(after.other).toBe(1);
    expect(plan.remove).toEqual(['fs']);
  });

  it('takes a folder’s image away when the file has none for it, and writes only the chosen parts', () => {
    const current = sync({ [A]: ['old'] }, { [`th.${A}`]: 'https://img.example/old.png', [`fl.${F}`]: { u: 'https://img.example/f.png' } });
    const data: BackupData = {
      tags: new Map([[A, ['new']]]),
      thumbnails: new Map([[A, { url: 'https://img.example/new.png' }]]),
      folders: new Map([[F, { shape: 'grid' as const }]]),
    };
    expect(planSyncImport(current, data, new Set(['thumbnails']), 'r1')).toEqual({
      ok: true,
      set: { [`th.${A}`]: 'https://img.example/new.png' },
      remove: [],
    });
    expect(planSyncImport(current, data, new Set(['folders']), 'r1')).toEqual({ ok: true, set: { fs: { [F]: 'grid' } }, remove: [`fl.${F}`] });
  });

  it('writes nothing when storage.sync would go past its limits: bytes, bytes of an item, items', () => {
    const tags = new Map(Array.from({ length: 5000 }, (_, n) => [urlKeyOf(n), [`${'x'.repeat(20)}${n}`]]));
    expect(planSyncImport(sync({}), { tags }, ALL, 'r1')).toEqual({ ok: false, reason: 'quota' });
    const colors = new Map(Array.from({ length: 600 }, (_, n) => [n.toString(16).padStart(8, '0'), { color: 'red' as const }]));
    expect(planSyncImport(sync({}), { folders: colors }, ALL, 'r1')).toEqual({ ok: false, reason: 'quota' });
    // Thumbnails and folders leave 16 items to the tag document: counted without its items (2 here, 14
    // at most), so it always has room.
    const thumbnails = (count: number) => new Map(Array.from({ length: count }, (_, n) => [urlKeyOf(n), { url: 'https://i.example/' }]));
    expect(planSyncImport(sync({}), { thumbnails: thumbnails(496) }, ALL, 'r1').ok).toBe(true);
    expect(planSyncImport(sync({}), { thumbnails: thumbnails(497) }, ALL, 'r1')).toEqual({ ok: false, reason: 'quota' });
  });

  it('keeps what a folder has when the file’s entry for it breaks a rule: the entry is skipped and counted', () => {
    const read = parseBackupText(fileText({ folders: { [F]: { color: 'nope', shape: 'film' } } }));
    if (!read.ok) throw new Error(read.reason);
    expect(read.backup.skipped.folders).toBe(1);
    const current = sync({}, { fc: { [F]: 'red', [G]: 'blue' }, fs: { [F]: 'grid' } });
    const plan = planSyncImport(current, read.backup.data, ALL, 'r1');
    if (!plan.ok) throw new Error(plan.reason);
    const after = written(current, plan);
    expect(after.fc).toEqual({ [F]: 'red', [G]: 'blue' });
    expect(after.fs).toEqual({ [F]: 'grid' });
  });

  it('removes first, then sets: a nearly full storage.sync takes what fits once the import is done', async () => {
    // F's image (about 1,000 bytes) goes away for a color, and A gets an image address of about 900.
    const current: Record<string, unknown> = { [`fl.${F}`]: { u: `https://img.example/${'f'.repeat(980)}` } };
    for (let n = 0; bytesOf(current) < QUOTA_BYTES - 8_400; n += 1) current[`pad${n}`] = 'x'.repeat(8_000);
    current.last = 'x'.repeat(QUOTA_BYTES - 400 - bytesOf(current) - itemBytes('last', ''));
    expect(bytesOf(current)).toBe(QUOTA_BYTES - 400);
    const data: BackupData = {
      folders: new Map([[F, { color: 'red' as const }]]),
      thumbnails: new Map([[A, { url: `https://img.example/${'a'.repeat(880)}` }]]),
    };
    const plan = planSyncImport(current, data, ALL, 'r1');
    if (!plan.ok) throw new Error(plan.reason);
    expect(plan.remove).toEqual([`fl.${F}`]);
    // Set first, the items would not fit before the removal made room.
    await expect(quotaArea(current).set(plan.set)).rejects.toThrow('quota');
    const area = quotaArea(current);
    await writeSyncPlan(area, plan);
    expect(area.kept).toEqual(written(current, plan));
    expect(bytesOf(area.kept)).toBeLessThanOrEqual(QUOTA_BYTES);
  });

  it('stops when the tags kept cannot be read now, unless the tags are not imported', () => {
    const data: BackupData = { tags: new Map([[A, ['x']]]), thumbnails: new Map([[A, { url: 'https://img.example/a.png' }]]) };
    const newer = { m: { v: 2, r: 'x', n: 1 }, c0: { r: 'x', s: '{}' } };
    const arriving = { m: { v: 1, r: 'x', n: 2 }, c0: { r: 'x', s: '{' } };
    expect(planSyncImport(newer, data, ALL, 'r1')).toEqual({ ok: false, reason: 'tagsUnreadable' });
    expect(planSyncImport(arriving, data, ALL, 'r1')).toEqual({ ok: false, reason: 'tagsIncomplete' });
    expect(planSyncImport(newer, data, new Set(['thumbnails']), 'r1').ok).toBe(true);
  });
});

describe('importing the display settings', () => {
  it('writes the settings the file has; a folder view goes to every folder with its key, added to those kept', () => {
    const { items, skipped } = settingsItems(
      { theme: 'light', view: 'list', folderViews: { [F]: 'small', [G]: 'large' }, shortcuts: parseShortcuts(null), language: 'en' },
      new Map([[F, ['10', '12']]]),
      new Map([['11', 'list' as const]]),
    );
    expect(Object.keys(items).sort()).toEqual(['gallery.folderViews', 'gallery.language', 'gallery.shortcuts', 'gallery.theme', 'gallery.view']);
    expect(items['gallery.theme']).toBe('light');
    expect(items['gallery.view']).toBe('list');
    expect(JSON.parse(items['gallery.folderViews']!)).toEqual({ 10: 'small', 11: 'list', 12: 'small' });
    expect(JSON.parse(items['gallery.shortcuts']!)).toEqual(parseShortcuts(null));
    expect(items['gallery.language']).toBe('en');
    // G has no folder here.
    expect(skipped).toBe(1);
  });
});

describe('photos in the file', () => {
  it('go in as data URLs and come back as the same bytes and type; what is not an image’s is not read', async () => {
    const url = await blobToDataUrl(new Blob([new Uint8Array([0, 1, 2, 250, 255])], { type: 'image/webp' }));
    expect(url).toBe('data:image/webp;base64,AAEC+v8=');
    const back = dataUrlToBlob(url)!;
    expect(back.type).toBe('image/webp');
    expect([...new Uint8Array(await back.arrayBuffer())]).toEqual([0, 1, 2, 250, 255]);
    expect(dataUrlToBlob('data:image/webp;base64,@@@@')).toBeUndefined();
    expect(dataUrlToBlob('data:image/webp;base64,A')).toBeUndefined();
    expect(dataUrlToBlob('data:text/plain;base64,AAEC')).toBeUndefined();
  });
});
