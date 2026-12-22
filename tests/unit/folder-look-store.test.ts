import { describe, expect, it } from 'vitest';
import { MAX_ITEMS, QUOTA_BYTES } from '../../src/storage/codec';
import { FolderLookStore, storedFolderLook, type FolderLookArea } from '../../src/storage/folder-look-store';
import { TAG_ITEMS_RESERVED } from '../../src/storage/quota';
import { ThumbnailQuotaError } from '../../src/storage/thumbnail-store';

/** chrome.storage.sync in memory, recording each write ("-" for a removal). */
function fakeArea(initial: Record<string, unknown> = {}, used = 0) {
  const data: Record<string, unknown> = { ...initial };
  let listener: ((changes: Record<string, chrome.storage.StorageChange>) => void) | undefined;
  const writes: string[][] = [];
  const bytes = (keys?: string | string[] | null) =>
    (keys == null ? Object.keys(data) : [keys].flat())
      .filter((key) => key in data)
      .reduce((sum, key) => sum + key.length + JSON.stringify(data[key]).length, keys == null ? used : 0);
  const area: FolderLookArea = {
    get: async () => ({ ...data }),
    set: async (items) => {
      writes.push(Object.keys(items));
      const changes = Object.fromEntries(Object.entries(items).map(([key, value]) => [key, { oldValue: data[key], newValue: value }]));
      Object.assign(data, items);
      listener?.(changes);
    },
    remove: async (keys) => {
      const names = [keys].flat();
      writes.push(names.map((key) => `-${key}`));
      const changes = Object.fromEntries(names.map((key) => [key, { oldValue: data[key] }]));
      for (const key of names) delete data[key];
      listener?.(changes);
    },
    getBytesInUse: async (keys) => bytes(keys),
    onChanged: { addListener: (callback) => void (listener = callback) },
  };
  return { area, data, writes, change: (changes: Record<string, chrome.storage.StorageChange>) => listener?.(changes) };
}

const A = 'aaaaaaaa';
const B = 'bbbbbbbb';
const C = 'cccccccc';

describe('storedFolderLook (064)', () => {
  it('reads text, normalized as thumbnails’ text, or an image address that passes its check', () => {
    expect(storedFolderLook({ t: '  공부\n노트 ' })).toEqual({ text: '공부 노트' });
    expect(storedFolderLook({ t: '가나다라마바사아자차카타파하' })).toEqual({ text: '가나다라마바사아자차카타' });
    expect(storedFolderLook({ u: 'https://img.example/a.png' })).toEqual({ url: 'https://img.example/a.png' });
    // Both (by hand, or a later version): its image, as the editor shows it first.
    expect(storedFolderLook({ t: '공부', u: 'https://img.example/a.png' })).toEqual({ url: 'https://img.example/a.png' });
    // A damaged address with text: the text.
    expect(storedFolderLook({ t: '공부', u: 'javascript:alert(1)' })).toEqual({ text: '공부' });
  });

  it('takes other values as no look', () => {
    for (const value of [null, 'https://img.example/a.png', ['공부'], 3, {}, { t: '   ' }, { t: 3 }, { u: 'ftp://img.example/a.png' }, { c: 'red' }]) {
      expect(storedFolderLook(value)).toBeUndefined();
    }
  });
});

describe('FolderLookStore (064)', () => {
  it('clears every folder\'s look in one write, values it cannot read too, said once (066)', async () => {
    const { area, data, writes } = fakeArea({ [`fl.${A}`]: { t: '노래' }, [`fl.${B}`]: { x: 1 }, fc: { [A]: 'red' } });
    const store = await FolderLookStore.open(area);
    const seen: string[][] = [];
    store.onChange((keys) => seen.push([...keys].sort()));
    await store.clear();
    expect(Object.keys(data)).toEqual(['fc']);
    expect(writes).toEqual([[`-fl.${A}`, `-fl.${B}`]]);
    expect(store.get(A)).toBeUndefined();
    expect(store.has(B)).toBe(false);
    expect(seen).toEqual([[A, B]]);
  });

  it('forgets the folders named, in one write, and leaves the others (080)', async () => {
    const { area, data, writes } = fakeArea({ [`fl.${A}`]: { t: '노래' }, [`fl.${B}`]: { x: 1 }, [`fl.${C}`]: { t: '책' } });
    const store = await FolderLookStore.open(area);
    expect(store.keys()).toEqual([A, B, C]);
    const seen: string[][] = [];
    store.onChange((keys) => seen.push([...keys].sort()));
    await store.forget([A, B, 'dddddddd']);
    expect(writes).toEqual([[`-fl.${A}`, `-fl.${B}`]]);
    expect(Object.keys(data)).toEqual([`fl.${C}`]);
    expect(store.keys()).toEqual([C]);
    expect(seen).toEqual([[A, B]]);
    await store.forget(['dddddddd']);
    expect(writes).toHaveLength(1);
  });

  it('keeps one item "fl.<folder key>" per folder: text or an image address, each in place of the other', async () => {
    const { area, data, writes } = fakeArea({ m: 'tags', fc: { [A]: 'red' } });
    const store = await FolderLookStore.open(area);
    const changed: string[][] = [];
    store.onChange((keys) => changed.push(keys));
    await store.set(A, { text: '  공부 ' });
    expect(data[`fl.${A}`]).toEqual({ t: '공부' });
    expect(store.get(A)).toEqual({ text: '공부' });
    await store.set(A, { url: 'HTTPS://IMG.example/a.png' });
    expect(data[`fl.${A}`]).toEqual({ u: 'https://img.example/a.png' });
    await store.set(A, undefined);
    expect(`fl.${A}` in data).toBe(false);
    expect(store.get(A)).toBeUndefined();
    // The tags and the colors are left as they are.
    expect(data.m).toBe('tags');
    expect(data.fc).toEqual({ [A]: 'red' });
    expect(writes).toEqual([[`fl.${A}`], [`fl.${A}`], [`-fl.${A}`]]);
    expect(changed).toEqual([[A], [A], [A]]);
  });

  it('writes only on a change: the same look again, or nothing to remove, is no write', async () => {
    const { area, writes } = fakeArea({ [`fl.${A}`]: { t: '공부' } });
    const store = await FolderLookStore.open(area);
    await store.set(A, { text: ' 공부' });
    await store.set(B, undefined);
    // Text of blanks only is no look: as undefined.
    await store.set(B, { text: '   ' });
    expect(writes).toEqual([]);
    await store.set(A, { text: '   ' });
    expect(writes).toEqual([[`-fl.${A}`]]);
  });

  it('refuses an address that does not pass its check', async () => {
    const { area, writes } = fakeArea();
    const store = await FolderLookStore.open(area);
    await expect(store.set(A, { url: 'javascript:alert(1)' })).rejects.toThrow();
    expect(writes).toEqual([]);
  });

  it('ignores values it cannot read and other items: never removed or rewritten, unless a look is set in their place', async () => {
    const odd = { x: 1, t: 5 };
    const { area, data, writes } = fakeArea({ [`fl.${A}`]: odd, 'fl.NOTAKEY': { t: 'x' }, [`th.${A}`]: 'https://img.example/b.png' });
    const store = await FolderLookStore.open(area);
    expect(store.get(A)).toBeUndefined();
    expect(store.get('NOTAKEY')).toBeUndefined();
    // Kept all the same, so its folder carries it when renamed or moved (gallery.ts hasFolderLook).
    expect(store.has(A)).toBe(true);
    expect(store.has('NOTAKEY')).toBe(false);
    await store.set(A, undefined);
    expect(data[`fl.${A}`]).toEqual(odd);
    expect(writes).toEqual([]);
    await store.set(A, { text: '새' });
    expect(data[`fl.${A}`]).toEqual({ t: '새' });
    expect(data['fl.NOTAKEY']).toEqual({ t: 'x' });
    expect(data[`th.${A}`]).toBe('https://img.example/b.png');
  });

  it('refuses a look that does not fit, keeping what it had', async () => {
    // The whole quota.
    const full = fakeArea({}, QUOTA_BYTES - 10);
    const store = await FolderLookStore.open(full.area);
    await expect(store.set(A, { text: '공부' })).rejects.toBeInstanceOf(ThumbnailQuotaError);
    expect(store.get(A)).toBeUndefined();
    expect(full.writes).toEqual([]);
    // One item's 8 KB: an address of 1,000 characters fits; the items left for tags are not taken.
    const items = Object.fromEntries(Array.from({ length: MAX_ITEMS - TAG_ITEMS_RESERVED }, (_, index) => [`x${index}`, 1]));
    const crowded = fakeArea(items);
    const many = await FolderLookStore.open(crowded.area);
    await expect(many.set(A, { text: '공부' })).rejects.toBeInstanceOf(ThumbnailQuotaError);
    // In place of its own item, it fits.
    const own = fakeArea({ ...items, [`fl.${A}`]: { t: '공부' } });
    delete (own.data as Record<string, unknown>).x0;
    const replaced = await FolderLookStore.open(own.area);
    await replaced.set(A, { url: `https://img.example/${'a'.repeat(900)}` });
    expect(own.data[`fl.${A}`]).toEqual({ u: `https://img.example/${'a'.repeat(900)}` });
  });

  it('follows another PC, ignoring the echo of its own writes and changes it cannot show', async () => {
    const { area, change } = fakeArea();
    const store = await FolderLookStore.open(area);
    const changed: string[][] = [];
    store.onChange((keys) => changed.push(keys));
    await store.set(A, { text: '공부' });
    expect(changed).toEqual([[A]]);
    change({ [`fl.${A}`]: { newValue: { t: '공부' } } });
    expect(changed).toEqual([[A]]);
    change({ [`fl.${B}`]: { newValue: { u: 'https://img.example/b.png' } }, other: { newValue: 1 }, [`fl.${C}`]: { newValue: { z: 1 } } });
    expect(store.get(B)).toEqual({ url: 'https://img.example/b.png' });
    expect(changed).toEqual([[A], [B]]);
    change({ [`fl.${A}`]: { oldValue: { t: '공부' } } });
    expect(store.get(A)).toBeUndefined();
    expect(changed).toEqual([[A], [B], [A]]);
  });

  it('moves all at once, as stored: swapped names and chains keep their own, a key with nothing moves nothing', async () => {
    const odd = { t: '공부', future: true };
    const { area, data, writes } = fakeArea({ [`fl.${A}`]: odd, [`fl.${B}`]: { u: 'https://img.example/b.png' } });
    const store = await FolderLookStore.open(area);
    await store.move([
      { from: A, to: B },
      { from: B, to: A },
    ]);
    expect(data[`fl.${B}`]).toEqual(odd);
    expect(data[`fl.${A}`]).toEqual({ u: 'https://img.example/b.png' });
    expect(store.get(A)).toEqual({ url: 'https://img.example/b.png' });
    // One write for those carried; nothing to remove (each old key took another's).
    expect(writes).toEqual([[`fl.${B}`, `fl.${A}`]]);
    // A chain: b → c, then a → b.
    await store.move([
      { from: A, to: B },
      { from: B, to: C },
    ]);
    expect(data[`fl.${C}`]).toEqual(odd);
    expect(data[`fl.${B}`]).toEqual({ u: 'https://img.example/b.png' });
    expect(`fl.${A}` in data).toBe(false);
    expect(writes.at(-1)).toEqual([`-fl.${A}`]);
    // From a key with nothing (a folder with a color only): what is under the new key stays.
    const before = writes.length;
    await store.move([{ from: 'dddddddd', to: C }]);
    expect(data[`fl.${C}`]).toEqual(odd);
    expect(writes.length).toBe(before);
  });

  it('writes a look set while a move is being written after it: the old key it was set under keeps it', async () => {
    const { area, data } = fakeArea({ [`fl.${A}`]: { t: '노래' } });
    const store = await FolderLookStore.open(area);
    // The move's write waits until the look is set (another folder renamed to A and given text).
    const set = area.set;
    let release: () => void = () => undefined;
    const held = new Promise<void>((done) => (release = done));
    let first = true;
    area.set = async (items) => {
      if (first) {
        first = false;
        await held;
      }
      return set(items);
    };
    const moving = store.move([{ from: A, to: B }]);
    await Promise.resolve();
    expect(store.get(A)).toBeUndefined();
    const setting = store.set(A, { text: '다' });
    release();
    await moving;
    await setting;
    expect(data[`fl.${B}`]).toEqual({ t: '노래' });
    expect(data[`fl.${A}`]).toEqual({ t: '다' });
    expect(store.get(A)).toEqual({ text: '다' });
  });

  it('writes a look set while a move is being written after it, when the move fails: as stored, then the look', async () => {
    const { area, data } = fakeArea({ [`fl.${A}`]: { t: '노래' } });
    const store = await FolderLookStore.open(area);
    const set = area.set;
    let release: () => void = () => undefined;
    const held = new Promise<void>((done) => (release = done));
    let first = true;
    area.set = async (items) => {
      if (first) {
        first = false;
        await held;
        throw new Error('막힘');
      }
      return set(items);
    };
    const moving = store.move([{ from: A, to: B }]);
    await Promise.resolve();
    const setting = store.set(B, { text: '다' });
    release();
    await expect(moving).rejects.toThrow('막힘');
    await setting;
    // B was set meanwhile: it is written after the move; A goes back to what it had.
    expect(store.get(B)).toEqual({ text: '다' });
    expect(store.get(A)).toEqual({ text: '노래' });
    expect(data[`fl.${B}`]).toEqual({ t: '다' });
    expect(data[`fl.${A}`]).toEqual({ t: '노래' });
  });

  it('takes a look away after a move being written, whether the move fails or not, and says when it fails', async () => {
    for (const fails of [true, false]) {
      const { area, data } = fakeArea({ [`fl.${A}`]: { t: '노래' } });
      const store = await FolderLookStore.open(area);
      const changed: string[][] = [];
      store.onChange((keys) => changed.push(keys));
      const set = area.set;
      let release: () => void = () => undefined;
      const held = new Promise<void>((done) => (release = done));
      let first = true;
      area.set = async (items) => {
        if (first) {
          first = false;
          await held;
          if (fails) throw new Error('막힘');
        }
        return set(items);
      };
      const moving = store.move([{ from: A, to: B }]);
      await Promise.resolve();
      // A (where another folder is now) taken away (자동으로) while A shows nothing here: after the move.
      const clearing = store.set(A, undefined);
      release();
      if (fails) await expect(moving).rejects.toThrow('막힘');
      else await moving;
      await clearing;
      // Failed: A and B read as stored (노래 back at A) and said, before A was taken away.
      if (fails) expect(changed).toContainEqual([A, B]);
      expect(store.get(A)).toBeUndefined();
      expect(`fl.${A}` in data).toBe(false);
      // Failed: B as stored (nothing); carried: B has it.
      expect(store.get(B)).toEqual(fails ? undefined : { text: '노래' });
    }
  });

  it('leaves what the move left when a look set after it fails', async () => {
    for (const fails of [true, false]) {
      const { area, data } = fakeArea({ [`fl.${A}`]: { t: '노래' } });
      const store = await FolderLookStore.open(area);
      const set = area.set;
      const remove = area.remove;
      let release: () => void = () => undefined;
      const held = new Promise<void>((done) => (release = done));
      let first = true;
      area.set = async (items) => {
        if (first) {
          first = false;
          await held;
          if (fails) throw new Error('막힘');
        }
        return set(items);
      };
      const moving = store.move([{ from: A, to: B }]);
      await Promise.resolve();
      // A taken away (자동으로) meanwhile, and that write fails too.
      area.remove = async (keys) => {
        if ([keys].flat().includes(`fl.${A}`) && !first && !fails) return remove(keys);
        throw new Error('막힘');
      };
      const clearing = store.set(A, undefined);
      release();
      await moving.catch(() => undefined);
      await clearing.catch(() => undefined);
      if (fails) {
        // Nothing moved, nothing taken away: A as stored, for the next load to carry again.
        expect(store.get(A)).toEqual({ text: '노래' });
        expect(data[`fl.${A}`]).toEqual({ t: '노래' });
        expect(`fl.${B}` in data).toBe(false);
      } else {
        // Carried; A was empty already, so taking it away wrote nothing.
        expect(store.get(A)).toBeUndefined();
        expect(`fl.${A}` in data).toBe(false);
        expect(data[`fl.${B}`]).toEqual({ t: '노래' });
      }
    }
  });

  it('applies 글자·색 in one turn: the text, then the color; when the color fails, puts back what was stored then', async () => {
    const odd = { s: 'later' };
    const { area, data } = fakeArea({ [`fl.${A}`]: { t: '노래' }, [`fl.${C}`]: odd });
    const store = await FolderLookStore.open(area);
    // The color written: the text stays.
    expect(await store.setText(B, ' 가 ', async () => undefined)).toBe(true);
    expect(data[`fl.${B}`]).toEqual({ t: '가' });
    // No text over no text: nothing written, nothing to put back.
    expect(await store.setText(B, undefined, async () => undefined)).toBe(true);
    expect(`fl.${B}` in data).toBe(false);
    expect(await store.setText(B, undefined, async () => undefined)).toBe(false);
    // The color fails: the text goes back, a value this version cannot read too.
    const fail = async () => {
      throw new Error('막힘');
    };
    await expect(store.setText(A, '나', fail)).rejects.toThrow('막힘');
    expect(data[`fl.${A}`]).toEqual({ t: '노래' });
    expect(store.get(A)).toEqual({ text: '노래' });
    await expect(store.setText(C, '다', fail)).rejects.toThrow('막힘');
    expect(data[`fl.${C}`]).toEqual(odd);
    // No text over a value this version cannot read: left as it is.
    expect(await store.setText(C, undefined, async () => undefined)).toBe(false);
    expect(data[`fl.${C}`]).toEqual(odd);
  });

  it('applies 글자·색 after a move being written that fails, and puts back what that left when the color fails', async () => {
    const { area, data } = fakeArea({ [`fl.${A}`]: { t: '노래' } });
    const store = await FolderLookStore.open(area);
    const set = area.set;
    let release: () => void = () => undefined;
    const held = new Promise<void>((done) => (release = done));
    let first = true;
    area.set = async (items) => {
      if (first) {
        first = false;
        await held;
        throw new Error('막힘');
      }
      return set(items);
    };
    const moving = store.move([{ from: A, to: B }]);
    await Promise.resolve();
    // Another folder, now under A (it shows nothing there), given text and a color that cannot be written.
    const applying = store.setText(A, '가', async () => {
      throw new Error('색 막힘');
    });
    release();
    await expect(moving).rejects.toThrow('막힘');
    await expect(applying).rejects.toThrow('색 막힘');
    // A as the failed move left it, for the next load to carry again.
    expect(data[`fl.${A}`]).toEqual({ t: '노래' });
    expect(store.get(A)).toEqual({ text: '노래' });
    expect(`fl.${B}` in data).toBe(false);
  });

  it('says whether a key has an item as before the write being made, so a step put back is never seen', async () => {
    const { area, data, writes } = fakeArea({ [`fl.${A}`]: { t: '노래' } });
    const store = await FolderLookStore.open(area);
    const seen: boolean[] = [];
    store.onChange(() => seen.push(store.has(A)));
    // No text over 노래, and the color fails: taken away, then put back.
    await expect(
      store.setText(A, undefined, async () => {
        seen.push(store.has(A));
        throw new Error('막힘');
      }),
    ).rejects.toThrow('막힘');
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every(Boolean)).toBe(true);
    expect(store.has(A)).toBe(true);
    expect(data[`fl.${A}`]).toEqual({ t: '노래' });
    // The same text and a color that fails: nothing written, nothing put back.
    const before = writes.length;
    await expect(
      store.setText(A, '노래', async () => {
        throw new Error('막힘');
      }),
    ).rejects.toThrow('막힘');
    expect(writes.length).toBe(before);
    // Once a write is made, it is said as it is.
    await store.set(A, undefined);
    expect(store.has(A)).toBe(false);
  });

  it('says another PC\'s look as it is while a write is being made, and puts back none of it', async () => {
    const { area, data, change } = fakeArea({ [`fl.${A}`]: { t: '노래' } });
    const store = await FolderLookStore.open(area);
    /** Another PC writes `value` under `key`. */
    const remote = (key: string, value: unknown) => {
      data[`fl.${key}`] = value;
      change({ [`fl.${key}`]: { newValue: value } });
    };
    const seen: Record<string, boolean>[] = [];
    store.onChange(() => seen.push({ A: store.has(A), C: store.has(C) }));
    // Another key, changed while text is written for A: said and seen at once.
    await store.setText(A, '가', async () => {
      remote(C, { t: '원격' });
      expect(store.has(C)).toBe(true);
    });
    expect(seen[0]).toEqual({ A: true, C: true });
    expect(store.has(C)).toBe(true);
    // A written by another PC while this one's color is written, which fails: nothing of this one's put
    // back over it, whether it wrote text, the same text, or no text.
    const fail = async (key: string, value: unknown) => {
      remote(key, value);
      throw new Error('막힘');
    };
    await expect(store.setText(A, '나', () => fail(A, { t: '원격1' }))).rejects.toThrow('막힘');
    expect(data[`fl.${A}`]).toEqual({ t: '원격1' });
    await expect(store.setText(A, '원격1', () => fail(A, { t: '원격2' }))).rejects.toThrow('막힘');
    expect(data[`fl.${A}`]).toEqual({ t: '원격2' });
    await expect(store.setText(B, undefined, () => fail(B, { t: '원격3' }))).rejects.toThrow('막힘');
    expect(data[`fl.${B}`]).toEqual({ t: '원격3' });
    expect(store.get(B)).toEqual({ text: '원격3' });
  });

  it('takes a failed move back as stored, with what part of it was written', async () => {
    const { area, data } = fakeArea({ [`fl.${A}`]: { t: '노래' } });
    const store = await FolderLookStore.open(area);
    // The write reaches storage; removing the old key fails.
    area.remove = async () => {
      throw new Error('막힘');
    };
    await expect(store.move([{ from: A, to: B }])).rejects.toThrow('막힘');
    expect(data[`fl.${B}`]).toEqual({ t: '노래' });
    expect(store.get(B)).toEqual({ text: '노래' });
    expect(store.get(A)).toEqual({ text: '노래' });
  });
});
