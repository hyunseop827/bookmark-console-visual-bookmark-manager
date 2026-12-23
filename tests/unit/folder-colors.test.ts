import { describe, expect, it } from 'vitest';
import { FOLDER_COLORS, colorMoves, folderKey, folderPlace, hashText, hueOf, isFolderColor } from '../../src/gallery/folder-colors';
import { FOLDER_SHAPES, RETIRED_FOLDER_SHAPES, isFolderShape, isRetiredFolderShape, shapeSlots } from '../../src/gallery/folder-shape';
import { FolderColorQuotaError, FolderColorStore, FolderShapeStore, type FolderColorArea } from '../../src/storage/folder-color-store';

type Node = chrome.bookmarks.BookmarkTreeNode;

function tree(barTitle = '북마크바', musicId = '4'): Map<string, Node> {
  const node = (id: string, title: string, parentId?: string, children?: Node[], url?: string): Node => ({ id, title, parentId, children, url, syncing: false }) as Node;
  const jazz = node('5', '재즈', musicId, []);
  const music = node(musicId, '음악', '1', [jazz]);
  const a = node('7', 'A', '1', undefined, 'https://a.example/');
  const bar = node('1', barTitle, '0', [music, a]);
  const other = node('2', '기타 북마크', '0', [node('8', '음악', '2', [])]);
  const root = node('0', '', undefined, [bar, other]);
  return new Map([root, bar, other, music, jazz, a, other.children![0]!].map((entry) => [entry.id, entry]));
}

describe('folder colors (057)', () => {
  it('knows eight colors, each with its hue', () => {
    expect(FOLDER_COLORS.map((color) => color.value)).toEqual(['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink']);
    expect(hueOf('teal')).toBe(180);
    for (const value of ['', 'Red', 'black', null, 1]) expect(isFolderColor(value)).toBe(false);
  });

  it('hashes to 8 hex digits, the same for the same text', () => {
    expect(hashText('abc')).toMatch(/^[0-9a-f]{8}$/);
    expect(hashText('abc')).toBe(hashText('abc'));
    expect(hashText('abc')).not.toBe(hashText('abd'));
    expect(hashText('')).toBe('811c9dc5');
  });

  it('places a folder by its top-level folder (by position, not name) and the names below it', () => {
    expect(folderPlace(tree(), '5')).toEqual(['0', '음악', '재즈']);
    expect(folderPlace(tree(), '1')).toEqual(['0']);
    expect(folderPlace(tree(), '8')).toEqual(['1', '음악']);
    for (const id of ['0', '7', 'nope']) expect(folderPlace(tree(), id)).toBeUndefined();
    // Another PC: other ids, the bookmark bar named in another language — the same key.
    expect(folderKey(tree('Bookmarks bar', '40'), '40')).toBe(folderKey(tree(), '4'));
    // Folders of the same name elsewhere have keys of their own.
    expect(folderKey(tree(), '8')).not.toBe(folderKey(tree(), '4'));
  });

  it('carries colors over to the keys the same folders have now', () => {
    const now = new Map([
      ['4', 'k4new'],
      ['5', 'k5'],
      ['9', 'k9'],
    ]);
    const has = (key: string) => ['k4old', 'k5', 'k9old', 'k9'].includes(key);
    // k9 keeps a color left by a folder deleted since (no other folder here has k9): it gives way.
    expect(colorMoves({ 4: 'k4old', 5: 'k5', 6: 'gone', 9: 'k9old' }, now, has)).toEqual([
      { from: 'k4old', to: 'k4new' },
      { from: 'k9old', to: 'k9' },
    ]);
    expect(colorMoves({}, now, has)).toEqual([]);
    // Another folder here has k9 too (the same name in the same place): its color stays.
    const twins = new Map([...now, ['10', 'k9']]);
    expect(colorMoves({ 9: 'k9old' }, twins, has)).toEqual([]);
  });

  it('leaves the color with a folder of the same name in the same place that stays there (080), as the account’s bookmarks and this device’s may have', () => {
    const now = new Map([
      ['4', 'k4new'],
      ['44', 'k4old'],
    ]);
    const has = (key: string) => key === 'k4old';
    expect(colorMoves({ 4: 'k4old', 44: 'k4old' }, now, has)).toEqual([{ from: 'k4old', to: 'k4new', keep: true }]);
    // Gone, or known under another key: nothing is left there for it.
    expect(colorMoves({ 4: 'k4old', 5: 'k4old' }, now, has)).toEqual([{ from: 'k4old', to: 'k4new' }]);
    expect(colorMoves({ 4: 'k4old' }, now, has)).toEqual([{ from: 'k4old', to: 'k4new' }]);
    // Never seen there, but of the other set of bookmarks: it may have come while the gallery was closed.
    const no = () => false;
    expect(colorMoves({ 4: 'k4old' }, now, has, no, (id, other) => (id === '44') !== (other === '44'))).toEqual([{ from: 'k4old', to: 'k4new', keep: true }]);
    expect(colorMoves({ 4: 'k4old' }, now, has, no, no)).toEqual([{ from: 'k4old', to: 'k4new' }]);
  });

  it('carries a color to a folder of the same name in the same place that has the same already (080): none is left behind', () => {
    const now = new Map([
      ['4', 'k4'],
      ['44', 'k4'],
    ]);
    const has = (key: string) => ['k4', 'k4other'].includes(key);
    expect(colorMoves({ 4: 'k4other', 44: 'k4' }, now, has, () => true)).toEqual([{ from: 'k4other', to: 'k4' }]);
    expect(colorMoves({ 4: 'k4other', 44: 'k4' }, now, has, () => false)).toEqual([]);
  });

  it('carries a folder with a color or a look (064): the gallery asks for either', () => {
    const now = new Map([
      ['4', 'k4new'],
      ['5', 'k5new'],
      ['6', 'k6new'],
    ]);
    const colors = new Set(['k4old']);
    const looks = new Set(['k5old']);
    const hasLook = (key: string) => colors.has(key) || looks.has(key);
    expect(colorMoves({ 4: 'k4old', 5: 'k5old', 6: 'k6old' }, now, hasLook)).toEqual([
      { from: 'k4old', to: 'k4new' },
      { from: 'k5old', to: 'k5new' },
    ]);
  });
});

/** chrome.storage.sync in memory. */
function fakeArea(items: Record<string, unknown> = {}): FolderColorArea & { items: Record<string, unknown>; fire: (changes: Record<string, chrome.storage.StorageChange>) => void } {
  let listener: (changes: Record<string, chrome.storage.StorageChange>) => void = () => {};
  const bytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).length;
  return {
    items,
    async get() {
      return { ...items };
    },
    async set(next) {
      Object.assign(items, next);
    },
    async remove(key) {
      delete items[key];
    },
    async getBytesInUse(keys) {
      const names = keys === null || keys === undefined ? Object.keys(items) : Array.isArray(keys) ? keys : [keys];
      return names.filter((name) => name in items).reduce((sum, name) => sum + name.length + bytes(items[name]), 0);
    },
    onChanged: { addListener: (callback) => (listener = callback) },
    fire: (changes) => listener(changes),
  };
}

describe('folder shapes (069, 074)', () => {
  it('has four shapes, in the order 폴더 설정 lists them; those no longer there are known apart', () => {
    expect(FOLDER_SHAPES.map((shape) => shape.value)).toEqual(['classic', 'stack', 'grid', 'bubble']);
    for (const shape of ['classic', 'stack', 'grid', 'bubble']) {
      expect(isFolderShape(shape)).toBe(true);
      expect(isRetiredFolderShape(shape)).toBe(false);
    }
    expect(RETIRED_FOLDER_SHAPES).toEqual(['box', 'binder', 'film', 'clipboard', 'drawer']);
    for (const shape of RETIRED_FOLDER_SHAPES) {
      expect(isFolderShape(shape)).toBe(false);
      expect(isRetiredFolderShape(shape)).toBe(true);
    }
    for (const value of ['star', 'Film', '', 3, null, undefined, ['film']]) {
      expect(isFolderShape(value)).toBe(false);
      expect(isRetiredFolderShape(value)).toBe(false);
    }
  });

  it('shows four items in 격자, three in 카드 and 캡슐 (empty places filled), and three in 기본', () => {
    expect(shapeSlots('grid')).toEqual({ count: 4, fill: true });
    expect(shapeSlots('stack')).toEqual({ count: 3, fill: true });
    expect(shapeSlots('bubble')).toEqual({ count: 3, fill: true });
    expect(shapeSlots('classic')).toEqual({ count: 3, fill: false });
    expect(shapeSlots(undefined)).toEqual({ count: 3, fill: false });
  });
});

describe('FolderColorStore (057)', () => {
  it('reads only keys of 8 hex digits with a known color: the rest goes at the next write', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'red', bbbbbbbb: 'black', short: 'red', AAAAAAAA: 'blue' } });
    const store = await FolderColorStore.open(area);
    expect(['aaaaaaaa', 'bbbbbbbb', 'short', 'AAAAAAAA'].map((key) => store.get(key))).toEqual(['red', undefined, undefined, undefined]);
    await store.set('cccccccc', 'blue');
    expect(area.items.fc).toEqual({ aaaaaaaa: 'red', cccccccc: 'blue' });
    // An item that is not an object holds none.
    for (const fc of [null, 'x', [], 3]) {
      const other = fakeArea({ fc });
      await (await FolderColorStore.open(other)).set('cccccccc', 'blue');
      expect(other.items.fc).toEqual({ cccccccc: 'blue' });
    }
  });

  it('keeps folder shapes the same way in their own item "fs", knowing only the shapes there are now (067, 069, 074)', async () => {
    const area = fakeArea({ fs: { aaaaaaaa: 'bubble', bbbbbbbb: 'binder', eeeeeeee: 'film', ffffffff: 'drawer', '99999999': 'clipboard' }, fc: { aaaaaaaa: 'red' } });
    const store = await FolderShapeStore.open(area);
    expect(store.get('aaaaaaaa')).toBe('bubble');
    // Shapes no longer there (069: 바인더; 074: 필름, 서랍, 클립보드) are not read (drawn in 기본), and go at the next write.
    for (const key of ['bbbbbbbb', 'eeeeeeee', 'ffffffff', '99999999']) expect(store.get(key)).toBeUndefined();
    await store.set('cccccccc', 'stack');
    expect(area.items.fs).toEqual({ aaaaaaaa: 'bubble', cccccccc: 'stack' });
    await store.move([{ from: 'aaaaaaaa', to: 'dddddddd' }]);
    expect(area.items.fs).toEqual({ cccccccc: 'stack', dddddddd: 'bubble' });
    expect(area.items.fc).toEqual({ aaaaaaaa: 'red' });
    await store.clear();
    expect(area.items).toEqual({ fc: { aaaaaaaa: 'red' } });
  });

  it('forgets the folders named and leaves the others, the item going with the last (080)', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'red', bbbbbbbb: 'blue' }, fs: { aaaaaaaa: 'grid' } });
    const store = await FolderColorStore.open(area);
    expect(store.keys()).toEqual(['aaaaaaaa', 'bbbbbbbb']);
    let changes = 0;
    store.onChange(() => (changes += 1));
    await store.forget(['aaaaaaaa', 'cccccccc']);
    expect(area.items).toEqual({ fc: { bbbbbbbb: 'blue' }, fs: { aaaaaaaa: 'grid' } });
    await store.forget(['cccccccc']);
    expect(changes).toBe(1);
    await store.forget(['bbbbbbbb']);
    expect(area.items).toEqual({ fs: { aaaaaaaa: 'grid' } });
  });

  it('clears every color in one write, the item going, said once (066)', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'red', short: 'blue' }, m: 'tags' });
    const store = await FolderColorStore.open(area);
    let changes = 0;
    store.onChange(() => (changes += 1));
    await store.clear();
    expect(area.items).toEqual({ m: 'tags' });
    expect(store.get('aaaaaaaa')).toBeUndefined();
    expect(changes).toBe(1);
  });

  it('sets, moves and takes away colors in one item "fc", which goes when empty', async () => {
    const area = fakeArea({ m: 'tags' });
    const store = await FolderColorStore.open(area);
    let changes = 0;
    store.onChange(() => (changes += 1));
    await store.set('aaaaaaaa', 'teal');
    expect(area.items.fc).toEqual({ aaaaaaaa: 'teal' });
    await store.move([{ from: 'aaaaaaaa', to: 'bbbbbbbb' }, { from: 'cccccccc', to: 'dddddddd' }]);
    expect(area.items.fc).toEqual({ bbbbbbbb: 'teal' });
    expect(store.get('bbbbbbbb')).toBe('teal');
    await store.set('bbbbbbbb', undefined);
    expect('fc' in area.items).toBe(false);
    expect(area.items.m).toBe('tags');
    expect(changes).toBe(3);
  });

  it('moves all at once: folders that swapped names, or moved along a chain, keep their own colors', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'red', bbbbbbbb: 'blue' } });
    const store = await FolderColorStore.open(area);
    await store.move([{ from: 'aaaaaaaa', to: 'bbbbbbbb' }, { from: 'bbbbbbbb', to: 'aaaaaaaa' }]);
    expect(area.items.fc).toEqual({ bbbbbbbb: 'red', aaaaaaaa: 'blue' });
    // b → c, then a → b (in either order).
    for (const moves of [
      [{ from: 'bbbbbbbb', to: 'cccccccc' }, { from: 'aaaaaaaa', to: 'bbbbbbbb' }],
      [{ from: 'aaaaaaaa', to: 'bbbbbbbb' }, { from: 'bbbbbbbb', to: 'cccccccc' }],
    ]) {
      const chain = fakeArea({ fc: { aaaaaaaa: 'red', bbbbbbbb: 'blue' } });
      await (await FolderColorStore.open(chain)).move(moves);
      expect(chain.items.fc).toEqual({ cccccccc: 'blue', bbbbbbbb: 'red' });
    }
  });

  it('moves only colors there are (064: a folder carried for its look alone), writing nothing when none moves', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'red', cccccccc: 'blue' } });
    const store = await FolderColorStore.open(area);
    let changes = 0;
    store.onChange(() => (changes += 1));
    const before = area.items.fc;
    // A folder with a look but no color moved onto a key with a color left: that color stays.
    await store.move([{ from: 'bbbbbbbb', to: 'cccccccc' }]);
    expect(area.items.fc).toBe(before);
    expect(changes).toBe(0);
    await store.move([
      { from: 'bbbbbbbb', to: 'dddddddd' },
      { from: 'aaaaaaaa', to: 'eeeeeeee' },
    ]);
    expect(area.items.fc).toEqual({ cccccccc: 'blue', eeeeeeee: 'red' });
    expect(changes).toBe(1);
  });

  it('follows another PC, and ignores the echo of its own write', async () => {
    const area = fakeArea();
    const store = await FolderColorStore.open(area);
    let changes = 0;
    store.onChange(() => (changes += 1));
    await store.set('aaaaaaaa', 'red');
    area.fire({ fc: { newValue: { aaaaaaaa: 'red' } } });
    expect(changes).toBe(1);
    area.fire({ fc: { newValue: { aaaaaaaa: 'blue' } } });
    expect(store.get('aaaaaaaa')).toBe('blue');
    expect(changes).toBe(2);
  });

  it('takes a color away after a move being written that fails, which reads the colors again as stored', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'red' } });
    const store = await FolderColorStore.open(area);
    let changes = 0;
    store.onChange(() => (changes += 1));
    const set = area.set.bind(area);
    let release: () => void = () => undefined;
    const held = new Promise<void>((done) => (release = done));
    let first = true;
    let entered: () => void = () => undefined;
    const writing = new Promise<void>((done) => (entered = done));
    area.set = async (items) => {
      if (first) {
        first = false;
        entered();
        await held;
        throw new Error('막힘');
      }
      return set(items);
    };
    const moving = store.move([{ from: 'aaaaaaaa', to: 'bbbbbbbb' }]);
    // The move's write is on its way.
    await writing;
    // aaaaaaaa (where another folder is now) given no color (자동으로), while it shows none here.
    const clearing = store.set('aaaaaaaa', undefined);
    release();
    await expect(moving).rejects.toThrow('막힘');
    // Read again as stored (red at aaaaaaaa) and said; then taken away: nothing left.
    await clearing;
    expect(changes).toBe(2);
    expect('fc' in area.items).toBe(false);
    expect(store.get('aaaaaaaa')).toBeUndefined();
    expect(store.get('bbbbbbbb')).toBeUndefined();
  });

  it('writes a color set while a move is being written after it, with what the move left', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'red' } });
    const store = await FolderColorStore.open(area);
    const set = area.set.bind(area);
    let release: () => void = () => undefined;
    const held = new Promise<void>((done) => (release = done));
    let first = true;
    let entered: () => void = () => undefined;
    const writing = new Promise<void>((done) => (entered = done));
    area.set = async (items) => {
      if (first) {
        first = false;
        entered();
        await held;
        throw new Error('막힘');
      }
      return set(items);
    };
    const moving = store.move([{ from: 'aaaaaaaa', to: 'bbbbbbbb' }]);
    await writing;
    // bbbbbbbb given blue while the move (that fails) is being written: red stays at aaaaaaaa.
    const setting = store.set('bbbbbbbb', 'blue');
    release();
    await expect(moving).rejects.toThrow('막힘');
    await setting;
    expect(area.items.fc).toEqual({ aaaaaaaa: 'red', bbbbbbbb: 'blue' });
  });

  it('says whether a key has a color as before the write being made', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'red' } });
    const store = await FolderColorStore.open(area);
    const set = area.set.bind(area);
    let seen: boolean | undefined;
    area.set = async (items) => {
      seen = store.has('bbbbbbbb');
      throw new Error('막힘');
    };
    await expect(store.move([{ from: 'aaaaaaaa', to: 'bbbbbbbb' }])).rejects.toThrow('막힘');
    // While written, not yet at bbbbbbbb; failed, as it was.
    expect(seen).toBe(false);
    expect(store.has('aaaaaaaa')).toBe(true);
    area.set = set;
    await store.move([{ from: 'aaaaaaaa', to: 'bbbbbbbb' }]);
    expect(store.has('bbbbbbbb')).toBe(true);
    expect(store.has('aaaaaaaa')).toBe(false);
  });

  it('says another PC\'s color as it is while a write is being made', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'red' } });
    const store = await FolderColorStore.open(area);
    const set = area.set.bind(area);
    let seen: boolean | undefined;
    area.set = async (items) => {
      // Another PC gives cccccccc a color while this one's is written.
      area.items.fc = { aaaaaaaa: 'red', cccccccc: 'green' };
      area.fire({ fc: { newValue: { aaaaaaaa: 'red', cccccccc: 'green' } } });
      seen = store.has('cccccccc');
      return set(items);
    };
    await store.set('bbbbbbbb', 'blue');
    expect(seen).toBe(true);
  });

  it('refuses a color that does not fit, keeping what it had', async () => {
    const area = fakeArea({ big: 'x'.repeat(102_390) });
    const store = await FolderColorStore.open(area);
    await expect(store.set('aaaaaaaa', 'red')).rejects.toBeInstanceOf(FolderColorQuotaError);
    expect(store.get('aaaaaaaa')).toBeUndefined();
    expect('fc' in area.items).toBe(false);
  });

  it('keeps the color it had when its write is refused for another reason, told once as it is (079: 글자·색 puts its text back then)', async () => {
    const area = fakeArea({ fc: { aaaaaaaa: 'pink' } });
    const store = await FolderColorStore.open(area);
    const told: (string | undefined)[] = [];
    store.onChange(() => told.push(store.get('aaaaaaaa')));
    area.set = async () => {
      throw new Error('막힘');
    };
    await expect(store.set('aaaaaaaa', 'blue')).rejects.toThrow('막힘');
    expect(store.get('aaaaaaaa')).toBe('pink');
    expect(store.has('aaaaaaaa')).toBe(true);
    expect(area.items.fc).toEqual({ aaaaaaaa: 'pink' });
    expect(told).toEqual(['pink']);
  });
});
