// 저장 공간 (080), from the settings: how full chrome.storage.sync is, in bytes and in items, all of it and
// by kind (tags, thumbnails, folder looks), and how many photos this PC keeps (IndexedDB, not synced).
// Tags, thumbnails and looks are kept by the address or the place they were given to, so they outlast it:
// a bookmark deleted and made again has its own back. What was left so adds up, and 정리 takes it away,
// when pressed and asked, never by itself: this PC's bookmarks may not be all there are (another PC of
// the account may keep its own, its bookmark sync off, or this one's may not have come in yet).
import { CHUNK_KEY, MANIFEST_KEY, MAX_ITEMS, QUOTA_BYTES, itemBytes } from '../storage/codec';
import { FOLDER_COLORS_ITEM, FOLDER_SHAPES_ITEM } from '../storage/folder-color-store';
import { NEAR_LIMIT_RATIO, fullness } from '../storage/quota';
import { num, t } from './i18n';
import type { MessageKey } from './messages';

/** The kinds of things kept in storage.sync, in the order the window lists them. */
export const SYNC_KINDS = ['tags', 'thumbnails', 'folders'] as const;
type SyncKind = (typeof SYNC_KINDS)[number];

/** How much something takes of storage.sync. */
interface Use {
  bytes: number;
  items: number;
}

/** What storage.sync item `item` is for; none for one this version does not know. */
function kindOf(item: string): SyncKind | undefined {
  if (item === MANIFEST_KEY || CHUNK_KEY.test(item)) return 'tags';
  if (item.startsWith('th.')) return 'thumbnails';
  return item === FOLDER_COLORS_ITEM || item === FOLDER_SHAPES_ITEM || item.startsWith('fl.') ? 'folders' : undefined;
}

/** How much of storage.sync `items` (all it holds) take, all together and by kind, as Chrome counts them. */
export function syncUse(items: Record<string, unknown>): Record<SyncKind | 'all', Use> {
  const use: Record<SyncKind | 'all', Use> = { all: { bytes: 0, items: 0 }, tags: { bytes: 0, items: 0 }, thumbnails: { bytes: 0, items: 0 }, folders: { bytes: 0, items: 0 } };
  for (const [item, value] of Object.entries(items)) {
    const bytes = itemBytes(item, value);
    for (const kind of ['all', kindOf(item)] as const) {
      if (kind === undefined) continue;
      use[kind].bytes += bytes;
      use[kind].items += 1;
    }
  }
  return use;
}

/** What is kept for each bookmark (by URL key) and each folder (by folder key). */
export interface Keys {
  tags: string[];
  thumbnails: string[];
  photos: string[];
  folders: string[];
}

/** What of `kept` belongs to none of the bookmarks (`urls`: their URL keys) and folders (`folders`: their keys) there are. */
export function leftOver(kept: Keys, urls: ReadonlySet<string>, folders: ReadonlySet<string>): Keys {
  const gone = (keys: readonly string[], here: ReadonlySet<string>) => [...new Set(keys)].filter((key) => !here.has(key));
  return { tags: gone(kept.tags, urls), thumbnails: gone(kept.thumbnails, urls), photos: gone(kept.photos, urls), folders: gone(kept.folders, folders) };
}

/** How many `keys` are, all kinds together. */
export function countKeys(keys: Keys): number {
  return keys.tags.length + keys.thumbnails.length + keys.photos.length + keys.folders.length;
}

/** `bytes` in KB, to a tenth: 41.2; 0 only for nothing. */
export function kilobytes(bytes: number): string {
  return num(bytes === 0 ? 0 : Math.max(0.1, Math.round((bytes / 1024) * 10) / 10));
}

const KIND_NAMES: Record<keyof Keys, MessageKey> = { tags: 'space.leftTags', thumbnails: 'space.leftThumbnails', photos: 'space.leftPhotos', folders: 'space.leftFolders' };

/** What `keys` are, in words: 태그 12개 · 썸네일 3개 (the kinds there are some of). */
export function keysInWords(keys: Keys): string {
  return (Object.keys(KIND_NAMES) as (keyof Keys)[])
    .filter((kind) => keys[kind].length > 0)
    .map((kind) => t(KIND_NAMES[kind], { n: num(keys[kind].length) }))
    .join(' · ');
}

/** What the window shows. */
export interface StorageSpace {
  use: ReturnType<typeof syncUse>;
  photos: number;
  /** What is left of bookmarks and folders gone; undefined when it cannot be told now (the tags cannot be read). */
  left: Keys | undefined;
}

interface StorageWindowHooks {
  measure(): Promise<StorageSpace>;
  /** 정리 pressed: asks, and takes away what is left (the page says how it went). */
  clean(): void;
}

/** Wires 저장 공간 in the settings and its window. */
export function startStorageWindow(hooks: StorageWindowHooks): void {
  const dialog = document.getElementById('storage-dialog') as HTMLDialogElement;
  const clean = dialog.querySelector<HTMLButtonElement>('.space-clean')!;
  const left = document.getElementById('space-left')!;
  /** Measurements asked for when the window opened; an older answer arriving late is not shown. */
  let measuring = 0;

  function bar(id: string, share: number, text: string): void {
    const row = document.getElementById(id)!;
    row.querySelector<HTMLElement>('.space-amount')!.textContent = text;
    const meter = row.querySelector<HTMLElement>('.space-bar')!;
    meter.style.setProperty('--share', `${Math.min(1, share) * 100}%`);
    meter.toggleAttribute('data-near', share >= NEAR_LIMIT_RATIO);
  }

  function show({ use, photos, left: keys }: StorageSpace): void {
    const full = fullness(use.all);
    bar('space-bytes', full.bytes, t('space.bytes', { used: kilobytes(use.all.bytes), total: kilobytes(QUOTA_BYTES) }));
    bar('space-items', full.items, t('space.items', { used: num(use.all.items), total: num(MAX_ITEMS) }));
    for (const kind of SYNC_KINDS) {
      dialog.querySelector<HTMLElement>(`[data-kind="${kind}"]`)!.textContent = t('space.kind', { kb: kilobytes(use[kind].bytes), n: num(use[kind].items) });
    }
    dialog.querySelector<HTMLElement>('[data-kind="photos"]')!.textContent = t('space.photos', { n: num(photos) });
    const count = keys === undefined ? 0 : countKeys(keys);
    left.textContent = keys === undefined ? t('space.leftUnknown') : count === 0 ? t('space.leftNone') : t('space.left', { what: keysInWords(keys) });
    clean.disabled = count === 0;
  }

  async function open(): Promise<void> {
    const asked = ++measuring;
    for (const part of dialog.querySelectorAll('.space-amount, [data-kind]')) part.textContent = '';
    left.textContent = '';
    clean.disabled = true;
    dialog.returnValue = '';
    dialog.showModal();
    try {
      const space = await hooks.measure();
      if (asked === measuring) show(space);
    } catch {
      // storage.sync did not answer: the window says so, and there is nothing to clean up by.
      if (asked === measuring) left.textContent = t('space.failed');
    }
  }

  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'clean') hooks.clean();
  });
  document.getElementById('storage-button')!.addEventListener('click', () => void open());
}
