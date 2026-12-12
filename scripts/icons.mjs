// Draws the extension's PNG icons into src/icons/ (npm run icons) from its drawings there (071):
// icon.svg, the 바다 icon, for 48 and 128 px, and icon-small.svg, the same made to read at 16 px,
// for 16 and 32 px (the toolbar and the tab show them 16 px across). Playwright's Chromium (as for
// the browser tests and the screenshots) paints each drawing on a canvas of its size; the pixels are
// written as 8-bit RGBA PNG with node:zlib. The 128 px icon has 96 px of drawing in a transparent
// margin of 16 px, as the Chrome Web Store asks; the others fill their square. All four are drawn
// before any is written: a drawing that is missing or cannot be drawn (not an SVG) ends it with an
// error naming it, and the PNGs stay as they were.
import { chromium } from '@playwright/test';
import { deflateSync, crc32 } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ICONS = [
  { size: 16, drawing: 'icon-small.svg', margin: 0 },
  { size: 32, drawing: 'icon-small.svg', margin: 0 },
  { size: 48, drawing: 'icon.svg', margin: 0 },
  { size: 128, drawing: 'icon.svg', margin: 16 },
];

/** An 8-bit RGBA PNG of `size` by `size` pixels from their RGBA values, row by row. */
function png(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    raw.set(rgba.slice(y * size * 4, (y + 1) * size * 4), y * (size * 4 + 1) + 1);
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'icons');
const drawn = [];
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const { size, drawing, margin } of ICONS) {
    try {
      const svg = readFileSync(path.join(dir, drawing), 'utf8');
      const rgba = await page.evaluate(async ({ svg, size, margin }) => {
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');
        context.drawImage(image, margin, margin, size - 2 * margin, size - 2 * margin);
        return [...context.getImageData(0, 0, size, size).data];
      }, { svg, size, margin });
      drawn.push([`icon-${size}.png`, png(size, Uint8Array.from(rgba))]);
    } catch (error) {
      throw new Error(`could not draw src/icons/${drawing} at ${size} px: ${error.message}`, { cause: error });
    }
  }
} finally {
  await browser.close();
}
for (const [file, data] of drawn) writeFileSync(path.join(dir, file), data);
console.log(`drew ${path.relative(process.cwd(), dir)}/icon-{16,32,48,128}.png`);
