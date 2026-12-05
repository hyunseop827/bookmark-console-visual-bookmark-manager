import { describe, expect, it } from 'vitest';
import { isCapturable } from '../../src/background/capture';

describe('isCapturable', () => {
  it('takes web pages only', () => {
    for (const url of ['https://a.example/', 'http://a.example/x?y=1#z', 'HTTPS://A.EXAMPLE']) expect(isCapturable(url)).toBe(true);
    for (const url of [undefined, '', 'chrome://settings', 'chrome-extension://abc/gallery/index.html', 'file:///tmp/a.html', 'about:blank', 'not a url', 'javascript:alert(1)']) {
      expect(isCapturable(url)).toBe(false);
    }
  });
});
