import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_ITEMS, QUOTA_BYTES, assemble, decodeMetadata, encodeMetadata, toItems } from '../../src/storage/codec';
import { TAG_ITEMS_RESERVED } from '../../src/storage/quota';
import {
  MAX_TAG_LENGTH,
  MAX_TAGS,
  MIN_SAVE_INTERVAL_MS,
  MetadataStore,
  SAVE_DELAY_MS,
  normalizeTags,
  tagKey,
  type StoreError,
  type TagChange,
  type TagEdit,
} from '../../src/storage/metadata-store';
import { FakeSyncArea } from './helpers/fake-sync-area';

const A = 'AAAAAAAA';
const B = 'BBBBBBBB';
const C = 'CCCCCCCC';
const D = 'DDDDDDDD';
const E = 'EEEEEEEE';

/** A key for item `i`: 8 base64url characters. */
function key(i: number): string {
  return i.toString(36).padStart(8, '0');
}

/** Storage holding `tags` by key, as a save from another PC left it before the store opens (no set, no onChanged). */
function areaWith(tags: Record<string, string[]>): FakeSyncArea {
  const area = new FakeSyncArea();
  for (const [name, value] of Object.entries(toItems(encodeMetadata({ tags: new Map(Object.entries(tags)) }), 'seed'))) area.items.set(name, value);
  return area;
}

/** The tags by key in the document saved in `area`. */
async function savedTags(area: FakeSyncArea): Promise<Map<string, string[]>> {
  const assembled = assemble(await area.get(null));
  if (assembled.state !== 'ready') throw new Error(`no saved document: ${assembled.state}`);
  return decodeMetadata(assembled.text).tags;
}

/** The changes of an edit that went through, by key. */
function changesOf(edit: TagEdit): Map<string, Omit<TagChange, 'key'>> {
  if (!edit.ok) throw new Error(edit.reason);
  return new Map(edit.changes.map(({ key: changed, before, after }) => [changed, { before, after }]));
}

/** A promise held until `open` is called: a storage call made to wait while a test does something. */
function gate(): { held: Promise<void>; open: () => void } {
  let open!: () => void;
  const held = new Promise<void>((resolve) => (open = resolve));
  return { held, open };
}

describe('tagKey', () => {
  it('is the same for spellings that differ only in letter case, cleaned, without the locale (078)', () => {
    expect(tagKey('AI')).toBe(tagKey('ai'));
    expect(tagKey('Lo-Fi')).toBe('lo-fi');
    expect(tagKey('  Lo   Fi​')).toBe('lo fi');
    expect(tagKey('é')).toBe(tagKey('É'));
    expect(tagKey('İstanbul')).toBe(tagKey('i̇stanbul'));
    expect(tagKey('AI')).not.toBe(tagKey('A1'));
  });
});

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('normalizeTags', () => {
  it('trims, joins whitespace, drops empty and case-insensitive repeats, keeps order', () => {
    expect(normalizeTags(['  힙합 ', 'Lo  fi', '', '   ', 'lo fi', 'HIPHOP', 'hiphop'])).toEqual(['힙합', 'Lo fi', 'HIPHOP']);
  });

  it('compares in NFC form and without locale rules, and drops invisible-only tags', () => {
    expect(normalizeTags(['e\u0301', '\u00e9'])).toEqual(['\u00e9']);
    expect(normalizeTags(['İstanbul', 'i̇stanbul'])).toEqual(['İstanbul']);
    expect(normalizeTags(['\u200b', '\u3164', '\u200b태그\u200b'])).toEqual(['태그']);
  });

  it(`drops tags longer than ${MAX_TAG_LENGTH} characters, counting emoji as one`, () => {
    expect(normalizeTags(['가'.repeat(MAX_TAG_LENGTH + 1), '나'.repeat(MAX_TAG_LENGTH)])).toEqual(['나'.repeat(MAX_TAG_LENGTH)]);
    expect(normalizeTags(['🎵'.repeat(MAX_TAG_LENGTH)])).toEqual(['🎵'.repeat(MAX_TAG_LENGTH)]);
    expect(normalizeTags(['🎵'.repeat(MAX_TAG_LENGTH + 1)])).toEqual([]);
  });

  it(`keeps the first ${MAX_TAGS} tags`, () => {
    const tags = Array.from({ length: MAX_TAGS + 3 }, (_, i) => `t${i}`);
    expect(normalizeTags(tags)).toEqual(tags.slice(0, MAX_TAGS));
    // Repeats and dropped tags do not count.
    expect(normalizeTags(['a', 'A', 'x'.repeat(30), ...tags]).length).toBe(MAX_TAGS);
  });
});

describe('MetadataStore', () => {
  it('starts empty and ready on empty storage', async () => {
    const store = await MetadataStore.open(new FakeSyncArea());
    expect(store.isReady()).toBe(true);
    expect(store.getTags(A)).toEqual([]);
  });

  it('clears every tag at once, edits not saved yet too, leaving no save waiting (066)', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    store.setTags(A, ['힙합']);
    await store.flush();
    store.setTags(B, ['lofi']);
    await store.clear();
    expect(store.isSaved()).toBe(true);
    expect([store.getTags(A), store.getTags(B)]).toEqual([[], []]);
    const writes = area.setCalls.length;
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    expect(area.setCalls).toHaveLength(writes);
    const reopened = await MetadataStore.open(area);
    expect(reopened.getTags(A)).toEqual([]);
    expect(reopened.getTags(B)).toEqual([]);
  });

  it('clears tags it cannot read by removing their items, starting empty (066)', async () => {
    const area = new FakeSyncArea();
    await area.set({ m: { v: 99, r: 'x', n: 1 }, c0: 'not ours', th: 'other' });
    const store = await MetadataStore.open(area);
    expect(store.isReady()).toBe(false);
    await store.clear();
    expect(store.isReady()).toBe(true);
    expect(area.removeCalls).toEqual([['m', 'c0']]);
    expect(Object.keys(await area.get(null))).toEqual(['th']);
  });

  it('batches edits into one write SAVE_DELAY_MS after the last edit', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    store.setTags(A, ['힙합']);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS - 100);
    store.setTags(B, ['lofi']);
    store.setTags(A, ['힙합', 'lofi']);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS - 1);
    expect(area.setCalls).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(area.setCalls).toHaveLength(1);

    const reopened = await MetadataStore.open(area);
    expect(reopened.getTags(A)).toEqual(['힙합', 'lofi']);
    expect(reopened.getTags(B)).toEqual(['lofi']);
  });

  it(`keeps writes at least ${MIN_SAVE_INTERVAL_MS} ms apart`, async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const times: number[] = [];
    const set = area.set.bind(area);
    area.set = async (items) => {
      times.push(Date.now());
      return set(items);
    };
    for (let i = 0; i < 20; i += 1) {
      store.setTags(A, [`t${i}`]);
      await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + 10);
    }
    await vi.advanceTimersByTimeAsync(MIN_SAVE_INTERVAL_MS);
    for (let i = 1; i < times.length; i += 1) {
      expect(times[i]! - times[i - 1]!).toBeGreaterThanOrEqual(MIN_SAVE_INTERVAL_MS);
    }
    expect((await MetadataStore.open(area)).getTags(A)).toEqual(['t19']);
  });

  it('removing all tags deletes the entry', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    store.setTags(A, ['x']);
    await store.flush();
    store.setTags(A, ['  ']);
    await store.flush();
    expect((await MetadataStore.open(area)).getTags(A)).toEqual([]);
    expect(store.getTags(A)).toEqual([]);
  });

  it('fits tags for 3,000 bookmarks in the sync quota', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const names = ['힙합', 'lofi', '재즈', '공부', '운동', '요리', '여행', 'k-pop', '뉴스', '개발'];
    for (let i = 0; i < 3000; i += 1) store.setTags(key(i), [names[i % 10]!, names[(i * 7) % 10]!]);
    const errors: StoreError[] = [];
    store.onError((error) => errors.push(error));
    await store.flush();
    expect(errors).toEqual([]);
    const usage = await store.usage();
    expect(usage.bytes).toBeLessThan(QUOTA_BYTES * 0.6);
    expect((await MetadataStore.open(area)).getTags(key(2999))).toHaveLength(2);
  });

  it('reports a quota error and keeps the edits when the data would not fit', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const errors: StoreError[] = [];
    store.onError((error) => errors.push(error));
    for (let i = 0; i < 3000; i += 1) store.setTags(key(i), [`고유한 긴 태그 이름 ${i}`]);
    await store.flush();
    expect(errors[0]?.type).toBe('quota');
    expect(area.setCalls).toHaveLength(0);
    expect(store.getTags(key(5))).toEqual(['고유한 긴 태그 이름 5']);
  });

  it('counts other data in storage.sync toward the quota', async () => {
    const area = new FakeSyncArea();
    area.items.set('other', 'x'.repeat(101_800));
    const store = await MetadataStore.open(area);
    const errors: StoreError[] = [];
    store.onError((error) => errors.push(error));
    store.setTags(A, Array.from({ length: 10 }, (_, i) => `${i}${'가'.repeat(24)}`));
    await store.flush();
    expect(errors.map((error) => error.type)).toEqual(['quota']);
    expect(area.setCalls).toHaveLength(0);
    expect(store.isSaved()).toBe(false);
  });

  it('treats a quota rejection from Chrome as a quota error without retrying', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const errors: StoreError[] = [];
    store.onError((error) => errors.push(error));
    area.failNextSet = new Error('QUOTA_BYTES quota exceeded');
    store.setTags(A, ['x']);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS * 3);
    expect(errors.map((error) => error.type)).toEqual(['quota']);
    expect(area.setCalls).toHaveLength(0);
    // The next edit tries again.
    store.setTags(B, ['y']);
    await store.flush();
    expect(store.isSaved()).toBe(true);
  });

  it('warns near the limit', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    area.items.set('filler', 'x'.repeat(95_000));
    expect((await store.usage()).nearLimit).toBe(true);
  });

  it('warns near the most items storage.sync takes too, however few their bytes (080)', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const most = MAX_ITEMS - TAG_ITEMS_RESERVED;
    for (let i = 0; i < Math.ceil(most * 0.9) - 1; i += 1) area.items.set(`th.${key(i)}`, 1);
    expect(await store.usage()).toMatchObject({ nearLimit: false });
    area.items.set('th.last', 1);
    expect(await store.usage()).toMatchObject({ nearLimit: true });
  });

  it('forgets the keys named in one save, and leaves the others (080)', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    for (const name of [A, B, C]) store.setTags(name, ['x']);
    await store.flush();
    expect(store.keys()).toEqual([A, B, C]);
    const writes = area.setCalls.length;
    expect(store.forget([A, C, key(9)])).toEqual({ ok: true, changes: [{ key: A, before: ['x'], after: [] }, { key: C, before: ['x'], after: [] }] });
    await store.flush();
    expect(area.setCalls).toHaveLength(writes + 1);
    expect((await MetadataStore.open(area)).keys()).toEqual([B]);
  });

  it('retries after a failed write and reports it', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const errors: StoreError[] = [];
    store.onError((error) => errors.push(error));
    area.failNextSet = new Error('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded');
    store.setTags(A, ['x']);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(errors).toEqual([{ type: 'write', message: 'MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded' }]);
    await vi.advanceTimersByTimeAsync(MIN_SAVE_INTERVAL_MS);
    expect((await MetadataStore.open(area)).getTags(A)).toEqual(['x']);
  });

  it('blanks chunk slots a smaller save no longer uses, in the same write', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    for (let i = 0; i < 2000; i += 1) store.setTags(key(i), ['a']);
    await store.flush();
    const slots = [...area.items.keys()].filter((k) => /^c\d+$/.test(k)).length;
    expect(slots).toBeGreaterThan(1);
    for (let i = 0; i < 2000; i += 1) store.setTags(key(i), []);
    await vi.advanceTimersByTimeAsync(MIN_SAVE_INTERVAL_MS);
    await store.flush();
    expect(area.removeCalls).toEqual([]);
    expect(area.setCalls).toHaveLength(2);
    for (let i = 1; i < slots; i += 1) expect(area.items.get(`c${i}`)).toBe(0);
    expect(await store.usage()).toMatchObject({ bytes: expect.any(Number) });
    expect((await store.usage()).bytes).toBeLessThan(200);

    // Slots left by another PC's larger save are blanked too.
    const other = await MetadataStore.open(area);
    other.setTags(A, ['x']);
    await other.flush();
    expect(area.items.get(`c${slots - 1}`)).toBe(0);
  });

  it('applies changes saved on another PC and tells listeners', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const other = await MetadataStore.open(area);
    let changes = 0;
    store.onChange(() => (changes += 1));
    other.setTags(A, ['원격']);
    await other.flush();
    await vi.advanceTimersByTimeAsync(0);
    expect(store.getTags(A)).toEqual(['원격']);
    expect(changes).toBeGreaterThan(0);
  });

  it('keeps local unsaved edits when a remote change arrives (other keys still update)', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    store.setTags(A, ['local']);
    area.remoteWrite(toItems(JSON.stringify({ v: 1, tags: ['remote'], items: `${A}0;${B}0` }), 'remote-rev'));
    await vi.advanceTimersByTimeAsync(0);
    expect(store.getTags(A)).toEqual(['local']);
    expect(store.getTags(B)).toEqual(['remote']);
    await store.flush();
    const reopened = await MetadataStore.open(area);
    expect(reopened.getTags(A)).toEqual(['local']);
    expect(reopened.getTags(B)).toEqual(['remote']);
  });

  it('waits for every chunk of a remote save before applying it', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const entries = Array.from({ length: 2000 }, (_, i) => `${key(i)}0`).join(';');
    const items = toItems(JSON.stringify({ v: 1, tags: ['remote'], items: entries }), 'r2');
    const { c0, ...rest } = items;
    area.remoteWrite(rest);
    await vi.advanceTimersByTimeAsync(0);
    expect(store.getTags(key(1))).toEqual([]);
    area.remoteWrite({ c0 });
    await vi.advanceTimersByTimeAsync(0);
    expect(store.getTags(key(1))).toEqual(['remote']);
  });

  it.each([
    ['a newer document format', toItems('{"v":2,"tags":[],"items":"","future":true}', 'future')],
    ['a newer manifest format', { m: { v: 2, r: 'future', n: 1, parts: [] }, c0: { r: 'future', s: '{}' } }],
    ['a null manifest', { m: null }],
    ['a manifest that is not an object', { m: 'garbage' }],
    ['a manifest without a revision', { m: { v: 1, n: 1 }, c0: { r: 'x', s: '{}' } }],
    ['a manifest with no chunks', { m: { v: 1, r: 'x', n: 0 } }],
    ['a damaged chunk', toItems('{not json', 'broken')],
  ])('does not save over %s, and reports it', async (_, items) => {
    const area = new FakeSyncArea();
    area.remoteWrite(items);
    const store = await MetadataStore.open(area);
    const errors: StoreError[] = [];
    store.onError((error) => errors.push(error));
    expect(store.isReady()).toBe(false);
    store.setTags(A, ['x']);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS * 5);
    expect(area.setCalls).toHaveLength(0);
    expect(store.getTags(A)).toEqual(['x']);

    // A damaged manifest arriving later is reported to listeners as well.
    area.remoteWrite({ m: null });
    await vi.advanceTimersByTimeAsync(0);
    expect(errors.map((error) => error.type)).toEqual(['unreadable']);
  });

  it('does not save before an incomplete snapshot completes, then saves pending edits', async () => {
    const area = new FakeSyncArea();
    const items = toItems(JSON.stringify({ v: 1, tags: ['remote'], items: `${B}0` }), 'r3');
    area.remoteWrite({ m: items.m });
    const store = await MetadataStore.open(area);
    expect(store.isReady()).toBe(false);
    store.setTags(A, ['local']);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS * 3);
    expect(area.setCalls).toHaveLength(0);

    area.remoteWrite({ c0: items.c0 });
    await vi.advanceTimersByTimeAsync(0);
    expect(store.isReady()).toBe(true);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    const reopened = await MetadataStore.open(area);
    expect(reopened.getTags(A)).toEqual(['local']);
    expect(reopened.getTags(B)).toEqual(['remote']);
  });

  it('ignores the echo of its own save and unrelated keys', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const get = vi.spyOn(area, 'get');
    store.setTags(A, ['x']);
    await store.flush();
    area.remoteWrite({ other: 1 });
    await vi.advanceTimersByTimeAsync(0);
    expect(get).not.toHaveBeenCalled();
  });

  it('cleans tags saved against the current rules by an older version, and saves them', async () => {
    const area = new FakeSyncArea();
    const long = 'x'.repeat(MAX_TAG_LENGTH + 1);
    const many = Array.from({ length: 12 }, (_, i) => `t${i}`);
    const dict = [long, '짧은', ...many];
    const items = `${A}0.1;${B}${many.map((_, i) => (i + 2).toString(36)).join('.')};${key(1)}0`;
    area.remoteWrite(toItems(JSON.stringify({ v: 1, tags: dict, items }), 'old-rev'));
    const store = await MetadataStore.open(area);
    expect(store.getTags(A)).toEqual(['짧은']);
    expect(store.getTags(B)).toEqual(many.slice(0, MAX_TAGS));
    expect(store.getTags(key(1))).toEqual([]);
    expect(store.isSaved()).toBe(false);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    expect(store.isSaved()).toBe(true);
    const reopened = await MetadataStore.open(area);
    expect(reopened.getTags(A)).toEqual(['짧은']);
    expect(reopened.getTags(B)).toEqual(many.slice(0, MAX_TAGS));
    expect(reopened.getTags(key(1))).toEqual([]);
    expect(reopened.isSaved()).toBe(true);
  });

  it('cleans a remote save from an older version too, keeping local unsaved edits', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    store.setTags(A, ['local']);
    const long = 'y'.repeat(MAX_TAG_LENGTH + 1);
    area.remoteWrite(toItems(JSON.stringify({ v: 1, tags: ['remote', long], items: `${A}0;${B}0.1` }), 'remote-rev'));
    await vi.advanceTimersByTimeAsync(0);
    expect(store.getTags(A)).toEqual(['local']);
    expect(store.getTags(B)).toEqual(['remote']);
    await store.flush();
    const reopened = await MetadataStore.open(area);
    expect(reopened.getTags(A)).toEqual(['local']);
    expect(reopened.getTags(B)).toEqual(['remote']);
  });

  it('a remote save with nothing to clean does not push back the save of local edits', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    store.setTags(A, ['local']);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS - 200);
    area.remoteWrite(toItems(JSON.stringify({ v: 1, tags: ['remote'], items: `${B}0` }), 'remote-rev'));
    await vi.advanceTimersByTimeAsync(250);
    expect(area.setCalls).toHaveLength(1);
    expect(store.isSaved()).toBe(true);
  });

  it('keeps spellings that differ only in letter case as they are saved: loading writes nothing (078)', async () => {
    const area = areaWith({ [A]: ['AI', 'x'], [B]: ['ai'], [C]: ['Ai'] });
    const store = await MetadataStore.open(area);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    expect(area.setCalls).toHaveLength(0);
    expect(store.isSaved()).toBe(true);
    expect([store.getTags(A), store.getTags(B), store.getTags(C)]).toEqual([['AI', 'x'], ['ai'], ['Ai']]);
  });
});

describe('MetadataStore tag edits (078)', () => {
  it('renames every spelling of a tag on every key, each in its place, and saves it for every PC', async () => {
    // The store does not know which pages this PC has bookmarks of: every key is renamed.
    const area = areaWith({ [A]: ['x', 'AI', 'y'], [B]: ['ai'], [C]: ['Ai', 'z'], [D]: ['other'] });
    const store = await MetadataStore.open(area);
    let told = 0;
    store.onChange(() => (told += 1));
    const result = store.renameTag('aI', '  ML ');
    expect(changesOf(result)).toEqual(
      new Map([
        [A, { before: ['x', 'AI', 'y'], after: ['x', 'ML', 'y'] }],
        [B, { before: ['ai'], after: ['ML'] }],
        [C, { before: ['Ai', 'z'], after: ['ML', 'z'] }],
      ]),
    );
    expect(told).toBe(1);
    expect([store.getTags(A), store.getTags(B), store.getTags(C), store.getTags(D)]).toEqual([['x', 'ML', 'y'], ['ML'], ['ML', 'z'], ['other']]);
    expect(store.isSaved()).toBe(false);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(area.setCalls).toHaveLength(1);
    const reopened = await MetadataStore.open(area);
    expect([reopened.getTags(A), reopened.getTags(B), reopened.getTags(C), reopened.getTags(D)]).toEqual([['x', 'ML', 'y'], ['ML'], ['ML', 'z'], ['other']]);
  });

  it('renames a tag to another spelling of itself on every key that spells it otherwise', async () => {
    const store = await MetadataStore.open(areaWith({ [A]: ['AI'], [B]: ['ai', 'x'], [C]: ['Ai'] }));
    expect([...changesOf(store.renameTag('ai', 'AI')).keys()].sort()).toEqual([B, C]);
    expect([store.getTags(A), store.getTags(B), store.getTags(C)]).toEqual([['AI'], ['AI', 'x'], ['AI']]);
  });

  it('renaming a tag to another tag joins them: a key with both keeps one, in the first place, and none gets more tags', async () => {
    const eight = Array.from({ length: MAX_TAGS - 2 }, (_, i) => `t${i}`);
    const area = areaWith({
      [A]: ['AI', 'ML'],
      [B]: ['ml', 'x', 'ai'],
      [C]: ['ai'],
      [D]: ['ML'],
      [E]: [...eight, 'AI', 'ML'],
    });
    const store = await MetadataStore.open(area);
    const changes = changesOf(store.renameTag('AI', 'ML'));
    expect(changes).toEqual(
      new Map([
        [A, { before: ['AI', 'ML'], after: ['ML'] }],
        [B, { before: ['ml', 'x', 'ai'], after: ['ml', 'x'] }],
        [C, { before: ['ai'], after: ['ML'] }],
        [E, { before: [...eight, 'AI', 'ML'], after: [...eight, 'ML'] }],
      ]),
    );
    for (const { before, after } of changes.values()) expect(after.length).toBeLessThanOrEqual(before.length);
    expect(store.getTags(D)).toEqual(['ML']);
    await store.flush();
    const saved = await savedTags(area);
    expect([saved.get(A), saved.get(B), saved.get(C), saved.get(D), saved.get(E)]).toEqual([['ML'], ['ml', 'x'], ['ML'], ['ML'], [...eight, 'ML']]);
  });

  it('deletes every spelling of a tag from every key; a key left without tags goes', async () => {
    const area = areaWith({ [A]: ['AI', 'x'], [B]: ['ai'], [C]: ['y'] });
    const store = await MetadataStore.open(area);
    let told = 0;
    store.onChange(() => (told += 1));
    expect(changesOf(store.deleteTag('Ai'))).toEqual(
      new Map([
        [A, { before: ['AI', 'x'], after: ['x'] }],
        [B, { before: ['ai'], after: [] }],
      ]),
    );
    expect(told).toBe(1);
    expect([store.getTags(A), store.getTags(B), store.getTags(C)]).toEqual([['x'], [], ['y']]);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(area.setCalls).toHaveLength(1);
    const saved = await savedTags(area);
    expect([...saved.keys()].sort()).toEqual([A, C]);
    expect(saved.get(A)).toEqual(['x']);
  });

  it('saves a rename, a join, a delete and an undo with one storage.sync write each, however many keys and chunks', async () => {
    const tags: Record<string, string[]> = {};
    for (let i = 0; i < 2000; i += 1) tags[key(i)] = [i % 2 === 0 ? 'ai' : 'AI', 'x', `n${i % 50}`];
    const area = areaWith(tags);
    expect([...area.items.keys()].filter((name) => /^c\d+$/.test(name)).length).toBeGreaterThan(1);
    const store = await MetadataStore.open(area);
    const step = async (edit: () => TagEdit): Promise<TagEdit> => {
      const writes = area.setCalls.length;
      const result = edit();
      await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
      expect(area.setCalls).toHaveLength(writes + 1);
      // The one write holds every chunk of the document.
      expect(Object.keys(area.setCalls.at(-1)!).filter((name) => /^c\d+$/.test(name)).length).toBeGreaterThan(1);
      return result;
    };
    const renamed = await step(() => store.renameTag('AI', 'ML'));
    expect(changesOf(renamed).size).toBe(2000);
    const joined = await step(() => store.renameTag('x', 'ml'));
    expect(changesOf(joined).size).toBe(2000);
    const deleted = await step(() => store.deleteTag('N1'));
    expect(changesOf(deleted).size).toBe(40);
    const undone = await step(() => store.revertTagEdit(deleted.ok ? deleted.changes : []));
    expect(changesOf(undone).size).toBe(40);
    const reopened = await MetadataStore.open(area);
    expect(reopened.getTags(key(0))).toEqual(['ML', 'n0']);
    expect(reopened.getTags(key(1))).toEqual(['ML', 'n1']);
  });

  it('undoes only the keys not changed again since, here or on another PC', async () => {
    const area = areaWith({ [A]: ['AI', 'x'], [B]: ['ai'], [C]: ['AI'], [D]: ['ai', 'y'], [E]: ['ai'] });
    const store = await MetadataStore.open(area);
    const renamed = store.renameTag('ai', 'ML');
    if (!renamed.ok) throw new Error(renamed.reason);
    await store.flush();
    // Changed again here, then on another PC.
    store.setTags(B, ['ML', 'new']);
    await store.flush();
    const other = await MetadataStore.open(area);
    other.setTags(C, ['ML', 'remote']);
    other.setTags(E, []);
    await other.flush();
    await vi.advanceTimersByTimeAsync(0);
    expect(store.getTags(C)).toEqual(['ML', 'remote']);

    const writes = area.setCalls.length;
    let told = 0;
    store.onChange(() => (told += 1));
    expect(changesOf(store.revertTagEdit(renamed.changes))).toEqual(
      new Map([
        [A, { before: ['ML', 'x'], after: ['AI', 'x'] }],
        [D, { before: ['ML', 'y'], after: ['ai', 'y'] }],
      ]),
    );
    expect(told).toBe(1);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    expect(area.setCalls).toHaveLength(writes + 1);
    const reopened = await MetadataStore.open(area);
    expect([A, B, C, D, E].map((entry) => reopened.getTags(entry))).toEqual([['AI', 'x'], ['ML', 'new'], ['ML', 'remote'], ['ai', 'y'], []]);
  });

  it('undoing a delete gives back the keys it emptied, unless they got tags again', async () => {
    const store = await MetadataStore.open(areaWith({ [A]: ['old'], [B]: ['old'], [C]: ['old', 'x'] }));
    const deleted = store.deleteTag('OLD');
    if (!deleted.ok) throw new Error(deleted.reason);
    store.setTags(B, ['new']);
    expect([...changesOf(store.revertTagEdit(deleted.changes)).keys()].sort()).toEqual([A, C]);
    expect([store.getTags(A), store.getTags(B), store.getTags(C)]).toEqual([['old'], ['new'], ['old', 'x']]);
  });

  it('changes and writes nothing for a tag no key has', async () => {
    const area = areaWith({ [A]: ['x'] });
    const store = await MetadataStore.open(area);
    let told = 0;
    store.onChange(() => (told += 1));
    expect(store.renameTag('none', 'y')).toEqual({ ok: true, changes: [] });
    expect(store.deleteTag('none')).toEqual({ ok: true, changes: [] });
    expect(store.revertTagEdit([])).toEqual({ ok: true, changes: [] });
    expect(told).toBe(0);
    expect(store.isSaved()).toBe(true);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS * 3);
    expect(area.setCalls).toHaveLength(0);
  });

  it('refuses to rename a tag to a name the store would drop, changing nothing', async () => {
    const store = await MetadataStore.open(areaWith({ [A]: ['AI'] }));
    expect(() => store.renameTag('AI', ' ​ ')).toThrow(RangeError);
    expect(() => store.renameTag('AI', 'x'.repeat(MAX_TAG_LENGTH + 1))).toThrow(RangeError);
    expect(store.getTags(A)).toEqual(['AI']);
    expect(store.isSaved()).toBe(true);
  });

  it.each([
    ['cannot be read', toItems('{"v":2,"tags":[],"items":""}', 'future')],
    ['has not all arrived', { m: toItems(encodeMetadata({ tags: new Map([[B, ['ai']]]) }), 'r').m }],
  ])('changes nothing and says notReady while what is saved %s', async (_, items) => {
    const area = new FakeSyncArea();
    area.remoteWrite(items);
    const store = await MetadataStore.open(area);
    expect(store.isReady()).toBe(false);
    let told = 0;
    store.onChange(() => (told += 1));
    const notReady = { ok: false, reason: 'notReady' };
    expect(store.renameTag('ai', 'ML')).toEqual(notReady);
    expect(store.deleteTag('ai')).toEqual(notReady);
    expect(store.revertTagEdit([{ key: B, before: ['x'], after: ['ai'] }])).toEqual(notReady);
    expect(told).toBe(0);
    expect(store.isSaved()).toBe(true);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS * 3);
    expect(area.setCalls).toHaveLength(0);
  });

  it('a rename refused while the snapshot had not all arrived is not done once it has', async () => {
    const items = toItems(encodeMetadata({ tags: new Map([[B, ['ai']]]) }), 'r');
    const area = new FakeSyncArea();
    area.remoteWrite({ m: items.m });
    const store = await MetadataStore.open(area);
    expect(store.renameTag('ai', 'ML')).toEqual({ ok: false, reason: 'notReady' });
    area.remoteWrite({ c0: items.c0 });
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS * 3);
    expect(store.isReady()).toBe(true);
    expect(store.getTags(B)).toEqual(['ai']);
    expect(area.setCalls).toHaveLength(0);
  });

  it('saves an edit made while a save waits for the sizes, rather than taking it as saved', async () => {
    const area = areaWith({ [A]: ['ai'], [B]: ['x'] });
    const store = await MetadataStore.open(area);
    store.setTags(B, ['y']);
    const sizes = area.getBytesInUse.bind(area);
    const measuring = gate();
    vi.spyOn(area, 'getBytesInUse').mockImplementationOnce(async (keys) => {
      await measuring.held;
      return sizes(keys);
    });
    // The save of that edit starts and waits for the sizes; the tag is renamed meanwhile.
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(changesOf(store.renameTag('ai', 'ML')).size).toBe(1);
    measuring.open();
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    expect(area.setCalls).toHaveLength(1);
    expect(store.isSaved()).toBe(true);
    const saved = await savedTags(area);
    expect([saved.get(A), saved.get(B)]).toEqual([['ML'], ['y']]);
  });

  /** Edits B, then has `items`, saved on another PC, read while this PC's save of the edit waits for the sizes. */
  async function saveWhileLoading(items: Record<string, unknown>) {
    const area = areaWith({ [A]: ['x'], [B]: ['y'] });
    const store = await MetadataStore.open(area);
    store.setTags(B, ['b']);
    const read = area.get.bind(area);
    const sizes = area.getBytesInUse.bind(area);
    const loading = gate();
    const measuring = gate();
    vi.spyOn(area, 'get').mockImplementationOnce(async (keys) => {
      await loading.held;
      return read(keys);
    });
    vi.spyOn(area, 'getBytesInUse').mockImplementationOnce(async (keys) => {
      await measuring.held;
      return sizes(keys);
    });
    area.remoteWrite(items);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    loading.open();
    await vi.advanceTimersByTimeAsync(0);
    measuring.open();
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    return { area, store };
  }

  it('writes what another PC saved, taken in while a save waits for the sizes, with the edit', async () => {
    const { area, store } = await saveWhileLoading(toItems(encodeMetadata({ tags: new Map([[A, ['remote']], [B, ['y']]]) }), 'other'));
    expect(area.setCalls).toHaveLength(1);
    expect(store.isSaved()).toBe(true);
    const saved = await savedTags(area);
    expect([saved.get(A), saved.get(B)]).toEqual([['remote'], ['b']]);
  });

  it('does not write over what it cannot read, found while a save waits for the sizes', async () => {
    const newer = toItems('{"v":2,"tags":[],"items":""}', 'future');
    const { area, store } = await saveWhileLoading(newer);
    expect(store.isReady()).toBe(false);
    expect(area.setCalls).toHaveLength(0);
    expect(area.items.get('m')).toEqual(newer.m);
    expect(store.getTags(B)).toEqual(['b']);
  });

  /** Edits B, then has `items` saved elsewhere (another PC, the quick add's window) while this PC's save of the edit measures storage. */
  async function saveWhileMeasuring(items: Record<string, unknown>) {
    const area = areaWith({ [A]: ['x'], [B]: ['y'] });
    const store = await MetadataStore.open(area);
    store.setTags(B, ['b']);
    const sizes = area.getBytesInUse.bind(area);
    const measuring = gate();
    vi.spyOn(area, 'getBytesInUse').mockImplementationOnce(async (keys) => {
      await measuring.held;
      return sizes(keys);
    });
    // The save of the edit starts and measures; the other save is told meanwhile.
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    area.remoteWrite(items);
    await vi.advanceTimersByTimeAsync(0);
    measuring.open();
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    return { area, store };
  }

  it('reads what was saved elsewhere while a save measures storage, and writes it with the edit (078)', async () => {
    const { area, store } = await saveWhileMeasuring(toItems(encodeMetadata({ tags: new Map([[A, ['remote']], [B, ['y']]]) }), 'other'));
    expect(area.setCalls).toHaveLength(1);
    expect(store.isSaved()).toBe(true);
    const saved = await savedTags(area);
    expect([saved.get(A), saved.get(B)]).toEqual([['remote'], ['b']]);
    expect(store.getTags(A)).toEqual(['remote']);
  });

  it('does not write over what it cannot read, saved elsewhere while a save measures storage (078)', async () => {
    const newer = toItems('{"v":2,"tags":[],"items":""}', 'future');
    const { area, store } = await saveWhileMeasuring(newer);
    expect(store.isReady()).toBe(false);
    expect(area.setCalls).toHaveLength(0);
    expect(area.items.get('m')).toEqual(newer.m);
  });
});

describe('MetadataStore.saveNow (078: the quick add’s window going away)', () => {
  it('writes in the same turn, without measuring storage first, and takes the edits as saved', async () => {
    const area = areaWith({ [A]: ['x'] });
    const store = await MetadataStore.open(area);
    const sizes = vi.spyOn(area, 'getBytesInUse');
    store.setTags(B, ['b']);
    store.saveNow();
    // Asked before anything is waited for: the page may be gone after this turn.
    expect(area.setCalls).toHaveLength(1);
    expect(sizes).not.toHaveBeenCalled();
    expect(store.isSaved()).toBe(true);
    const saved = await savedTags(area);
    expect([saved.get(A), saved.get(B)]).toEqual([['x'], ['b']]);
    // Its own write comes back as its own (nothing read again), and no other save follows.
    let told = 0;
    store.onChange(() => (told += 1));
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    expect(told).toBe(0);
    expect(area.setCalls).toHaveLength(1);
    // Nothing to save: nothing written.
    store.saveNow();
    expect(area.setCalls).toHaveLength(1);
  });

  it('leaves a save as it was: it measures storage before it writes, after this turn', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const calls: string[] = [];
    const sizes = area.getBytesInUse.bind(area);
    const write = area.set.bind(area);
    vi.spyOn(area, 'getBytesInUse').mockImplementation(async (keys) => {
      calls.push('size');
      return sizes(keys);
    });
    vi.spyOn(area, 'set').mockImplementation(async (items) => {
      calls.push('set');
      return write(items);
    });
    store.setTags(A, ['a']);
    const flushing = store.flush();
    expect(calls).toEqual([]);
    await flushing;
    expect(calls).toEqual(['size', 'size', 'set']);
  });

  it('a save still measuring when it writes finds nothing left to save', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    store.setTags(A, ['1']);
    const sizes = area.getBytesInUse.bind(area);
    const measuring = gate();
    vi.spyOn(area, 'getBytesInUse').mockImplementationOnce(async (keys) => {
      await measuring.held;
      return sizes(keys);
    });
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    store.saveNow();
    expect(area.setCalls).toHaveLength(1);
    measuring.open();
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    expect(area.setCalls).toHaveLength(1);
    expect((await savedTags(area)).get(A)).toEqual(['1']);
  });

  it('writes nothing over a save made elsewhere not read yet: a save takes both later', async () => {
    const area = areaWith({ [A]: ['x'] });
    const store = await MetadataStore.open(area);
    const read = area.get.bind(area);
    const loading = gate();
    vi.spyOn(area, 'get').mockImplementationOnce(async (keys) => {
      await loading.held;
      return read(keys);
    });
    area.remoteWrite(toItems(encodeMetadata({ tags: new Map([[A, ['remote']]]) }), 'other'));
    await vi.advanceTimersByTimeAsync(0);
    store.setTags(B, ['b']);
    store.saveNow();
    expect(area.setCalls).toHaveLength(0);
    loading.open();
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    expect(area.setCalls).toHaveLength(1);
    const saved = await savedTags(area);
    expect([saved.get(A), saved.get(B)]).toEqual([['remote'], ['b']]);
  });

  it('what does not fit is refused whole: what storage.sync holds stays, the edits wait, and it says why', async () => {
    const area = areaWith({ [A]: ['x'] });
    // Other data in storage.sync, near its limit.
    for (let i = 0; i < 12; i += 1) area.items.set(`other${i}`, 'o'.repeat(8000));
    const before = structuredClone(area.items);
    const store = await MetadataStore.open(area);
    const errors: StoreError[] = [];
    store.onError((error) => errors.push(error));
    for (let i = 0; i < 300; i += 1) store.setTags(key(i), [`${'가'.repeat(MAX_TAG_LENGTH - 5)}${String(i).padStart(5, '0')}`]);
    store.saveNow();
    await vi.advanceTimersByTimeAsync(0);
    expect(errors).toEqual([{ type: 'quota', bytes: expect.any(Number) }]);
    expect(area.setCalls).toHaveLength(0);
    expect(area.items).toEqual(before);
    expect(store.isSaved()).toBe(false);
    expect(store.getTags(A)).toEqual(['x']);
  });

  it('a write refused for another reason is tried again by a save', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    const errors: StoreError[] = [];
    store.onError((error) => errors.push(error));
    area.failNextSet = new Error('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded');
    store.setTags(A, ['a']);
    store.saveNow();
    await vi.advanceTimersByTimeAsync(0);
    expect(errors).toEqual([{ type: 'write', message: 'MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded' }]);
    expect(store.isSaved()).toBe(false);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + MIN_SAVE_INTERVAL_MS);
    expect(area.setCalls).toHaveLength(1);
    expect(store.isSaved()).toBe(true);
    expect((await savedTags(area)).get(A)).toEqual(['a']);
  });
});

describe('MetadataStore when storage.sync does not answer (079)', () => {
  /** A store on what `tags` holds, the errors it tells, and the save of an edit of B waiting. */
  async function edited(tags: Record<string, string[]>) {
    const area = areaWith(tags);
    const store = await MetadataStore.open(area);
    const errors: StoreError[] = [];
    store.onError((error) => errors.push(error));
    store.setTags(B, ['b']);
    return { area, store, errors };
  }
  const refused = { type: 'write', message: 'no answer' };
  const saved = async (area: FakeSyncArea) => Object.fromEntries(await savedTags(area));

  it('a save that cannot measure storage is told and made again, and later edits are saved too', async () => {
    const { area, store, errors } = await edited({ [A]: ['x'] });
    vi.spyOn(area, 'getBytesInUse').mockRejectedValueOnce(new Error('no answer'));
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(errors).toEqual([refused]);
    expect(store.isSaved()).toBe(false);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(store.isSaved()).toBe(true);
    expect(await saved(area)).toEqual({ [A]: ['x'], [B]: ['b'] });
    store.setTags(C, ['c']);
    await vi.advanceTimersByTimeAsync(MIN_SAVE_INTERVAL_MS);
    expect(await saved(area)).toEqual({ [A]: ['x'], [B]: ['b'], [C]: ['c'] });
    expect(errors).toEqual([refused]);
  });

  it('flush() and clear() tell who waits for them, and one nobody waits for is no unhandled rejection', async () => {
    const { area, store, errors } = await edited({ [A]: ['x'] });
    const sizes = vi.spyOn(area, 'getBytesInUse');
    // A backup waits for the edits to be saved.
    sizes.mockRejectedValueOnce(new Error('no answer'));
    await expect(store.flush()).rejects.toThrow('no answer');
    // The tab going into the background does not (vitest fails on a rejection left alone).
    sizes.mockRejectedValueOnce(new Error('no answer'));
    void store.flush();
    await vi.advanceTimersByTimeAsync(0);
    // A reset waits.
    sizes.mockRejectedValueOnce(new Error('no answer'));
    await expect(store.clear()).rejects.toThrow('no answer');
    expect(errors).toEqual([refused, refused, refused]);
    expect(await saved(area)).toEqual({ [A]: ['x'] });
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(store.isSaved()).toBe(true);
    expect(await saved(area)).toEqual({});
  });

  it('what another PC saved and could not be read when told is read by the next save, not written over', async () => {
    const { area, store, errors } = await edited({ [A]: ['x'] });
    vi.spyOn(area, 'get').mockRejectedValueOnce(new Error('no answer'));
    area.remoteWrite(toItems(encodeMetadata({ tags: new Map([[A, ['remote']]]) }), 'other'));
    await vi.advanceTimersByTimeAsync(0);
    expect(store.getTags(A)).toEqual(['x']);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(await saved(area)).toEqual({ [A]: ['remote'], [B]: ['b'] });
    expect(store.getTags(A)).toEqual(['remote']);
    expect(errors).toEqual([]);
  });

  it('a save that cannot read what another PC saved while it measured is told, and the next one reads it first', async () => {
    const { area, store, errors } = await edited({ [A]: ['x'] });
    const sizes = area.getBytesInUse.bind(area);
    const measuring = gate();
    vi.spyOn(area, 'getBytesInUse').mockImplementationOnce(async (keys) => {
      await measuring.held;
      return sizes(keys);
    });
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    // Neither the save nor the change told can read it.
    vi.spyOn(area, 'get').mockRejectedValueOnce(new Error('no answer')).mockRejectedValueOnce(new Error('no answer'));
    area.remoteWrite(toItems(encodeMetadata({ tags: new Map([[A, ['remote']]]) }), 'other'));
    await vi.advanceTimersByTimeAsync(0);
    measuring.open();
    await vi.advanceTimersByTimeAsync(0);
    expect(errors).toEqual([refused]);
    expect(store.getTags(A)).toEqual(['x']);
    expect(area.setCalls).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(store.isSaved()).toBe(true);
    expect(await saved(area)).toEqual({ [A]: ['remote'], [B]: ['b'] });
  });
});
