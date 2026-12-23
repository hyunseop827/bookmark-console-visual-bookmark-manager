import { describe, expect, it, vi } from 'vitest';
import { FolderCarrier, type CarryArea } from '../../src/gallery/folder-carry';
import { FolderColorStore, FolderShapeStore } from '../../src/storage/folder-color-store';
import { FolderLookStore } from '../../src/storage/folder-look-store';
import { FakeSyncArea } from './helpers/fake-sync-area';

// Places folders have (folder-colors.ts folderKey), one after another.
const A = 'aaaaaaaa';
const B = 'bbbbbbbb';
const C = 'cccccccc';
const D = 'dddddddd';

/** The three stores carried, each with the start of its items in storage.sync and its record in storage.local. */
const STORES = {
  looks: { synced: 'fl.', kept: 'folderLookIds' },
  colors: { synced: 'fc', kept: 'folderColorIds' },
  shapes: { synced: 'fs', kept: 'folderShapeIds' },
} as const;
type Which = keyof typeof STORES;

/** One set of bookmarks, as every PC had before Chrome 134. */
const oneSet = () => false;
const same = () => false;

/** chrome.storage.local in memory, and the writes to it in order. */
function localArea(items: Record<string, unknown> = {}) {
  const writes: Record<string, unknown>[] = [];
  const area: CarryArea = {
    get: async (item) => (item in items ? { [item]: items[item] } : {}),
    set: async (next) => {
      writes.push(next);
      Object.assign(items, next);
    },
  };
  return { area, items, writes };
}

/** All 음악 has (pc), at `key`; and what this PC keeps of it there, for each store. */
const allAt = (key: string) => ({ looks: { [key]: '노래' }, colors: { [key]: 'pink' }, shapes: { [key]: 'grid' } });
const keptAt = (key: string) => ({ looks: { music: key }, colors: { music: key }, shapes: { music: key } });

/**
 * This PC with the folders 음악 (at A, with the text 노래, the color pink and the shape grid) and 공부 (at
 * C, with nothing of its own), and the gallery open on it, as far as carrying goes.
 */
async function pc() {
  let sync = new FakeSyncArea();
  sync.items.set(`fl.${A}`, { t: '노래' });
  sync.items.set('fc', { [A]: 'pink' });
  sync.items.set('fs', { [A]: 'grid' });
  /** Each folder's place now, by id. */
  const keys = new Map([
    ['music', A],
    ['study', C],
  ]);
  /** The folders in the account's bookmarks, beside this device's (bookmarks.ts topPlace). */
  const account = new Set<string>();
  const inOtherSet = (id: string, other: string) => account.has(id) !== account.has(other);
  const local = localArea();
  let looks: FolderLookStore;
  let carriers: Record<Which, FolderCarrier>;

  /** A load of the bookmarks, which carries: why it failed, by store. */
  const load = async () => {
    const [looks, colors, shapes] = (await Promise.all([carriers.looks.carry(), carriers.colors.carry(), carriers.shapes.carry()])).map(
      (failed) => (failed?.error as Error | undefined)?.message,
    );
    return { looks, colors, shapes };
  };
  /** The gallery opened (again), which loads: the stores and the records are read anew, and writes work. */
  const open = async () => {
    const { items } = sync;
    sync = new FakeSyncArea();
    for (const [item, value] of items) sync.items.set(item, value);
    looks = await FolderLookStore.open(sync);
    const colors = await FolderColorStore.open(sync);
    const shapes = await FolderShapeStore.open(sync);
    const now = {
      looks: await FolderCarrier.open(STORES.looks.kept, looks, keys, inOtherSet, local.area),
      colors: await FolderCarrier.open(STORES.colors.kept, colors, keys, inOtherSet, local.area),
      shapes: await FolderCarrier.open(STORES.shapes.kept, shapes, keys, inOtherSet, local.area),
    };
    looks.onChange(() => now.looks.remember());
    colors.onChange(() => now.colors.remember());
    shapes.onChange(() => now.shapes.remember());
    carriers = now;
    return load();
  };
  /** Text `text` applied to folder `id` in the gallery (its 글자·색); undefined: taken away (자동으로). */
  const apply = async (id: string, text: string | undefined) => {
    await looks.set(keys.get(id)!, text === undefined ? undefined : { text });
    carriers.looks.settle(id);
  };
  /** What is synced, by place; and this PC's records of it. */
  const synced = () => ({
    looks: Object.fromEntries([...sync.items].filter(([item]) => item.startsWith('fl.')).map(([item, value]) => [item.slice(3), (value as { t: string }).t])),
    colors: sync.items.get('fc'),
    shapes: sync.items.get('fs'),
  });
  const kept = () => ({ looks: local.items.folderLookIds, colors: local.items.folderColorIds, shapes: local.items.folderShapeIds });

  /** Writes of `which` to storage.sync go by `write` from now on, until the gallery opens again (or `writesWork`). */
  const writesOf = (which: Which, write: (set: () => Promise<void>) => Promise<void>) => {
    const set = FakeSyncArea.prototype.set.bind(sync);
    sync.set = (items) => (Object.keys(items).some((item) => item.startsWith(STORES[which].synced)) ? write(() => set(items)) : set(items));
  };
  const failWrites = (which: Which) => writesOf(which, () => Promise.reject(new Error('막힘')));
  const writesWork = () => writesOf('looks', (set) => set());
  /** Writes of looks wait from now on; calling what it gives lets the one waiting go: written (`works`), or failing. */
  const holdLooks = () => {
    const waiting: ((works: boolean) => void)[] = [];
    writesOf('looks', (set) => new Promise((resolve, reject) => waiting.push((works) => (works ? resolve(set()) : reject(new Error('막힘'))))));
    return async (works: boolean) => {
      await vi.waitFor(() => expect(waiting).toHaveLength(1));
      waiting.shift()!(works);
    };
  };
  /** Another PC changes storage.sync. */
  const remote = async (items: Record<string, unknown>, removed: string[] = []) => {
    sync.remoteWrite(items, removed);
    await Promise.resolve();
  };

  /** The places whose values wait to be carried, by store. */
  const waiting = () => ({ looks: carriers.looks.waiting(), colors: carriers.colors.waiting(), shapes: carriers.shapes.waiting() });

  await open();
  return { keys, account, local, open, load, apply, synced, kept, waiting, failWrites, writesWork, holdLooks, remote };
}

describe('FolderCarrier (057, 064, 067)', () => {
  it('remembers which folders have something under which key, and keeps the record only when it changes', async () => {
    const { keys, local, load, apply, synced, kept } = await pc();
    expect(kept()).toEqual(keptAt(A));
    expect(local.writes).toHaveLength(3);
    await load();
    expect(local.writes).toHaveLength(3);
    await apply('study', '책');
    expect(kept()).toEqual({ ...keptAt(A), looks: { music: A, study: C } });
    // A folder no longer here is forgotten; what it had stays where it was.
    keys.delete('music');
    await load();
    expect(kept()).toEqual({ looks: { study: C }, colors: {}, shapes: {} });
    expect(synced()).toEqual({ ...allAt(A), looks: { [A]: '노래', [C]: '책' } });
  });

  it('carries all a folder renamed or moved had to its new key, also when that happened while the gallery was closed', async () => {
    const { keys, open, load, synced, kept } = await pc();
    keys.set('music', B);
    expect(await load()).toEqual({});
    expect(synced()).toEqual(allAt(B));
    expect(kept()).toEqual(keptAt(B));
    keys.set('music', D);
    expect(await open()).toEqual({});
    expect(synced()).toEqual(allAt(D));
    expect(kept()).toEqual(keptAt(D));
  });

  it.each([
    { which: 'looks', foreign: { 'fl.00000000': { t: '남' } }, left: { [A]: '노래', '00000000': '남' }, then: { [B]: '노래', '00000000': '남' } },
    { which: 'colors', foreign: { fc: { [A]: 'pink', '00000000': 'red' } }, left: { [A]: 'pink', '00000000': 'red' }, then: { [B]: 'pink', '00000000': 'red' } },
    { which: 'shapes', foreign: { fs: { [A]: 'grid', '00000000': 'stack' } }, left: { [A]: 'grid', '00000000': 'stack' }, then: { [B]: 'grid', '00000000': 'stack' } },
  ] as const)('tries a carrying of $which that failed again at the next load, though the others moved and changes came meanwhile', async ({ which, foreign, left, then }) => {
    const { keys, load, synced, kept, failWrites, writesWork, remote } = await pc();
    failWrites(which);
    keys.set('music', B);
    expect(await load()).toEqual({ [which]: '막힘' });
    expect(synced()).toEqual({ ...allAt(B), [which]: allAt(A)[which] });
    // Another PC's value for a folder not here: the record of the store that failed stays.
    await remote(foreign);
    expect(synced()[which]).toEqual(left);
    expect(kept()).toEqual({ ...keptAt(B), [which]: { music: A } });
    writesWork();
    expect(await load()).toEqual({});
    // The others, carried already, are not carried again.
    expect(synced()).toEqual({ ...allAt(B), [which]: then });
    expect(kept()).toEqual(keptAt(B));
  });

  it('lets a look applied here stand: what was left under the folder’s old key is not carried over it', async () => {
    const { keys, open, load, apply, synced, kept, failWrites, writesWork } = await pc();
    failWrites('looks');
    keys.set('music', B);
    await load();
    writesWork();
    await apply('music', '가');
    expect(kept().looks).toEqual({ music: B });
    await open();
    // 노래 stays there, as a deleted folder's.
    expect(synced()).toEqual({ ...allAt(B), looks: { [A]: '노래', [B]: '가' } });
  });

  it('keeps a look applied to another folder meanwhile as any other: both are carried', async () => {
    const { keys, open, load, apply, synced, failWrites, writesWork } = await pc();
    failWrites('looks');
    keys.set('music', B);
    await load();
    writesWork();
    await apply('study', '책');
    keys.set('study', D);
    await open();
    expect(synced()).toEqual({ ...allAt(B), looks: { [B]: '노래', [D]: '책' } });
  });

  it('gives folders whose names were swapped their own, after a failure too; a look applied where the other’s was left stands', async () => {
    const { keys, open, load, apply, synced, kept, failWrites, writesWork } = await pc();
    await apply('study', '책');
    const swap = () => {
      const [music, study] = [keys.get('music')!, keys.get('study')!];
      keys.set('music', study).set('study', music);
    };
    failWrites('looks');
    swap();
    expect(await load()).toEqual({ looks: '막힘' });
    expect(synced()).toEqual({ ...allAt(C), looks: { [A]: '노래', [C]: '책' } });
    await open();
    // The color and the shape, swapped the first time, are not swapped back.
    expect(synced()).toEqual({ ...allAt(C), looks: { [C]: '노래', [A]: '책' } });

    // Swapped back while looks cannot be written, then a look applied to 음악, where 공부's was left.
    failWrites('looks');
    swap();
    await load();
    writesWork();
    await apply('music', '다');
    expect(kept().looks).toEqual({ music: A, study: C });
    await open();
    expect(synced()).toEqual({ ...allAt(A), looks: { [A]: '다', [C]: '노래' } });
  });

  it('carries on to the last name of a folder renamed again while its look is being written', async () => {
    const { keys, local, load, synced, kept, holdLooks } = await pc();
    const next = holdLooks();
    keys.set('music', B);
    const first = load();
    await vi.waitFor(() => expect(kept().colors).toEqual({ music: B }));
    // Renamed again: the next load's carrying waits for the first (gallery.ts), which ends under the key it went to.
    keys.set('music', D);
    await next(true);
    expect(await first).toEqual({});
    expect(kept().looks).toEqual({ music: B });
    const second = load();
    await next(true);
    expect(await second).toEqual({});
    expect(synced()).toEqual(allAt(D));
    // Each record kept on the way has the folder: closed at any moment, its look would still be carried.
    expect(local.writes.flatMap(({ folderLookIds }) => folderLookIds ?? [])).toEqual([{ music: A }, { music: B }, { music: D }]);
  });

  it('carries it once the gallery opens again when both of those writes failed', async () => {
    const { keys, open, load, synced, kept, holdLooks } = await pc();
    const next = holdLooks();
    keys.set('music', B);
    const first = load();
    await vi.waitFor(() => expect(kept().colors).toEqual({ music: B }));
    keys.set('music', D);
    await next(false);
    expect(await first).toEqual({ looks: '막힘' });
    const second = load();
    await next(false);
    expect(await second).toEqual({ looks: '막힘' });
    expect(kept()).toEqual({ ...keptAt(D), looks: { music: A } });
    expect(await open()).toEqual({});
    expect(synced()).toEqual(allAt(D));
  });

  it('carries each its own when a folder took the name another’s look was left under', async () => {
    const { keys, open, load, apply, synced, failWrites } = await pc();
    await apply('study', '책');
    failWrites('looks');
    keys.set('study', D);
    await load();
    keys.set('music', C);
    expect(await load()).toEqual({ looks: '막힘' });
    expect(synced().looks).toEqual({ [A]: '노래', [C]: '책' });
    await open();
    expect(synced()).toEqual({ ...allAt(C), looks: { [C]: '노래', [D]: '책' } });
  });

  it('holds a folder back while another has its name in the same place: carried once it has a place of its own', async () => {
    const { keys, load, apply, synced, kept } = await pc();
    await apply('study', '책');
    // Both named the same: the first one's goes there, the other's stays where it was.
    keys.set('music', B).set('study', B);
    await load();
    expect(synced().looks).toEqual({ [B]: '노래', [C]: '책' });
    expect(kept().looks).toEqual({ music: B, study: C });
    keys.set('study', D);
    await load();
    expect(synced().looks).toEqual({ [B]: '노래', [D]: '책' });
  });

  it('leaves what two folders of one name in one place have to both when one is renamed (080), and takes nothing as one of them comes or goes', async () => {
    const { keys, open, load, synced, kept } = await pc();
    keys.set('its music', A);
    expect(await open()).toEqual({});
    expect(synced()).toEqual(allAt(A));
    keys.set('music', B);
    expect(await load()).toEqual({});
    expect(synced()).toEqual({
      looks: { [A]: '노래', [B]: '노래' },
      colors: { [A]: 'pink', [B]: 'pink' },
      shapes: { [A]: 'grid', [B]: 'grid' },
    });
    expect(kept().looks).toEqual({ 'its music': A, music: B });
    keys.delete('its music');
    keys.set('music', D);
    expect(await open()).toEqual({});
    expect(synced().looks).toEqual({ [A]: '노래', [D]: '노래' });
  });

  it('leaves them with the account’s folder too when it came, and this device’s was renamed, while the gallery was closed (080); one of the same set of that name takes nothing', async () => {
    const { keys, account, open, synced, kept } = await pc();
    account.add('its music');
    keys.set('its music', A);
    keys.set('music', B);
    expect(await open()).toEqual({});
    const both = {
      looks: { [A]: '노래', [B]: '노래' },
      colors: { [A]: 'pink', [B]: 'pink' },
      shapes: { [A]: 'grid', [B]: 'grid' },
    };
    expect(synced()).toEqual(both);
    expect(kept().looks).toEqual({ 'its music': A, music: B });
    // This device's 음악 renamed again, and its 공부 given the name it had.
    keys.set('music', D).set('study', B);
    expect(await open()).toEqual({});
    expect(synced()).toEqual({ looks: { [A]: '노래', [D]: '노래' }, colors: { [A]: 'pink', [D]: 'pink' }, shapes: { [A]: 'grid', [D]: 'grid' } });
  });

  it('leaves nothing behind that could come back when folders of one name in one place are one again (080)', async () => {
    const { keys, account, load, synced, kept, waiting, remote } = await pc();
    account.add('its music');
    keys.set('its music', A);
    await load();
    const here = (key: string) => ({ looks: { music: key, 'its music': key }, colors: { music: key, 'its music': key }, shapes: { music: key, 'its music': key } });
    // This device's renamed, and back.
    keys.set('music', B);
    await load();
    keys.set('music', A);
    expect(await load()).toEqual({});
    expect(synced()).toEqual(allAt(A));
    expect(kept()).toEqual(here(A));
    // Both renamed, one after the other.
    keys.set('its music', D);
    await load();
    keys.set('music', D);
    expect(await load()).toEqual({});
    expect(synced()).toEqual(allAt(D));
    expect(kept()).toEqual(here(D));
    expect(waiting()).toEqual({ looks: [], colors: [], shapes: [] });
    // Taken away on another PC, it stays so.
    await remote({ fc: {}, fs: {} }, [`fl.${D}`]);
    expect(await load()).toEqual({});
    expect(synced()).toEqual({ looks: {}, colors: {}, shapes: {} });
  });

  it('takes what is applied to one of the folders that share a place as given to all of them (080)', async () => {
    const { keys, open, load, apply, synced, kept, waiting } = await pc();
    keys.set('its music', A);
    await load();
    keys.set('music', B);
    await load();
    // Another text for the one that stayed: 음악, back there, has its own still to come, as any other folder has.
    await apply('its music', '가');
    keys.set('music', A);
    await load();
    expect(synced().looks).toEqual({ [A]: '가', [B]: '노래' });
    expect(waiting().looks).toEqual([B]);
    // Its text taken away, there: 음악's does not come up in its place.
    await apply('its music', undefined);
    await load();
    await open();
    expect(synced().looks).toEqual({ [B]: '노래' });
    expect(kept().looks).toEqual({});
    expect(waiting().looks).toEqual([]);
  });

  it('says which old places still hold what is a folder’s here (080: not left over): failed or held back, not once it has another or is gone', async () => {
    const { keys, open, load, apply, waiting, failWrites, writesWork } = await pc();
    const none = { looks: [], colors: [], shapes: [] };
    expect(waiting()).toEqual(none);
    failWrites('looks');
    keys.set('music', B);
    await load();
    expect(waiting()).toEqual({ ...none, looks: [A] });
    // Carried at the next load.
    await open();
    expect(waiting()).toEqual(none);
    // Held back by a folder of the same name in the same place.
    await apply('study', '책');
    keys.set('study', B);
    await load();
    expect(waiting()).toEqual({ ...none, looks: [C] });
    // One applied since stands: the old one is nobody's.
    await apply('study', '글');
    expect(waiting()).toEqual(none);
    failWrites('looks');
    keys.set('music', D);
    await load();
    expect(waiting()).toEqual({ ...none, looks: [B] });
    writesWork();
    keys.delete('music');
    await load();
    expect(waiting()).toEqual(none);
  });

  it('does not carry on what another folder was given at the old place meanwhile', async () => {
    let fail!: (error: Error) => void;
    const store = { same, has: (key: string) => key === A, move: () => new Promise<void>((_, reject) => (fail = reject)) };
    const keys = new Map([
      ['study', D],
      ['music', A],
    ]);
    const { area, items } = localArea({ record: { study: A } });
    const carrier = await FolderCarrier.open('record', store, keys, oneSet, area);
    const carried = carrier.carry();
    carrier.settle('music');
    fail(new Error('막힘'));
    expect(await carried).toMatchObject({ error: { message: '막힘' } });
    expect(items.record).toEqual({ music: A });
  });

  it('leaves a look applied while the folder’s old one is being carried, whether the carrying works or not', async () => {
    for (const works of [true, false]) {
      const has = new Set([A]);
      let end!: () => void;
      const store = {
        same,
        has: (key: string) => has.has(key),
        move: () =>
          new Promise<void>((resolve, reject) => {
            end = () => {
              if (!works) return reject(new Error('막힘'));
              has.delete(A);
              has.add(B);
              return resolve();
            };
          }),
      };
      const keys = new Map([['music', B]]);
      const { area, items } = localArea({ record: { music: A } });
      const carrier = await FolderCarrier.open('record', store, keys, oneSet, area);
      const carried = carrier.carry();
      // Renamed once more meanwhile, and given a look there.
      keys.set('music', D);
      has.add(D);
      carrier.settle('music');
      expect(items.record).toEqual({ music: D });
      end();
      expect((await carried) === undefined).toBe(works);
      // The old look, at B or still at A, is not carried over it at the next load.
      expect(items.record).toEqual({ music: D });
    }
  });

  it('goes on from what can be read of the record, and carries though it can be neither read nor kept', async () => {
    const keys = new Map([
      ['music', B],
      ['study', C],
    ]);
    const store = { same, has: (key: string) => key === A, move: vi.fn(async () => {}) };
    for (const [record, moves] of [
      [{ music: A, study: 3 }, [{ from: A, to: B }]],
      [[A], []],
      ['text', []],
      [undefined, []],
    ] as const) {
      store.move.mockClear();
      const carrier = await FolderCarrier.open('record', store, keys, oneSet, localArea({ record }).area);
      expect(await carrier.carry()).toBeUndefined();
      expect(store.move.mock.calls).toEqual(moves.length > 0 ? [[moves]] : []);
    }
    const closed = async () => Promise.reject(new Error('closed'));
    const unread = await FolderCarrier.open('record', store, keys, oneSet, { get: closed, set: closed });
    expect(await unread.carry()).toBeUndefined();
    const { area } = localArea({ record: { music: A } });
    store.move.mockClear();
    const unkept = await FolderCarrier.open('record', store, keys, oneSet, { get: area.get, set: closed });
    expect(await unkept.carry()).toBeUndefined();
    expect(store.move).toHaveBeenCalledWith([{ from: A, to: B }]);
  });
});
