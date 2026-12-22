import { describe, expect, it } from 'vitest';
import { QUOTA_BYTES } from '../../src/storage/codec';
import { MAX_ITEMS } from '../../src/storage/codec';
import { TAG_ITEMS_RESERVED } from '../../src/storage/quota';
import {
  MAX_THUMBNAIL_TEXT,
  MAX_THUMBNAIL_URL_LENGTH,
  ThumbnailQuotaError,
  ThumbnailStore,
  normalizeLook,
  normalizeThumbnailText,
  normalizeThumbnailUrl,
  textCharacters,
  type ThumbnailArea,
} from '../../src/storage/thumbnail-store';

function fakeArea(initial: Record<string, unknown> = {}, used = 0) {
  const data: Record<string, unknown> = { ...initial };
  let listener: ((changes: Record<string, chrome.storage.StorageChange>) => void) | undefined;
  const writes: string[] = [];
  const bytes = (keys?: string | string[] | null) =>
    (keys == null ? Object.keys(data) : [keys].flat())
      .filter((key) => key in data)
      .reduce((sum, key) => sum + key.length + JSON.stringify(data[key]).length, keys == null ? used : 0);
  const area: ThumbnailArea = {
    get: async () => ({ ...data }),
    set: async (items) => {
      writes.push(...Object.keys(items));
      const changes = Object.fromEntries(Object.entries(items).map(([key, value]) => [key, { oldValue: data[key], newValue: value }]));
      Object.assign(data, items);
      listener?.(changes);
    },
    remove: async (keys) => {
      const names = [keys].flat();
      writes.push(`-${names.join(',')}`);
      const changes = Object.fromEntries(names.map((key) => [key, { oldValue: data[key] }]));
      for (const key of names) delete data[key];
      listener?.(changes);
    },
    getBytesInUse: async (keys) => bytes(keys),
    onChanged: { addListener: (callback) => void (listener = callback) },
  };
  return { area, data, writes, change: (changes: Record<string, chrome.storage.StorageChange>) => listener?.(changes) };
}

describe('normalizeThumbnailUrl', () => {
  it('keeps http and https addresses, trimmed and normalized', () => {
    expect(normalizeThumbnailUrl('  https://img.example/a b.png ')).toEqual({ ok: true, url: 'https://img.example/a%20b.png' });
    expect(normalizeThumbnailUrl('HTTP://IMG.example')).toEqual({ ok: true, url: 'http://img.example/' });
  });

  it('refuses empty values, other schemes, relative addresses and text', () => {
    expect(normalizeThumbnailUrl('   ')).toEqual({ ok: false, message: '이미지 주소를 넣어 주세요.' });
    for (const value of ['ftp://img.example/a.png', 'javascript:alert(1)', 'data:image/png;base64,AAAA', '/a.png', 'img.example/a.png', '그림']) {
      expect(normalizeThumbnailUrl(value)).toEqual({ ok: false, message: 'http:// 또는 https:// 이미지 주소를 넣어 주세요.' });
    }
  });

  it('takes up to 1,000 characters', () => {
    const base = 'https://img.example/';
    expect(normalizeThumbnailUrl(base + 'a'.repeat(MAX_THUMBNAIL_URL_LENGTH - base.length)).ok).toBe(true);
    expect(normalizeThumbnailUrl(base + 'a'.repeat(MAX_THUMBNAIL_URL_LENGTH - base.length + 1))).toEqual({
      ok: false,
      message: '주소가 너무 깁니다(1,000자까지).',
    });
  });

  it('counts the normalized address: letters outside ASCII take their percent-encoded length', () => {
    const base = 'https://img.example/';
    // Each 가 becomes %EA%B0%80 (9 characters).
    const fits = Math.floor((MAX_THUMBNAIL_URL_LENGTH - base.length) / 9);
    const ok = normalizeThumbnailUrl(base + '가'.repeat(fits));
    expect(ok.ok && ok.url.length).toBe(base.length + fits * 9);
    expect(normalizeThumbnailUrl(base + '가'.repeat(fits + 1))).toEqual({ ok: false, message: '주소가 너무 깁니다(1,000자까지).' });
    expect(normalizeThumbnailUrl(base + '가'.repeat(980))).toEqual({ ok: false, message: '주소가 너무 깁니다(1,000자까지).' });
  });

  it('takes typed addresses longer than 1,000 characters that normalize to 1,000 or fewer', () => {
    const port = normalizeThumbnailUrl(`https://img.example:443/${'a'.repeat(1001 - 'https://img.example:443/'.length)}`);
    expect(port.ok && port.url.length).toBe(997);
    const dots = normalizeThumbnailUrl(`https://img.example/${'./'.repeat(540)}a.png`);
    expect(dots).toEqual({ ok: true, url: 'https://img.example/a.png' });
    // Text far too long to be an address is refused without parsing it.
    expect(normalizeThumbnailUrl(`https://img.example/${'./'.repeat(20_000)}`)).toEqual({ ok: false, message: '주소가 너무 깁니다(1,000자까지).' });
  });
});

describe('ThumbnailStore', () => {
  it('reads th.* items, ignoring the tag document and other values', async () => {
    const { area } = fakeArea({ 'th.AAAAAAAA': 'https://a.example/', 'th.BBBBBBBB': 3, m: { v: 1 }, c0: { s: '' } });
    const store = await ThumbnailStore.open(area);
    expect(store.get('AAAAAAAA')).toBe('https://a.example/');
    expect(store.get('BBBBBBBB')).toBeUndefined();
  });

  it('takes only stored addresses that pass the typed check, when opening and from another PC', async () => {
    const bad = ['javascript:alert(1)', 'data:image/png;base64,AA', 'chrome-extension://x/a.png', '/a.png', `https://a.example/${'a'.repeat(MAX_THUMBNAIL_URL_LENGTH)}`];
    const initial = Object.fromEntries(bad.map((value, i) => [`th.BAD0000${i}`, value]));
    const { area, change } = fakeArea({ ...initial, 'th.GOOD0001': 'http://192.168.0.1/a.png' });
    const store = await ThumbnailStore.open(area);
    bad.forEach((_, i) => expect(store.get(`BAD0000${i}`)).toBeUndefined());
    expect(store.get('GOOD0001')).toBe('http://192.168.0.1/a.png');
    const heard: string[][] = [];
    store.onChange((keys) => heard.push(keys));
    change({ 'th.GOOD0001': { oldValue: 'http://192.168.0.1/a.png', newValue: 'javascript:alert(1)' }, 'th.NEW00001': { newValue: 'data:,x' } });
    expect(store.get('GOOD0001')).toBeUndefined();
    expect(store.get('NEW00001')).toBeUndefined();
    expect(heard).toEqual([['GOOD0001']]);
  });

  it('clears every address and look in one write, values it cannot read too, and tells listeners once (066)', async () => {
    const { area, data, writes } = fakeArea({ 'th.AAAAAAAA': 'https://a.example/', 'th.BBBBBBBB': { t: '가' }, 'th.CCCCCCCC': 3, m: { v: 1 } });
    const store = await ThumbnailStore.open(area);
    const seen: string[][] = [];
    store.onChange((keys) => seen.push(keys));
    await store.clear();
    expect(Object.keys(data)).toEqual(['m']);
    expect(writes).toEqual(['-th.AAAAAAAA,th.BBBBBBBB,th.CCCCCCCC']);
    expect(store.get('AAAAAAAA')).toBeUndefined();
    expect(store.getLook('BBBBBBBB')).toBeUndefined();
    expect(seen).toEqual([['AAAAAAAA', 'BBBBBBBB']]);
    await store.clear();
    expect(writes).toHaveLength(1);
  });

  it('forgets the bookmarks named, in one write, and leaves the others (080)', async () => {
    const { area, data, writes } = fakeArea({ 'th.AAAAAAAA': 'https://a.example/', 'th.BBBBBBBB': { t: '가' }, 'th.CCCCCCCC': 'https://c.example/', m: { v: 1 } });
    const store = await ThumbnailStore.open(area);
    expect(store.keys()).toEqual(['AAAAAAAA', 'BBBBBBBB', 'CCCCCCCC']);
    const seen: string[][] = [];
    store.onChange((keys) => seen.push(keys));
    await store.forget(['AAAAAAAA', 'BBBBBBBB']);
    expect(writes).toEqual(['-th.AAAAAAAA,th.BBBBBBBB']);
    expect(Object.keys(data)).toEqual(['th.CCCCCCCC', 'm']);
    expect(store.keys()).toEqual(['CCCCCCCC']);
    expect(seen).toEqual([['AAAAAAAA', 'BBBBBBBB']]);
    await store.forget([]);
    expect(writes).toHaveLength(1);
    // Refused: kept, as they were.
    area.remove = async () => Promise.reject(new Error('no'));
    await expect(store.forget(['CCCCCCCC'])).rejects.toThrow('no');
    expect(store.get('CCCCCCCC')).toBe('https://c.example/');
  });

  it('writes a change at once as its own item, removes it with undefined, and tells listeners once', async () => {
    const { area, data, writes } = fakeArea();
    const store = await ThumbnailStore.open(area);
    const heard: string[][] = [];
    store.onChange((keys) => heard.push(keys));
    await store.set('AAAAAAAA', 'https://a.example/');
    expect(data).toEqual({ 'th.AAAAAAAA': 'https://a.example/' });
    await store.set('AAAAAAAA', 'https://a.example/');
    await store.set('AAAAAAAA', undefined);
    expect(data).toEqual({});
    expect(writes).toEqual(['th.AAAAAAAA', '-th.AAAAAAAA']);
    expect(heard).toEqual([['AAAAAAAA'], ['AAAAAAAA']]);
  });

  it('takes changes from another PC', async () => {
    const { area, change } = fakeArea({ 'th.AAAAAAAA': 'https://old.example/' });
    const store = await ThumbnailStore.open(area);
    const heard: string[][] = [];
    store.onChange((keys) => heard.push(keys));
    change({
      'th.AAAAAAAA': { oldValue: 'https://old.example/' },
      'th.BBBBBBBB': { newValue: 'https://b.example/' },
      c0: { newValue: { r: 'x', s: '' } },
    });
    expect(store.get('AAAAAAAA')).toBeUndefined();
    expect(store.get('BBBBBBBB')).toBe('https://b.example/');
    expect(heard).toEqual([['AAAAAAAA', 'BBBBBBBB']]);
  });

  it('refuses an address that does not fit in the sync quota, keeping the old one', async () => {
    const { area, data } = fakeArea({ 'th.AAAAAAAA': 'https://a.example/' }, QUOTA_BYTES - 40);
    const store = await ThumbnailStore.open(area);
    await expect(store.set('AAAAAAAA', 'https://a-much-longer-address.example/image.png')).rejects.toBeInstanceOf(ThumbnailQuotaError);
    expect(store.get('AAAAAAAA')).toBe('https://a.example/');
    expect(data['th.AAAAAAAA']).toBe('https://a.example/');
  });

  it('keeps the old address when the write fails', async () => {
    const { area } = fakeArea({ 'th.AAAAAAAA': 'https://a.example/' });
    const store = await ThumbnailStore.open(area);
    area.set = async () => {
      throw new Error('MAX_WRITE_OPERATIONS_PER_MINUTE');
    };
    await expect(store.set('AAAAAAAA', 'https://b.example/')).rejects.toThrow('MAX_WRITE_OPERATIONS_PER_MINUTE');
    expect(store.get('AAAAAAAA')).toBe('https://a.example/');
  });

  it('refuses an item larger than storage.sync takes per item', async () => {
    const { area } = fakeArea();
    const store = await ThumbnailStore.open(area);
    await expect(store.set('AAAAAAAA', `https://img.example/${'a'.repeat(9000)}`)).rejects.toBeInstanceOf(ThumbnailQuotaError);
  });

  it('keeps items free for the tag document: a new address is refused near the item limit, a changed one is not', async () => {
    const filler = Object.fromEntries(Array.from({ length: MAX_ITEMS - TAG_ITEMS_RESERVED - 1 }, (_, i) => [`th.${String(i).padStart(8, '0')}`, 'u']));
    const { area } = fakeArea(filler);
    const store = await ThumbnailStore.open(area);
    await store.set('NEWKEY01', 'https://a.example/');
    await expect(store.set('NEWKEY02', 'https://b.example/')).rejects.toBeInstanceOf(ThumbnailQuotaError);
    await store.set('NEWKEY01', 'https://c.example/');
    expect(store.get('NEWKEY01')).toBe('https://c.example/');
    expect(store.get('NEWKEY02')).toBeUndefined();
  });
});

describe('thumbnail text and looks (063)', () => {
  it('keeps text on one line, trimmed, up to 12 characters as they show', () => {
    expect(MAX_THUMBNAIL_TEXT).toBe(12);
    expect(normalizeThumbnailText('  공부  ')).toBe('공부');
    expect(normalizeThumbnailText('할\n일\t\t목록')).toBe('할 일 목록');
    expect(normalizeThumbnailText('a\u0000b\u0007c')).toBe('abc');
    expect(normalizeThumbnailText('a \u0001 b')).toBe('a b');
    expect(normalizeThumbnailText('a\u0085 \u0007\n b')).toBe('a b');
    expect(normalizeThumbnailText('가나다라마바사아자차카타파하')).toBe('가나다라마바사아자차카타');
    // An emoji with its skin tone, or a flag, is one character.
    expect(textCharacters('👍🏽🇰🇷a')).toEqual(['👍🏽', '🇰🇷', 'a']);
    expect(normalizeThumbnailText('👍🏽'.repeat(13))).toBe('👍🏽'.repeat(12));
    // Cut after a space: no blank left at the end.
    expect(normalizeThumbnailText('abcdefghijk lmn')).toBe('abcdefghijk');
    expect(normalizeThumbnailText('   ')).toBe('');
  });

  it('checks a look: its text normalized, a known color, else nothing', () => {
    expect(normalizeLook({ text: ' 메모 ', color: 'green' })).toEqual({ text: '메모', color: 'green' });
    expect(normalizeLook({ text: '메모' })).toEqual({ text: '메모' });
    expect(normalizeLook({ color: 'blue' })).toEqual({ color: 'blue' });
    expect(normalizeLook({ text: '  ' })).toBeUndefined();
    expect(normalizeLook({ text: 'x', color: 'magenta' as never })).toEqual({ text: 'x' });
    expect(normalizeLook({})).toBeUndefined();
  });
});

describe('ThumbnailStore looks (063)', () => {
  it('reads { t, c } items as looks, beside addresses; other shapes are taken as nothing and left as they are', async () => {
    const initial = {
      'th.LOOK0001': { t: '공부', c: 'green' },
      'th.LOOK0002': { c: 'blue' },
      'th.LOOK0003': { t: '  할 일  ', c: 'magenta' },
      'th.LOOK0004': { t: '가나다라마바사아자차카타파', future: true },
      'th.URL00001': 'https://a.example/',
      'th.ODD00001': { t: 5, c: 'magenta' },
      'th.ODD00002': ['공부'],
      'th.ODD00003': { s: 'circle' },
      'th.ODD00004': null,
      'th.ODD00005': { t: '   ' },
    };
    const { area, data, writes } = fakeArea(initial);
    const store = await ThumbnailStore.open(area);
    expect(store.getLook('LOOK0001')).toEqual({ text: '공부', color: 'green' });
    expect(store.getLook('LOOK0002')).toEqual({ color: 'blue' });
    expect(store.getLook('LOOK0003')).toEqual({ text: '할 일' });
    expect(store.getLook('LOOK0004')).toEqual({ text: '가나다라마바사아자차카타' });
    expect(store.get('LOOK0001')).toBeUndefined();
    expect(store.get('URL00001')).toBe('https://a.example/');
    expect(store.getLook('URL00001')).toBeUndefined();
    for (const key of ['ODD00001', 'ODD00002', 'ODD00003', 'ODD00004', 'ODD00005']) {
      expect(store.get(key)).toBeUndefined();
      expect(store.getLook(key)).toBeUndefined();
    }
    expect(writes).toEqual([]);
    expect(data).toEqual(initial);
  });

  it('writes a look as { t, c } with only what it has, in the address’s place, and an address in the look’s', async () => {
    const { area, data, writes } = fakeArea({ 'th.AAAAAAAA': 'https://a.example/' });
    const store = await ThumbnailStore.open(area);
    const heard: string[][] = [];
    store.onChange((keys) => heard.push(keys));
    await store.setLook('AAAAAAAA', { text: ' 공부 ', color: 'green' });
    expect(data).toEqual({ 'th.AAAAAAAA': { t: '공부', c: 'green' } });
    expect(store.get('AAAAAAAA')).toBeUndefined();
    expect(store.getLook('AAAAAAAA')).toEqual({ text: '공부', color: 'green' });
    // The same look again: nothing written.
    await store.setLook('AAAAAAAA', { text: '공부', color: 'green' });
    await store.setLook('AAAAAAAA', { color: 'red' });
    expect(data).toEqual({ 'th.AAAAAAAA': { c: 'red' } });
    await store.set('AAAAAAAA', 'https://b.example/');
    expect(data).toEqual({ 'th.AAAAAAAA': 'https://b.example/' });
    expect(store.getLook('AAAAAAAA')).toBeUndefined();
    expect(writes).toEqual(['th.AAAAAAAA', 'th.AAAAAAAA', 'th.AAAAAAAA']);
    expect(heard).toEqual([['AAAAAAAA'], ['AAAAAAAA'], ['AAAAAAAA']]);
  });

  it('removes a look by undefined or a look with nothing left, leaving an address; set(undefined) removes either', async () => {
    const { area, data } = fakeArea({ 'th.AAAAAAAA': { t: '글' }, 'th.BBBBBBBB': 'https://b.example/', 'th.CCCCCCCC': { c: 'pink' } });
    const store = await ThumbnailStore.open(area);
    await store.setLook('AAAAAAAA', { text: '   ' });
    await store.setLook('BBBBBBBB', undefined);
    await store.set('CCCCCCCC', undefined);
    expect(data).toEqual({ 'th.BBBBBBBB': 'https://b.example/' });
    expect(store.getLook('AAAAAAAA')).toBeUndefined();
    expect(store.get('BBBBBBBB')).toBe('https://b.example/');
  });

  it('takes looks from another PC, telling listeners of real changes only', async () => {
    const { area, change } = fakeArea({ 'th.AAAAAAAA': { t: '공부' } });
    const store = await ThumbnailStore.open(area);
    const heard: string[][] = [];
    store.onChange((keys) => heard.push(keys));
    change({
      'th.AAAAAAAA': { oldValue: { t: '공부' }, newValue: { t: '공부' } },
      'th.BBBBBBBB': { newValue: { t: '새', c: 'teal' } },
      'th.CCCCCCCC': { newValue: { c: 'magenta' } },
    });
    expect(heard).toEqual([['BBBBBBBB']]);
    expect(store.getLook('BBBBBBBB')).toEqual({ text: '새', color: 'teal' });
    change({ 'th.AAAAAAAA': { oldValue: { t: '공부' }, newValue: 'https://a.example/' } });
    expect(store.get('AAAAAAAA')).toBe('https://a.example/');
    expect(store.getLook('AAAAAAAA')).toBeUndefined();
    change({ 'th.BBBBBBBB': { oldValue: { t: '새', c: 'teal' }, newValue: { t: '새', c: 'blue' } } });
    expect(heard).toEqual([['BBBBBBBB'], ['AAAAAAAA'], ['BBBBBBBB']]);
  });

  it('checks a look against the sync quota like an address, keeping the old choice', async () => {
    const { area, data } = fakeArea({ 'th.AAAAAAAA': 'https://a.example/' }, QUOTA_BYTES - 30);
    const store = await ThumbnailStore.open(area);
    await expect(store.setLook('AAAAAAAA', { text: '가나다라마바사아자차카타', color: 'green' })).rejects.toBeInstanceOf(ThumbnailQuotaError);
    expect(store.get('AAAAAAAA')).toBe('https://a.example/');
    expect(data['th.AAAAAAAA']).toBe('https://a.example/');
    const filler = Object.fromEntries(Array.from({ length: MAX_ITEMS - TAG_ITEMS_RESERVED }, (_, i) => [`th.${String(i).padStart(8, '0')}`, 'u']));
    const full = await ThumbnailStore.open(fakeArea(filler).area);
    await expect(full.setLook('NEWKEY01', { text: '새' })).rejects.toBeInstanceOf(ThumbnailQuotaError);
  });

  it('keeps the old look when the write fails', async () => {
    const { area } = fakeArea({ 'th.AAAAAAAA': { t: '옛' } });
    const store = await ThumbnailStore.open(area);
    area.set = async () => {
      throw new Error('MAX_WRITE_OPERATIONS_PER_MINUTE');
    };
    await expect(store.setLook('AAAAAAAA', { text: '새' })).rejects.toThrow('MAX_WRITE_OPERATIONS_PER_MINUTE');
    expect(store.getLook('AAAAAAAA')).toEqual({ text: '옛' });
  });
});
