import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PALETTE_TOKENS, previewsOf, radioStep } from '../../src/gallery/palette';

describe('previewsOf', () => {
  it('shows both themes for 시스템, else the one chosen', () => {
    expect(previewsOf('system')).toEqual(['light', 'dark']);
    expect(previewsOf('light')).toEqual(['light']);
    expect(previewsOf('dark')).toEqual(['dark']);
  });
});

describe('radioStep', () => {
  it('moves round with the arrows, to the ends with Home and End', () => {
    expect(radioStep(3, 0, 'ArrowRight')).toBe(1);
    expect(radioStep(3, 2, 'ArrowRight')).toBe(0);
    expect(radioStep(3, 2, 'ArrowDown')).toBe(0);
    expect(radioStep(3, 0, 'ArrowLeft')).toBe(2);
    expect(radioStep(3, 1, 'ArrowUp')).toBe(0);
    expect(radioStep(3, 1, 'Home')).toBe(0);
    expect(radioStep(3, 1, 'End')).toBe(2);
  });

  it('ignores other keys and an empty row; from no choice, steps from the start', () => {
    expect(radioStep(3, 1, 'Enter')).toBeUndefined();
    expect(radioStep(0, 0, 'ArrowRight')).toBeUndefined();
    expect(radioStep(3, -1, 'ArrowRight')).toBe(0);
  });
});

describe('PALETTE_TOKENS', () => {
  it('are tokens both themes define, and the previews take both themes’ tokens', () => {
    const css = readFileSync(new URL('../../src/gallery/gallery.css', import.meta.url), 'utf8');
    const light = css.slice(css.indexOf(":root,\n.palette-scope[data-preview='light']"), css.indexOf(":root[data-theme='dark']"));
    const dark = css.slice(css.indexOf(":root[data-theme='dark'],\n.palette-scope[data-preview='dark']"));
    expect(light).not.toBe('');
    expect(dark.startsWith(":root[data-theme='dark'],\n.palette-scope[data-preview='dark']")).toBe(true);
    for (const { token } of PALETTE_TOKENS) {
      expect(light).toContain(`${token}:`);
      expect(dark.slice(0, dark.indexOf('}'))).toContain(`${token}:`);
    }
  });
});
