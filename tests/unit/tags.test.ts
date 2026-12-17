import { describe, expect, it } from 'vitest';
import { parseTagName, splitTypedTags, tagOfWord, tagWords } from '../../src/gallery/tags';

describe('parseTagName (078)', () => {
  it('takes a name as the tag field takes a word: "#" in front dropped, cleaned', () => {
    expect(parseTagName('AI')).toEqual({ ok: true, tag: 'AI' });
    expect(parseTagName('#AI')).toEqual({ ok: true, tag: 'AI' });
    expect(parseTagName('  ##lo-fi​ ')).toEqual({ ok: true, tag: 'lo-fi' });
    expect(parseTagName(' # #재즈')).toEqual({ ok: true, tag: '재즈' });
    expect(parseTagName('C#')).toEqual({ ok: true, tag: 'C#' });
    expect(parseTagName('é')).toEqual({ ok: true, tag: 'é' });
    expect(parseTagName('가'.repeat(25))).toEqual({ ok: true, tag: '가'.repeat(25) });
    expect(parseTagName(`#${'🎵'.repeat(25)}`)).toEqual({ ok: true, tag: '🎵'.repeat(25) });
  });

  it('refuses an empty name', () => {
    for (const text of ['', '   ', '#', '## ', '​', 'ㅤ']) expect(parseTagName(text)).toEqual({ ok: false, reason: 'empty' });
  });

  it('refuses a name with a space or a comma in it, which the tag field would make several tags of', () => {
    for (const text of ['lo fi', '#lo fi', 'lo\tfi', 'lo　fi', 'a,b', 'a，b', 'a、b', 'AI,']) {
      expect(parseTagName(text)).toEqual({ ok: false, reason: 'separator' });
    }
  });

  it('refuses a name longer than 25 characters, counting an emoji as one', () => {
    expect(parseTagName('가'.repeat(26))).toEqual({ ok: false, reason: 'tooLong' });
    expect(parseTagName(`#${'🎵'.repeat(26)}`)).toEqual({ ok: false, reason: 'tooLong' });
  });
});

describe('splitTypedTags', () => {
  it('finishes the words before the last separator, as typed, and keeps the rest typed', () => {
    expect(splitTypedTags('힙합 lo')).toEqual({ words: ['힙합'], rest: 'lo' });
    expect(splitTypedTags('힙합,')).toEqual({ words: ['힙합'], rest: '' });
    expect(splitTypedTags('#a, b c')).toEqual({ words: ['#a', 'b'], rest: 'c' });
  });

  it('leaves text without a separator as it is', () => {
    expect(splitTypedTags('힙합')).toEqual({ words: [], rest: '힙합' });
    expect(splitTypedTags('')).toEqual({ words: [], rest: '' });
  });

  it('finishes nothing when only separators or bare "#" come before the rest', () => {
    expect(splitTypedTags('  , # ,x')).toEqual({ words: [], rest: 'x' });
  });
});

describe('tagWords / tagOfWord', () => {
  it('splits on whitespace and commas, full-width and ideographic ones too: a space makes two tags', () => {
    expect(tagWords('#힙합, lofi   ##재즈').map(tagOfWord)).toEqual(['힙합', 'lofi', '재즈']);
    expect(tagWords('a，b、c\nd\te\u3000f')).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(tagWords('lo fi')).toEqual(['lo', 'fi']);
  });

  it('keeps "#" inside a word, and words joined by - or _', () => {
    expect(tagWords('C# lo-fi k_pop').map(tagOfWord)).toEqual(['C#', 'lo-fi', 'k_pop']);
  });

  it('finds no words in nothing, or in separators and "#" only', () => {
    expect(tagWords('')).toEqual([]);
    expect(tagWords(' , ,, # ,\n')).toEqual([]);
  });

  it('keeps words as typed, long ones too, and drops empty ones', () => {
    const long = 'x'.repeat(30);
    expect(tagWords(`#a ${long}, ## ,b`)).toEqual(['#a', long, 'b']);
  });

  it('drops leading "#" and cleans the word', () => {
    expect(tagOfWord('##힙합')).toBe('힙합');
    expect(tagOfWord('e\u0301')).toBe('\u00e9');
    expect(tagOfWord('#')).toBe('');
  });
});
