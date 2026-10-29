// Draws the extension icons into src/icons/ (npm run icons): an original design, a rounded square
// in a night-blue to violet gradient with four glowing tiles. PNGs are written with node:zlib only.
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

function draw(size, pad = 0) {
  const S = 4; // supersampling
  return png(size, (x, y) => {
    let acc = [0, 0, 0, 0];
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const u = (x + (sx + 0.5) / S) / size, v = (y + (sy + 0.5) / S) / size;
      const k = 128 / (128 - 2 * pad), p = (u * 128 - pad) * k, q = (v * 128 - pad) * k;
      const bg = roundRectCoverage(p, q, 4, 4, 124, 124, 26);
      if (bg <= 0) continue;
      const t = (u + v) / 2;
      let c = [mix(22, 92, t), mix(24, 44, t), mix(72, 140, t)];
      const tiles = [[24, 24], [68, 24], [24, 68], [68, 68]];
      for (const [i, [tx, ty]] of tiles.entries()) {
        const glow = Math.max(0, 1 - Math.hypot(p - (tx + 18), q - (ty + 18)) / 34) * 0.25;
        c = c.map((ch, k) => ch + glow * ([170, 200, 255][k] - ch));
        const cov = roundRectCoverage(p, q, tx, ty, tx + 36, ty + 36, 8);
        if (cov > 0) {
          const tint = [[150, 220, 255], [200, 170, 255], [255, 180, 230], [170, 255, 220]][i];
          const shade = 0.75 + 0.25 * (1 - (q - ty) / 36);
          c = c.map((ch, k) => mix(ch, tint[k] * shade, cov * 0.92));
        }
      }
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
