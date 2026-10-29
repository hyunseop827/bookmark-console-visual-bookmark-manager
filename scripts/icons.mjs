// Draws the extension icons into src/icons/ (npm run icons): an original design, a night-blue
// rounded square with a light ribbon and a row of tiles, the first in a white focus ring. PNGs are
// written with node:zlib only.
// The 128 px icon keeps a transparent margin, as the Chrome Web Store asks; smaller ones fill.
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a;
    }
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

const mix = (a, b, t) => a + (b - a) * t;
function roundRectCoverage(px, py, x0, y0, x1, y1, r) {
  const cx = Math.min(Math.max(px, x0 + r), x1 - r);
  const cy = Math.min(Math.max(py, y0 + r), y1 - r);
  const d = Math.hypot(px - cx, py - cy) - r;
  return Math.min(1, Math.max(0, 0.5 - d));
}

/** Coverage of the band around a curve y = f(x), `half` wide on each side. */
function bandCoverage(py, center, half) {
  return Math.min(1, Math.max(0, half + 0.5 - Math.abs(py - center)));
}

/** Paints `color` over `c` with opacity `a`. */
const over = (c, color, a) => c.map((ch, k) => mix(ch, color[k], a));

/**
 * The icon in a 128-unit square: a night-blue panel with a light ribbon, a row of tiles, and the
 * first tile picked out by a white focus ring, as on a console's home screen. Small sizes leave out
 * the ribbon and the second tile, which would only blur.
 */
function draw(size, pad = 0) {
  const S = 4; // supersampling
  const small = size <= 32;
  return png(size, (x, y) => {
    let acc = [0, 0, 0, 0];
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const u = (x + (sx + 0.5) / S) / size, v = (y + (sy + 0.5) / S) / size;
      const k = 128 / (128 - 2 * pad), p = (u * 128 - pad) * k, q = (v * 128 - pad) * k;
      // Anti-aliasing widths are in 128-unit coordinates, scaled to about one pixel.
      const px = 128 / size;
      const cover = (x0, y0, x1, y1, r) => roundRectCoverage(p / px, q / px, x0 / px, y0 / px, x1 / px, y1 / px, r / px);
      const bg = cover(4, 4, 124, 124, 28);
      if (bg <= 0) continue;
      let c = [mix(40, 10, v), mix(54, 16, v), mix(128, 52, v)];
      c = over(c, [90, 140, 255], Math.max(0, 1 - Math.hypot(p - 28, q - 18) / 80) * 0.45);
      c = over(c, [150, 90, 230], Math.max(0, 1 - Math.hypot(p - 112, q - 120) / 70) * 0.35);
      if (!small) {
        const wave = 96 + 7 * Math.sin((p / 128) * Math.PI * 2 + 0.6);
        c = over(c, [200, 225, 255], bandCoverage(q / px, wave / px, 1.1 / px) * 0.55);
        const wave2 = 104 + 5 * Math.sin((p / 128) * Math.PI * 2 + 1.8);
        c = over(c, [200, 225, 255], bandCoverage(q / px, wave2 / px, 0.8 / px) * 0.3);
        // The next tiles in the row, fading out.
        c = over(c, [255, 255, 255], cover(92, 40, 128, 76, 9) * 0.22);
      }
      const [x0, y0, x1, y1] = small ? [22, 28, 106, 92] : [24, 34, 82, 80];
      const ring = small ? 7 : 4;
      const tileCover = cover(x0, y0, x1, y1, small ? 14 : 10);
      const ringCover = cover(x0 - ring, y0 - ring, x1 + ring, y1 + ring, (small ? 14 : 10) + ring) - tileCover;
      const t = Math.min(1, Math.max(0, (q - y0) / (y1 - y0)));
      c = over(c, [255, 255, 255], Math.max(0, ringCover));
      c = over(c, [mix(150, 70, t), mix(215, 120, t), 255], tileCover);
      // A soft highlight on the tile's top half.
      c = over(c, [255, 255, 255], tileCover * Math.max(0, 0.5 - t) * 0.5);
      acc = [acc[0] + c[0] * bg, acc[1] + c[1] * bg, acc[2] + c[2] * bg, acc[3] + bg];
    }
    const a = acc[3] / (S * S);
    if (a === 0) return [0, 0, 0, 0];
    return [acc[0] / acc[3], acc[1] / acc[3], acc[2] / acc[3], a * 255].map((n) => Math.round(Math.min(255, Math.max(0, n))));
  });
}

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'icons');
mkdirSync(out, { recursive: true });
for (const size of [16, 32, 48, 128]) writeFileSync(path.join(out, `icon-${size}.png`), draw(size, size === 128 ? 12 : 0));
console.log(`drew ${path.relative(process.cwd(), out)}/`);
