import { describe, expect, it } from 'vitest';
import {
  CHUNK_TEXT_BYTES,
  QUOTA_BYTES_PER_ITEM,
  assemble,
  chunkSlots,
  decodeMetadata,
  encodeMetadata,
  itemBytes,
  splitText,
  toItems,
} from '../../src/storage/codec';

function metadata(entries: [string, string[]][]) {
  return { tags: new Map(entries) };
}

describe('encodeMetadata / decodeMetadata', () => {
  it('round-trips tags with a shared dictionary', () => {
    const input = metadata([
      ['BBBBBBBB', ['힙합', 'lofi']],
      ['AAAAAAAA', ['lofi']],
      ['CCCCCCCC', ['"quoted";.\\ tag', '🎵']],
    ]);
    const text = encodeMetadata(input);
    expect(JSON.parse(text)).toEqual({
      v: 1,
      tags: ['lofi', '힙합', '"quoted";.\\ tag', '🎵'],
      items: 'AAAAAAAA0;BBBBBBBB1.0;CCCCCCCC2.3',
    });
    expect(decodeMetadata(text).tags).toEqual(input.tags);
  });

  it('leaves out keys without tags and encodes an empty store', () => {
    const text = encodeMetadata(metadata([['AAAAAAAA', []]]));
    expect(JSON.parse(text)).toEqual({ v: 1, tags: [], items: '' });
    expect(decodeMetadata(text).tags.size).toBe(0);
  });

  it('uses base 36 indices past 10 tags', () => {
    const tags = Array.from({ length: 40 }, (_, i) => `t${i}`);
    const input = metadata([['AAAAAAAA', tags]]);
    expect(decodeMetadata(encodeMetadata(input)).tags.get('AAAAAAAA')).toEqual(tags);
  });

  it.each([
    ['newer version', '{"v":2,"tags":[],"items":""}'],
    ['not json', '{'],
    ['bad dictionary', '{"v":1,"tags":[1],"items":""}'],
    ['bad items', '{"v":1,"tags":[],"items":3}'],
    ['bad key', '{"v":1,"tags":["a"],"items":"AAA0"}'],
    ['index out of range', '{"v":1,"tags":["a"],"items":"AAAAAAAA1"}'],
    ['empty index', '{"v":1,"tags":["a"],"items":"AAAAAAAA"}'],
  ])('rejects %s', (_, text) => {
    expect(() => decodeMetadata(text)).toThrow();
  });
});

describe('splitText', () => {
  it('keeps every piece within the byte budget, counting UTF-8 and JSON escapes', () => {
    const text = '가"\\\n🎵a'.repeat(5000);
    const pieces = splitText(text);
    expect(pieces.join('')).toBe(text);
    for (const piece of pieces) {
      expect(new TextEncoder().encode(JSON.stringify(piece)).length).toBeLessThanOrEqual(CHUNK_TEXT_BYTES);
    }
  });

  it('never splits a surrogate pair', () => {
    const pieces = splitText('🎵'.repeat(10), 2 + 4 * 3);
    expect(pieces).toEqual(['🎵🎵🎵', '🎵🎵🎵', '🎵🎵🎵', '🎵']);
  });

  it('returns one empty piece for empty text', () => {
    expect(splitText('')).toEqual(['']);
  });
});

describe('toItems / assemble', () => {
  it('produces items within the per-item quota that assemble back', () => {
    const text = 'x'.repeat(50_000);
    const items = toItems(text, 'rev1');
    for (const [key, value] of Object.entries(items)) {
      expect(itemBytes(key, value)).toBeLessThanOrEqual(QUOTA_BYTES_PER_ITEM);
    }
    expect(assemble(items)).toEqual({ state: 'ready', revision: 'rev1', chunkCount: 7, text });
  });

  it('reports empty storage and incomplete saves', () => {
    expect(assemble({})).toEqual({ state: 'empty' });
    const items: Record<string, unknown> = toItems('x'.repeat(20_000), 'new');
    expect(assemble({ ...items, c1: { r: 'old', s: 'x' } })).toEqual({ state: 'incomplete' });
    const { c2: _missing, ...withoutLast } = items;
    expect(assemble(withoutLast)).toEqual({ state: 'incomplete' });
  });

  it.each([
    ['null', null],
    ['a string', 'garbage'],
    ['a number', 5],
    ['no revision', { v: 1, n: 1 }],
    ['a numeric revision', { v: 1, r: 1, n: 1 }],
    ['zero chunks', { v: 1, r: 'x', n: 0 }],
    ['negative chunks', { v: 1, r: 'x', n: -1 }],
    ['fractional chunks', { v: 1, r: 'x', n: 1.5 }],
    ['more chunks than storage.sync can hold', { v: 1, r: 'x', n: 512 }],
    ['an absurd chunk count', { v: 1, r: 'x', n: 1e9 }],
  ])('reports a manifest with %s as invalid', (_, manifest) => {
    expect(assemble({ m: manifest })).toMatchObject({ state: 'invalid' });
  });

  it('reports a newer manifest version as invalid', () => {
    expect(assemble({ m: { v: 2, r: 'x', n: 1 }, c0: { r: 'x', s: '' } })).toEqual({
      state: 'invalid',
      reason: 'unsupported metadata format version: 2',
    });
  });

  it('blanks unused slots and counts every slot', () => {
    const items = toItems('short', 'r', 4);
    expect(items).toMatchObject({ c0: { r: 'r', s: 'short' }, c1: 0, c2: 0, c3: 0 });
    expect(assemble(items)).toMatchObject({ state: 'ready', text: 'short', chunkCount: 1 });
    expect(chunkSlots({ m: 1, c0: 1, c5: 0, c: 1, cx: 1 })).toBe(6);
    expect(chunkSlots({})).toBe(0);
  });
});
