import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inflateRawSync, inflateSync } from 'node:zlib';
import { afterAll, describe, expect, it } from 'vitest';

const temp = mkdtempSync(path.join(os.tmpdir(), 'release-test-'));
afterAll(() => rmSync(temp, { recursive: true, force: true }));

/** Every file of the release build, so of the store's zip (079). What joins or leaves the extension changes this list too. */
const SHIPPED = [
  '_locales/en/messages.json',
  '_locales/ko/messages.json',
  'background.js',
  'gallery/backdrops/aurora.svg',
  'gallery/backdrops/dusk.svg',
  'gallery/backdrops/mist.svg',
  'gallery/backdrops/nebula.svg',
  'gallery/backdrops/ocean.svg',
  'gallery/gallery.css',
  'gallery/gallery.js',
  'gallery/index.html',
  'gallery/quick-add.html',
  'gallery/quick-add.js',
  'gallery/theme-boot.js',
  'icons/icon-128.png',
  'icons/icon-16.png',
  'icons/icon-32.png',
  'icons/icon-48.png',
  'icons/icon.svg',
  'manifest.json',
];

function files(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
    .sort();
}

/** The pixels of a PNG icon as scripts/icons.mjs writes it (8-bit RGBA, one IDAT, rows unfiltered). */
function pixels(file: string): (x: number, y: number) => number[] {
  const png = readFileSync(file);
  const size = png.readUInt32BE(16);
  const idat = png.indexOf('IDAT');
  const raw = inflateSync(png.subarray(idat + 4, idat + 4 + png.readUInt32BE(idat - 4)));
  const row = size * 4 + 1;
  expect(raw.length).toBe(row * size);
  for (let y = 0; y < size; y += 1) expect(raw[y * row]).toBe(0);
  return (x, y) => [...raw.subarray(y * row + 1 + x * 4, y * row + 5 + x * 4)];
}

/** The entries of a zip, read from its central directory: name to contents. */
function unzip(zip: Buffer): Map<string, Buffer> {
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const count = zip.readUInt16LE(end + 10);
  let at = zip.readUInt32LE(end + 16);
  const entries = new Map<string, Buffer>();
  for (let i = 0; i < count; i += 1) {
    expect(zip.readUInt32LE(at)).toBe(0x02014b50);
    const method = zip.readUInt16LE(at + 10);
    const packedSize = zip.readUInt32LE(at + 20);
    const nameLength = zip.readUInt16LE(at + 28);
    const extraLength = zip.readUInt16LE(at + 30);
    const commentLength = zip.readUInt16LE(at + 32);
    const offset = zip.readUInt32LE(at + 42);
    const name = zip.toString('utf8', at + 46, at + 46 + nameLength);
    const start = offset + 30 + zip.readUInt16LE(offset + 26) + zip.readUInt16LE(offset + 28);
    const packed = zip.subarray(start, start + packedSize);
    entries.set(name, method === 8 ? inflateRawSync(packed) : packed);
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

describe('release build and package', () => {
  it('keeps source maps in the default build and leaves them out with --release, which has just what is shipped (079)', () => {
    const dev = path.join(temp, 'dev');
    execFileSync('node', ['scripts/build.mjs', '--out', dev]);
    expect(files(dev).filter((file) => file.endsWith('.map'))).toEqual([
      'background.js.map',
      'gallery/gallery.css.map',
      'gallery/gallery.js.map',
      'gallery/quick-add.js.map',
      'gallery/theme-boot.js.map',
    ]);
    const release = path.join(temp, 'release');
    execFileSync('node', ['scripts/build.mjs', '--release', '--out', release]);
    expect(files(release)).toEqual(SHIPPED);
    // What both pages load in the head, before anything is drawn (080): the theme and the backdrop, without
    // the table of every word of the page, which made it 64 KB.
    const boot = readFileSync(path.join(release, 'gallery', 'theme-boot.js'), 'utf8');
    expect(boot.length).toBeLessThan(10_000);
    expect(boot).not.toMatch(/[가-힣]/);
  });

  it('leaves out what is hidden under src/ (079): a .DS_Store from Finder, which git does not show either', () => {
    // In a copy of the project, so that its own src/ is left alone.
    const copy = path.join(temp, 'copy');
    cpSync('src', path.join(copy, 'src'), { recursive: true });
    for (const script of ['build.mjs', 'shipped.mjs']) cpSync(path.join('scripts', script), path.join(copy, 'scripts', script));
    symlinkSync(path.resolve('node_modules'), path.join(copy, 'node_modules'), 'junction');
    writeFileSync(path.join(copy, 'src', 'icons', '.DS_Store'), '');
    mkdirSync(path.join(copy, 'src', '.hidden'));
    writeFileSync(path.join(copy, 'src', '.hidden', 'notes.json'), '{}');
    execFileSync('node', ['scripts/build.mjs', '--release'], { cwd: copy });
    expect(files(path.join(copy, 'dist'))).toEqual(SHIPPED);
  });

  it('builds elsewhere only inside the system temporary folder, deleting nothing otherwise', () => {
    const outs = ['--out=', '--out=.', '--out=..', '--out=src', '--out=SRC', '--out=Src/gallery', '--out=dist2', `--out=${os.tmpdir()}`, '--out=/'];
    for (const out of outs) {
      expect(() => execFileSync('node', ['scripts/build.mjs', out], { stdio: 'pipe' })).toThrow(/refusing to build/);
    }
    expect(files('src')).toEqual(expect.arrayContaining(['manifest.json', 'gallery/gallery.ts']));
  });

  it('takes a folder inside the temporary folder whose name starts with ".."', () => {
    const out = path.join(temp, '..dots');
    execFileSync('node', ['scripts/build.mjs', `--out=${out}`]);
    expect(files(out)).toContain('manifest.json');
  });

  it('refuses the project even when the temporary folder holds it', () => {
    const parent = path.dirname(process.cwd());
    for (const out of ['--out=src', '--out=.', `--out=${parent}`]) {
      expect(() => execFileSync('node', ['scripts/build.mjs', out], { stdio: 'pipe', env: { ...process.env, TMPDIR: parent } })).toThrow(
        /refusing to build/,
      );
    }
    expect(files('src')).toEqual(expect.arrayContaining(['manifest.json', 'gallery/gallery.ts']));
  });

  it('stops on an unknown option', () => {
    expect(() => execFileSync('node', ['scripts/build.mjs', '--relase'], { stdio: 'pipe' })).toThrow(/ERR_PARSE_ARGS_UNKNOWN_OPTION/);
  });

  it('packs every file of the build, except maps, hidden files and what is not shipped (079), at the root of the zip, the same every time', () => {
    const build = path.join(temp, 'dev-for-zip');
    execFileSync('node', ['scripts/build.mjs', '--out', build]);
    // What may be left in a build after it was made (a .DS_Store from Finder, an older build's drawing):
    // the package leaves it out, as the build does under src/ (079).
    writeFileSync(path.join(build, '.DS_Store'), '');
    writeFileSync(path.join(build, 'icons', '.DS_Store'), '');
    mkdirSync(path.join(build, '.hidden'));
    writeFileSync(path.join(build, '.hidden', 'notes.json'), '{}');
    writeFileSync(path.join(build, 'icons', 'icon-small.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
    const zip = path.join(temp, 'a.zip');
    execFileSync('node', ['scripts/package.mjs', '--from', build, '--out', zip]);
    const entries = unzip(readFileSync(zip));
    expect([...entries.keys()]).toEqual(SHIPPED);
    for (const file of SHIPPED) expect(entries.get(file)!.equals(readFileSync(path.join(build, file)))).toBe(true);
    const again = path.join(temp, 'b.zip');
    execFileSync('node', ['scripts/package.mjs', '--from', build, '--out', again]);
    expect(readFileSync(again).equals(readFileSync(zip))).toBe(true);
  });

  it('draws 8-bit RGBA PNG icons of their named size', () => {
    for (const size of [16, 32, 48, 128]) {
      const png = readFileSync(path.join('src', 'icons', `icon-${size}.png`));
      expect(png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true);
      expect(png.toString('ascii', 12, 16)).toBe('IHDR');
      expect([png.readUInt32BE(16), png.readUInt32BE(20), png[24], png[25]]).toEqual([size, size, 8, 6]);
    }
  });

  it('draws the 바다 icon (071): at 128 px 96 px of it in a clear margin of 16 px, smaller ones filling their square', () => {
    const big = pixels(path.join('src', 'icons', 'icon-128.png'));
    for (let y = 0; y < 128; y += 1)
      for (let x = 0; x < 128; x += 1) if (x < 16 || y < 16 || x >= 112 || y >= 112) expect(big(x, y)[3], `${x},${y}`).toBe(0);
    // The drawing's straight edges lie on the margin: opaque from their first pixel.
    for (const [x, y] of [[16, 64], [111, 64], [64, 16], [64, 111]]) expect(big(x!, y!)[3], `${x},${y}`).toBe(255);
    // Sea blue, light at the top and deep at the bottom, under a white bookmark.
    const [r1, g1, b1] = big(64, 17);
    expect(r1).toBeLessThan(130);
    expect(g1).toBeGreaterThan(200);
    expect(b1).toBeGreaterThan(230);
    const [r2, g2, b2] = big(64, 110);
    expect(r2).toBeLessThan(70);
    expect(g2).toBeLessThan(130);
    expect(b2).toBeGreaterThan(200);
    expect(big(52, 52)).toEqual([255, 255, 255, 255]);
    for (const size of [16, 32, 48]) {
      const small = pixels(path.join('src', 'icons', `icon-${size}.png`));
      const middle = size / 2;
      for (const [x, y] of [[0, middle], [size - 1, middle], [middle, 0], [middle, size - 1]]) expect(small(x!, y!)[3], `${size}: ${x},${y}`).toBe(255);
      // Round corners: the very corner is clear.
      expect(small(0, 0)[3], `${size}`).toBeLessThan(128);
    }
  });
});
