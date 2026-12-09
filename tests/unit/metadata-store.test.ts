import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QUOTA_BYTES, toItems } from '../../src/storage/codec';
import {
  MAX_TAG_LENGTH,
  MAX_TAGS,
  MIN_SAVE_INTERVAL_MS,
  MetadataStore,
  SAVE_DELAY_MS,
  normalizeTags,
  type StoreError,
} from '../../src/storage/metadata-store';
import { FakeSyncArea } from './helpers/fake-sync-area';

const A = 'AAAAAAAA';
const B = 'BBBBBBBB';

/** A key for item `i`: 8 base64url characters. */
function key(i: number): string {
  return i.toString(36).padStart(8, '0');
}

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
    expect(store.allTags()).toEqual([]);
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
    expect(store.allTags()).toEqual([]);
  });

  it('lists every tag with its count', async () => {
    const store = await MetadataStore.open(new FakeSyncArea());
    store.setTags(A, ['힙합', 'lofi']);
    store.setTags(B, ['lofi']);
    expect(store.allTags()).toEqual([
      { tag: 'lofi', count: 2 },
      { tag: '힙합', count: 1 },
    ]);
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
});
