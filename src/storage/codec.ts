// Packs the metadata into as few bytes as possible and splits it into storage.sync items.
//
// storage.sync limits (Chromium extensions/common/api/storage.json): 102,400 bytes in total,
// 8,192 bytes per item (key + JSON of the value), 512 items. The metadata is one JSON document:
//   { "v": 1, "tags": ["힙합", "lofi"], "items": "AbCdEfGh0.1;IjKlMnOp1" }
// "tags" is a dictionary of tag names; "items" lists each key (8 characters) followed by the
// dictionary indices of its tags (base 36, joined by "."), entries joined by ";", sorted by key.
// The JSON text is cut into chunks "c0", "c1", ... next to a manifest "m" = { v, r, n } where r is
// a revision id repeated in every chunk, so a reader can tell when chunks from one save have
// not all arrived yet.

export const FORMAT_VERSION = 1;
export const QUOTA_BYTES = 102_400;
export const QUOTA_BYTES_PER_ITEM = 8_192;
export const MAX_ITEMS = 512;
/** Bytes left for a chunk's text after its key and the {"r":…,"s":…} wrapper. */
export const CHUNK_TEXT_BYTES = QUOTA_BYTES_PER_ITEM - 128;
export const MANIFEST_KEY = 'm';
export const CHUNK_PREFIX = 'c';

/** In-memory metadata: tags per URL key, in the order the user gave them. */
export interface Metadata {
  tags: Map<string, string[]>;
}

export interface Manifest {
  v: number;
  r: string;
  n: number;
}

export interface Chunk {
  r: string;
  s: string;
}

const ITEM_KEY = /^[A-Za-z0-9_-]{8}$/;

export function encodeMetadata(metadata: Metadata): string {
  const dictionary: string[] = [];
  const indexOf = new Map<string, number>();
  const entries: string[] = [];
  for (const key of [...metadata.tags.keys()].sort()) {
    const tags = metadata.tags.get(key)!;
    if (tags.length === 0) continue;
    const indices = tags.map((tag) => {
      let index = indexOf.get(tag);
      if (index === undefined) {
        index = dictionary.push(tag) - 1;
        indexOf.set(tag, index);
      }
      return index.toString(36);
    });
    entries.push(key + indices.join('.'));
  }
  return JSON.stringify({ v: FORMAT_VERSION, tags: dictionary, items: entries.join(';') });
}

/** Parses an encoded document. Throws when it is malformed or from a newer format version. */
export function decodeMetadata(text: string): Metadata {
  const doc = JSON.parse(text) as { v?: unknown; tags?: unknown; items?: unknown };
  if (doc.v !== FORMAT_VERSION) throw new Error(`unsupported metadata format version: ${String(doc.v)}`);
  if (!Array.isArray(doc.tags) || !doc.tags.every((tag) => typeof tag === 'string')) {
    throw new Error('malformed tag dictionary');
  }
  if (typeof doc.items !== 'string') throw new Error('malformed items');
  const dictionary = doc.tags as string[];

  const tags = new Map<string, string[]>();
  for (const entry of doc.items ? doc.items.split(';') : []) {
    const key = entry.slice(0, 8);
    if (!ITEM_KEY.test(key)) throw new Error(`malformed item key: ${key}`);
    const names = entry
      .slice(8)
      .split('.')
      .map((index) => {
        const name = /^[0-9a-z]+$/.test(index) ? dictionary[parseInt(index, 36)] : undefined;
        if (name === undefined) throw new Error(`bad tag index in ${entry}`);
        return name;
      });
    tags.set(key, names);
  }
  return { tags };
}

const encoder = new TextEncoder();

/** Bytes storage.sync counts for an item: UTF-8 of the key plus the JSON of the value. */
export function itemBytes(key: string, value: unknown): number {
  return encoder.encode(key).length + encoder.encode(JSON.stringify(value)).length;
}

/** Cuts `text` into pieces whose JSON string form stays within `maxBytes` UTF-8 bytes each. */
export function splitText(text: string, maxBytes = CHUNK_TEXT_BYTES): string[] {
  const pieces: string[] = [];
  let current = '';
  let size = 2; // the quotes
  for (const char of text) {
    const cost = encoder.encode(JSON.stringify(char)).length - 2;
    if (size + cost > maxBytes && current) {
      pieces.push(current);
      current = '';
      size = 2;
    }
    current += char;
    size += cost;
  }
  if (current || pieces.length === 0) pieces.push(current);
  return pieces;
}

export const CHUNK_KEY = new RegExp(`^${CHUNK_PREFIX}(\\d+)$`);

export function chunkKey(index: number): string {
  return `${CHUNK_PREFIX}${index}`;
}

/**
 * The storage items for `text` under revision `revision`: the manifest and every chunk. Slots up
 * to `slots` that this text does not need are overwritten with UNUSED_CHUNK in the same write,
 * which frees their space without a separate remove() call (that would cost another write).
 */
export function toItems(text: string, revision: string, slots = 0): Record<string, Manifest | Chunk | typeof UNUSED_CHUNK> {
  const pieces = splitText(text);
  const items: Record<string, Manifest | Chunk | typeof UNUSED_CHUNK> = {
    [MANIFEST_KEY]: { v: FORMAT_VERSION, r: revision, n: pieces.length },
  };
  pieces.forEach((s, index) => {
    items[chunkKey(index)] = { r: revision, s };
  });
  for (let index = pieces.length; index < slots; index += 1) items[chunkKey(index)] = UNUSED_CHUNK;
  return items;
}

/** Value left in a chunk slot that a smaller save no longer uses (3 bytes instead of up to 8 KB). */
export const UNUSED_CHUNK = 0;

export type Assembled =
  | { state: 'empty' }
  | { state: 'incomplete' }
  /** The manifest is damaged or from a newer format version. */
  | { state: 'invalid'; reason: string }
  | { state: 'ready'; revision: string; chunkCount: number; text: string };

function isManifest(value: unknown): value is Manifest {
  if (typeof value !== 'object' || value === null) return false;
  const { r, n } = value as Partial<Manifest>;
  // The manifest itself takes one of the MAX_ITEMS items, so more chunks than that can never all arrive.
  return typeof r === 'string' && r !== '' && Number.isInteger(n) && n! >= 1 && n! < MAX_ITEMS;
}

/**
 * Joins the chunks listed by the manifest. The manifest is one item and arrives whole, so a bad
 * manifest is "invalid"; "incomplete" means some chunk is missing or from another save, which
 * happens while a save from another PC is still arriving.
 */
export function assemble(items: Record<string, unknown>): Assembled {
  if (!(MANIFEST_KEY in items)) return { state: 'empty' };
  const manifest = items[MANIFEST_KEY];
  if (!isManifest(manifest)) return { state: 'invalid', reason: 'malformed manifest' };
  if (manifest.v !== FORMAT_VERSION) {
    return { state: 'invalid', reason: `unsupported metadata format version: ${String(manifest.v)}` };
  }
  let text = '';
  for (let index = 0; index < manifest.n; index += 1) {
    const chunk = items[chunkKey(index)] as Partial<Chunk> | null | undefined;
    if (typeof chunk !== 'object' || chunk === null || chunk.r !== manifest.r || typeof chunk.s !== 'string') {
      return { state: 'incomplete' };
    }
    text += chunk.s;
  }
  return { state: 'ready', revision: manifest.r, chunkCount: manifest.n, text };
}

/** Number of chunk slots (c0 up to the highest cN present in `items`), used or not. */
export function chunkSlots(items: Record<string, unknown>): number {
  let slots = 0;
  for (const key of Object.keys(items)) {
    const match = CHUNK_KEY.exec(key);
    if (match) slots = Math.max(slots, Number(match[1]) + 1);
  }
  return slots;
}
