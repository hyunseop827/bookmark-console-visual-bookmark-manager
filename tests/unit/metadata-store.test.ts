import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QUOTA_BYTES, toItems } from '../../src/storage/codec';
import {
  MAX_TAG_LENGTH,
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

  it(`cuts tags to ${MAX_TAG_LENGTH} characters without breaking emoji`, () => {
    expect(normalizeTags(['가'.repeat(80)])).toEqual(['가'.repeat(MAX_TAG_LENGTH)]);
    expect([...normalizeTags(['🎵'.repeat(80)])[0]!]).toHaveLength(MAX_TAG_LENGTH);
  });
});

describe('MetadataStore', () => {
  it('starts empty and ready on empty storage', async () => {
    const store = await MetadataStore.open(new FakeSyncArea());
    expect(store.isReady()).toBe(true);
    expect(store.getTags(A)).toEqual([]);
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

  it('removes chunks that a smaller save no longer uses', async () => {
    const area = new FakeSyncArea();
    const store = await MetadataStore.open(area);
    for (let i = 0; i < 2000; i += 1) store.setTags(key(i), ['a']);
    await store.flush();
    const chunks = [...area.items.keys()].filter((k) => k.startsWith('c')).length;
    expect(chunks).toBeGreaterThan(1);
    for (let i = 0; i < 2000; i += 1) store.setTags(key(i), []);
    await store.flush();
    expect([...area.items.keys()].sort()).toEqual(['c0', 'm']);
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

  it('does not save over data it cannot read, and reports it', async () => {
    const area = new FakeSyncArea();
    area.remoteWrite(toItems('{"v":2,"tags":[],"items":"","future":true}', 'future'));
    const errors: StoreError[] = [];
    const store = await MetadataStore.open(area);
    expect(store.isReady()).toBe(false);
    store.onError((error) => errors.push(error));
    store.setTags(A, ['x']);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS * 5);
    expect(area.setCalls).toHaveLength(0);
    expect(store.getTags(A)).toEqual(['x']);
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
});
