// Photos used as thumbnails: uploaded, or captured from the page (037). They stay on this PC (storage.sync is far too small for images):
// IndexedDB "bookmark-gallery", store "photos", one Blob per URL key (url-key.ts), or per folder (064:
// "f:<its id on this PC>"), kept from being cleared by the unlimitedStorage permission. Photos are
// shrunk before they are stored.
import { t } from './i18n';

/** Largest photo file taken, in bytes. */
export const MAX_PHOTO_BYTES = 20 * 1024 * 1024;
/** A stored photo fits in this box (it is not enlarged). */
export const PHOTO_MAX_WIDTH = 1280;
export const PHOTO_MAX_HEIGHT = 720;
const PHOTO_TYPE = 'image/webp';
const PHOTO_QUALITY = 0.85;

const DB_NAME = 'bookmark-gallery';
const DB_VERSION = 1;
const STORE = 'photos';

/** Thrown for a file that cannot be a thumbnail; its message is shown to the user. */
export class PhotoError extends Error {}

/** The size of a `width` × `height` image shrunk to fit in `maxWidth` × `maxHeight`, keeping its ratio. */
export function fitWithin(width: number, height: number, maxWidth = PHOTO_MAX_WIDTH, maxHeight = PHOTO_MAX_HEIGHT): { width: number; height: number } {
  const scale = Math.min(1, maxWidth / width, maxHeight / height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Checks what can be told without reading the file: its type and size. Throws PhotoError. */
export function checkPhotoFile(file: { type: string; size: number }): void {
  if (!file.type.startsWith('image/')) throw new PhotoError(t('photo.notImage'));
  if (file.size > MAX_PHOTO_BYTES) throw new PhotoError(t('photo.tooBig'));
}

/**
 * The photo to store for `file` (a picked file, or a captured image): checked, decoded, shrunk to
 * fit PHOTO_MAX_WIDTH × PHOTO_MAX_HEIGHT, as WebP. Works in the service worker too.
 */
export async function preparePhoto(file: Blob): Promise<Blob> {
  checkPhotoFile(file);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new PhotoError(t('photo.unreadable'));
  }
  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height);
    const canvas = new OffscreenCanvas(width, height);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, width, height);
    return await canvas.convertToBlob({ type: PHOTO_TYPE, quality: PHOTO_QUALITY });
  } finally {
    bitmap.close();
  }
}

/**
 * The photo to store for an image read from a backup (073): kept as it is when it is as photos are
 * stored (WebP, within PHOTO_MAX_WIDTH × PHOTO_MAX_HEIGHT), else prepared as a picked file is. Throws
 * PhotoError when it is not a picture that can be shown, or too big.
 */
export async function importedPhoto(image: Blob): Promise<Blob> {
  checkPhotoFile(image);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(image);
  } catch {
    throw new PhotoError(t('photo.unreadable'));
  }
  const fits = bitmap.width <= PHOTO_MAX_WIDTH && bitmap.height <= PHOTO_MAX_HEIGHT;
  bitmap.close();
  return image.type === PHOTO_TYPE && fits ? image : preparePhoto(image);
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Opens the photo database (made on first use). */
async function openDatabase(): Promise<IDBDatabase> {
  const request = indexedDB.open(DB_NAME, DB_VERSION);
  request.onupgradeneeded = () => request.result.createObjectStore(STORE);
  return requestResult(request);
}

/** Waits for `transaction` to finish. */
function completion(transaction: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

/**
 * Stores `blob` as the photo of `key` without a PhotoStore (the service worker, which has no
 * object URLs); a gallery page then reads it with PhotoStore.refresh.
 */
export async function storePhoto(key: string, blob: Blob): Promise<void> {
  const db = await openDatabase();
  try {
    const transaction = db.transaction(STORE, 'readwrite');
    transaction.objectStore(STORE).put(blob, key);
    await completion(transaction);
  } finally {
    db.close();
  }
}

/** This PC's thumbnail photos, by URL key, each also shown through an object URL. */
export class PhotoStore {
  private readonly urls = new Map<string, string>();
  /** Whether the photos could not be read when the store opened (076). */
  private unread = false;

  private constructor(private readonly db: IDBDatabase | undefined) {}

  /**
   * Opens the database and reads every photo; without IndexedDB, a store that cannot keep photos.
   * Photos that cannot be read (076) leave it without any, still keeping new ones (readFailed): they
   * only dress this PC's tiles, so the gallery opens without them rather than not at all. A database
   * that cannot open (076: a broken one, IndexedDB being there) is the same, keeping none.
   */
  static async open(): Promise<PhotoStore> {
    let db: IDBDatabase | undefined;
    try {
      db = await openDatabase();
    } catch {
      const store = new PhotoStore(undefined);
      store.unread = typeof indexedDB !== 'undefined';
      return store;
    }
    const store = new PhotoStore(db);
    try {
      const transaction = db.transaction(STORE, 'readonly');
      const [keys, blobs] = await Promise.all([
        requestResult(transaction.objectStore(STORE).getAllKeys()),
        requestResult(transaction.objectStore(STORE).getAll()),
      ]);
      keys.forEach((key, index) => {
        const blob = blobs[index];
        if (typeof key === 'string' && blob instanceof Blob) store.urls.set(key, URL.createObjectURL(blob));
      });
    } catch {
      // None rather than some: the object URLs made before the failure are let go.
      for (const key of store.keys()) store.release(key);
      store.unread = true;
    }
    return store;
  }

  /** True when this PC's photos could not be read as the store opened (076): it shows none of them. */
  readFailed(): boolean {
    return this.unread;
  }

  /** The object URL of the photo of `key`, if this PC has one. */
  get(key: string): string | undefined {
    return this.urls.get(key);
  }

  /** The keys of every photo this PC has. */
  keys(): string[] {
    return [...this.urls.keys()];
  }

  /** Every photo this PC has, by key, as stored (073: for a backup). */
  async entries(): Promise<Map<string, Blob>> {
    const entries = new Map<string, Blob>();
    if (!this.db) return entries;
    const store = this.db.transaction(STORE, 'readonly').objectStore(STORE);
    const [keys, blobs] = await Promise.all([requestResult(store.getAllKeys()), requestResult(store.getAll())]);
    keys.forEach((key, index) => {
      const blob = blobs[index];
      if (typeof key === 'string' && blob instanceof Blob) entries.set(key, blob);
    });
    return entries;
  }

  /** Reads the photo of `key` again (stored elsewhere, by the service worker): shown, or gone. */
  async refresh(key: string): Promise<void> {
    if (!this.db) return;
    const blob = await requestResult(this.db.transaction(STORE, 'readonly').objectStore(STORE).get(key));
    this.release(key);
    if (blob instanceof Blob) this.urls.set(key, URL.createObjectURL(blob));
  }

  /** Stores `blob` as the photo of `key`. */
  async put(key: string, blob: Blob): Promise<void> {
    await this.write((store) => store.put(blob, key));
    this.release(key);
    this.urls.set(key, URL.createObjectURL(blob));
  }

  /**
   * Removes the photo of `key`, if any. Photos not read (076) may be stored still: removed all the same,
   * or one would come back over what was chosen in its place once read; failing, nothing is said (it
   * shows nowhere now).
   */
  async delete(key: string): Promise<void> {
    if (!this.urls.has(key)) {
      if (this.unread && this.db) await this.write((store) => store.delete(key)).catch(() => undefined);
      return;
    }
    await this.write((store) => store.delete(key));
    this.release(key);
  }

  /** Removes every photo this PC has (066: 초기화): bookmarks' and folders'. */
  async clear(): Promise<void> {
    if (!this.db) return;
    await this.write((store) => store.clear());
    for (const key of [...this.urls.keys()]) this.release(key);
  }

  private async write(change: (store: IDBObjectStore) => IDBRequest): Promise<void> {
    if (!this.db) throw new Error(t('photo.noDatabase'));
    const transaction = this.db.transaction(STORE, 'readwrite');
    change(transaction.objectStore(STORE));
    await completion(transaction);
  }

  private release(key: string): void {
    const url = this.urls.get(key);
    if (url !== undefined) URL.revokeObjectURL(url);
    this.urls.delete(key);
  }
}
