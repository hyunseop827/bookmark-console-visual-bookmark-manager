// Punycode decoding (RFC 3492) so internationalized host names show as people wrote them,
// e.g. "xn--3e0b707e.kr" → "한국.kr". Browsers have no built-in API for this.

const BASE = 36;
const T_MIN = 1;
const T_MAX = 26;
const SKEW = 38;
const DAMP = 700;
const INITIAL_BIAS = 72;
const INITIAL_N = 128;
const MAX_CODE_POINT = 0x10ffff;

function adapt(delta: number, numPoints: number, firstTime: boolean): number {
  let d = firstTime ? Math.floor(delta / DAMP) : delta >> 1;
  d += Math.floor(d / numPoints);
  let k = 0;
  while (d > ((BASE - T_MIN) * T_MAX) >> 1) {
    d = Math.floor(d / (BASE - T_MIN));
    k += BASE;
  }
  return k + Math.floor(((BASE - T_MIN + 1) * d) / (d + SKEW));
}

function digitOf(code: number): number {
  if (code >= 0x30 && code <= 0x39) return code - 22; // 0-9 → 26-35
  if (code >= 0x41 && code <= 0x5a) return code - 0x41; // A-Z → 0-25
  if (code >= 0x61 && code <= 0x7a) return code - 0x61; // a-z → 0-25
  return BASE;
}

/** Decodes one Punycode label (without the "xn--" prefix). Throws on malformed input. */
export function decodePunycodeLabel(input: string): string {
  const output: number[] = [];
  const basicEnd = Math.max(input.lastIndexOf('-'), 0);
  for (let j = 0; j < basicEnd; j += 1) {
    const code = input.charCodeAt(j);
    if (code >= 0x80) throw new Error('non-basic code point');
    output.push(code);
  }

  let n = INITIAL_N;
  let bias = INITIAL_BIAS;
  let i = 0;
  for (let index = basicEnd > 0 ? basicEnd + 1 : 0; index < input.length; ) {
    const oldI = i;
    let weight = 1;
    for (let k = BASE; ; k += BASE) {
      if (index >= input.length) throw new Error('truncated input');
      const digit = digitOf(input.charCodeAt(index));
      index += 1;
      if (digit >= BASE) throw new Error('invalid digit');
      i += digit * weight;
      const t = k <= bias ? T_MIN : k >= bias + T_MAX ? T_MAX : k - bias;
      if (digit < t) break;
      weight *= BASE - t;
      if (i > Number.MAX_SAFE_INTEGER || weight > Number.MAX_SAFE_INTEGER) throw new Error('overflow');
    }
    bias = adapt(i - oldI, output.length + 1, oldI === 0);
    n += Math.floor(i / (output.length + 1));
    if (n > MAX_CODE_POINT) throw new Error('overflow');
    i %= output.length + 1;
    output.splice(i, 0, n);
    i += 1;
  }
  return String.fromCodePoint(...output);
}

/** Characters a host label must not show: controls, surrogates, unassigned, private use, spaces, invisibles. */
const UNSHOWABLE = /[\p{Cc}\p{Cs}\p{Cn}\p{Co}\p{Z}\p{Default_Ignorable_Code_Point}]/u;

/**
 * Scripts with letters that look like Latin ones (а/a, ο/o, ...). Labels using them stay in
 * Punycode so a look-alike such as "аpple.com" cannot pass for the real site.
 */
const LATIN_LOOKALIKE_SCRIPTS = /[\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Armenian}\p{Script=Cherokee}]/u;

/** True when a decoded label is safe and meaningful to show instead of its "xn--" form. */
function isShowableLabel(decoded: string): boolean {
  return (
    /[^\x00-\x7f]/.test(decoded) && // an A-label must decode to something non-ASCII
    !UNSHOWABLE.test(decoded) &&
    !LATIN_LOOKALIKE_SCRIPTS.test(decoded)
  );
}

/**
 * Shows each "xn--" label of a host name in Unicode. Labels that fail to decode, decode to
 * characters that cannot be shown, or use Latin look-alike scripts are left as they are.
 */
export function hostToUnicode(host: string): string {
  return host
    .split('.')
    .map((label) => {
      if (!/^xn--/i.test(label)) return label;
      try {
        const decoded = decodePunycodeLabel(label.slice(4).toLowerCase());
        return isShowableLabel(decoded) ? decoded : label;
      } catch {
        return label;
      }
    })
    .join('.');
}
