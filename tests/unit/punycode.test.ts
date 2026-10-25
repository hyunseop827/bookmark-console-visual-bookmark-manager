import { describe, expect, it } from 'vitest';
import { decodePunycodeLabel, hostToUnicode } from '../../src/gallery/punycode';

describe('decodePunycodeLabel', () => {
  it('decodes RFC 3492 style labels', () => {
    expect(decodePunycodeLabel('3e0b707e')).toBe('한국');
    expect(decodePunycodeLabel('bcher-kva')).toBe('bücher');
    expect(decodePunycodeLabel('mnchen-3ya')).toBe('münchen');
    expect(decodePunycodeLabel('wgv71a119e')).toBe('日本語');
    // RFC 3492 7.1 sample (L): Japanese with basic code points.
    expect(decodePunycodeLabel('3B-ww4c5e180e575a65lsy2b')).toBe('3年B組金八先生');
  });

  it('throws on malformed input', () => {
    expect(() => decodePunycodeLabel('a-')).not.toThrow();
    expect(() => decodePunycodeLabel('!!!')).toThrow();
    expect(() => decodePunycodeLabel('9')).toThrow();
    expect(() => decodePunycodeLabel('99999999999999999999a')).toThrow(); // overflow
  });
});

describe('hostToUnicode', () => {
  it('decodes only xn-- labels and keeps the rest', () => {
    expect(hostToUnicode('xn--3e0b707e.kr')).toBe('한국.kr');
    expect(hostToUnicode('www.XN--3E0B707E.kr')).toBe('www.한국.kr');
    expect(hostToUnicode('example.com')).toBe('example.com');
    expect(hostToUnicode('')).toBe('');
  });

  it('leaves labels that fail to decode unchanged', () => {
    expect(hostToUnicode('xn--!!!.com')).toBe('xn--!!!.com');
  });

  it('leaves labels that decode to control, ASCII-only or invisible text unchanged', () => {
    expect(hostToUnicode('xn--a.com')).toBe('xn--a.com'); // U+0080
    expect(hostToUnicode('xn--ww-.com')).toBe('xn--ww-.com'); // ASCII only
  });

  it('keeps Latin look-alike scripts in Punycode', () => {
    expect(hostToUnicode('xn--pple-43d.com')).toBe('xn--pple-43d.com'); // Cyrillic а + pple
    expect(hostToUnicode('xn--80ak6aa92e.com')).toBe('xn--80ak6aa92e.com'); // all-Cyrillic "аррӏе"
    expect(hostToUnicode('xn--mxahbxey0c.gr')).toBe('xn--mxahbxey0c.gr'); // Greek
    expect(hostToUnicode('xn--bcher-kva.de')).toBe('bücher.de'); // Latin with diacritics is fine
  });
});
