import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_PHOTO_BYTES, PhotoError, PhotoStore, checkPhotoFile, fitWithin } from '../../src/gallery/photo-store';

describe('fitWithin', () => {
  it('shrinks to fit 1280 × 720, keeping the ratio', () => {
    expect(fitWithin(2000, 1000)).toEqual({ width: 1280, height: 640 });
    expect(fitWithin(1000, 2000)).toEqual({ width: 360, height: 720 });
    expect(fitWithin(3840, 2160)).toEqual({ width: 1280, height: 720 });
  });

  it('does not enlarge small images, and keeps at least one pixel', () => {
    expect(fitWithin(100, 100)).toEqual({ width: 100, height: 100 });
    expect(fitWithin(1280, 720)).toEqual({ width: 1280, height: 720 });
    expect(fitWithin(100000, 1)).toEqual({ width: 1280, height: 1 });
  });
});

describe('checkPhotoFile', () => {
  it('takes images up to 20MB', () => {
    expect(() => checkPhotoFile({ type: 'image/png', size: MAX_PHOTO_BYTES })).not.toThrow();
    expect(() => checkPhotoFile({ type: 'image/jpeg', size: 0 })).not.toThrow();
  });

  it('refuses other files and bigger ones', () => {
    expect(() => checkPhotoFile({ type: 'text/plain', size: 10 })).toThrow(new PhotoError('이미지 파일만 올릴 수 있습니다.'));
    expect(() => checkPhotoFile({ type: '', size: 10 })).toThrow('이미지 파일만 올릴 수 있습니다.');
    expect(() => checkPhotoFile({ type: 'image/png', size: MAX_PHOTO_BYTES + 1 })).toThrow('20MB 이하 사진만 올릴 수 있습니다.');
  });
});

/**
 * IndexedDB as photo-store.ts uses it, over `photos` (the photo store's contents): requests settle a
 * moment later. `fail` makes opening the database, starting a read, reading every photo, or writing fail.
 */
function fakeIndexedDB(photos: Map<string, Blob>, fail: { open?: boolean; transaction?: boolean; read?: boolean; write?: boolean } = {}): IDBFactory {
  const request = <T>(run: () => T) => {
    const made = { result: undefined as T | undefined, error: null as unknown, onsuccess: null as (() => void) | null, onerror: null as (() => void) | null };
    setTimeout(() => {
      try {
        made.result = run();
        made.onsuccess?.();
      } catch (error) {
        made.error = error;
        made.onerror?.();
      }
    });
    return made;
  };
  const broken = (): never => {
    throw new DOMException('The photos cannot be read', 'UnknownError');
  };
  const db = {
    transaction: () => {
      if (fail.transaction) throw new DOMException('No photo store', 'NotFoundError');
      const transaction = { oncomplete: null as (() => void) | null, onerror: null as (() => void) | null, onabort: null, error: null as unknown };
      const write = (change: () => void) => {
        if (fail.write) {
          setTimeout(() => {
            transaction.error = new DOMException('The disk is full', 'QuotaExceededError');
            transaction.onerror?.();
          });
          return request(() => undefined);
        }
        change();
        setTimeout(() => transaction.oncomplete?.());
        return request(() => undefined);
      };
      return Object.assign(transaction, {
        objectStore: () => ({
          getAllKeys: () => request(() => (fail.read ? broken() : [...photos.keys()])),
          getAll: () => request(() => (fail.read ? broken() : [...photos.values()])),
          put: (blob: Blob, key: string) => write(() => photos.set(key, blob)),
          delete: (key: string) => write(() => photos.delete(key)),
        }),
      });
    },
    close: () => {},
  };
  return { open: () => request(() => (fail.open ? broken() : db)) } as unknown as IDBFactory;
}

describe('PhotoStore.open', () => {
  const photo = new Blob(['photo'], { type: 'image/webp' });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows every photo this PC has', async () => {
    vi.stubGlobal('indexedDB', fakeIndexedDB(new Map([['k1', photo], ['f:7', photo]])));
    const store = await PhotoStore.open();
    expect(store.keys().sort()).toEqual(['f:7', 'k1']);
    expect(store.get('k1')).toMatch(/^blob:/);
    expect(store.readFailed()).toBe(false);
  });

  it('photos that cannot be read leave it without any, saying so, and new ones are still kept (076)', async () => {
    const kept = new Map([['k1', photo]]);
    vi.stubGlobal('indexedDB', fakeIndexedDB(kept, { read: true }));
    const store = await PhotoStore.open();
    expect(store.readFailed()).toBe(true);
    expect(store.keys()).toEqual([]);
    expect(store.get('k1')).toBeUndefined();
    // A photo not read is removed by deleting it all the same (a thumbnail chosen in its place): read
    // again later, it would come back over that.
    await store.delete('k1');
    expect(kept.has('k1')).toBe(false);
    const next = new Blob(['next'], { type: 'image/webp' });
    await store.put('k2', next);
    expect(kept.get('k2')).toBe(next);
    expect(store.get('k2')).toMatch(/^blob:/);
  });

  it('a photo not read that the database will not remove: deleting it says nothing, as it shows nowhere (076)', async () => {
    const kept = new Map([['k1', photo]]);
    vi.stubGlobal('indexedDB', fakeIndexedDB(kept, { read: true, write: true }));
    const store = await PhotoStore.open();
    await expect(store.delete('k1')).resolves.toBeUndefined();
    expect(kept.has('k1')).toBe(true);
    // A photo shown is another matter: its removal failing is said.
    vi.stubGlobal('indexedDB', fakeIndexedDB(new Map([['k2', photo]]), { write: true }));
    const shown = await PhotoStore.open();
    await expect(shown.delete('k2')).rejects.toThrow('The disk is full');
    expect(shown.get('k2')).toMatch(/^blob:/);
  });

  it('a read that cannot even start is the same (076)', async () => {
    vi.stubGlobal('indexedDB', fakeIndexedDB(new Map([['k1', photo]]), { transaction: true }));
    const store = await PhotoStore.open();
    expect(store.readFailed()).toBe(true);
    expect(store.keys()).toEqual([]);
  });

  it('photos read that cannot all be shown: none is, the object URLs made let go (076)', async () => {
    vi.stubGlobal('indexedDB', fakeIndexedDB(new Map([['k1', photo], ['k2', photo]])));
    const made: string[] = [];
    const create = URL.createObjectURL.bind(URL);
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      if (made.length > 0) throw new Error('Out of memory');
      made.push(create(blob));
      return made[0]!;
    });
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const store = await PhotoStore.open();
    expect(store.readFailed()).toBe(true);
    expect(store.keys()).toEqual([]);
    expect(revoke.mock.calls).toEqual([[made[0]]]);
  });

  it('a database that cannot open (076): no photos, none kept, and that is said', async () => {
    vi.stubGlobal('indexedDB', fakeIndexedDB(new Map(), { open: true }));
    const store = await PhotoStore.open();
    expect(store.readFailed()).toBe(true);
    expect(store.keys()).toEqual([]);
    await expect(store.delete('k1')).resolves.toBeUndefined();
    await expect(store.put('k1', photo)).rejects.toThrow('IndexedDB를 쓸 수 없습니다.');
  });

  it('without IndexedDB, as before: no photos, none kept, nothing to say', async () => {
    vi.stubGlobal('indexedDB', undefined);
    const store = await PhotoStore.open();
    expect(store.readFailed()).toBe(false);
    expect(store.keys()).toEqual([]);
    await expect(store.put('k1', photo)).rejects.toThrow('IndexedDB를 쓸 수 없습니다.');
  });
});
