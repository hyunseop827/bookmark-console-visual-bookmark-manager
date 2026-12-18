// Packs dist/ into release/bookmark-console-<version>.zip for the Chrome Web Store
// (npm run package builds with --release first, so there are no source maps). Maps are left out all
// the same, and so are hidden files and what is not part of the extension (scripts/shipped.mjs, 079),
// as the build leaves them out of src/: a .DS_Store Finder left in dist/. A small zip writer
// (deflate, CRC-32, central directory) keeps the project free of new dependencies; entries are
// sorted by path and dated 1980-01-01, so the same files make the same zip. --from <dir> and
// --out <file> (relative to the project) pack another build (used by tests); unknown options are an error.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { crc32, deflateRawSync } from 'node:zlib';
import { shipped } from './shipped.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { values: options } = parseArgs({ options: { from: { type: 'string' }, out: { type: 'string' } } });
const from = path.resolve(root, options.from ?? 'dist');
const { version } = JSON.parse(await readFile(path.join(from, 'manifest.json'), 'utf8'));
const out = path.resolve(root, options.out ?? path.join('release', `bookmark-console-${version}.zip`));

const DOS_DATE = (1 << 5) | 1; // 1980-01-01, time 00:00
const files = [];
for (const entry of await readdir(from, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || entry.name.endsWith('.map')) continue;
  const full = path.join(entry.parentPath, entry.name);
  const name = path.relative(from, full);
  if (!shipped(name)) continue;
  files.push({ name: name.split(path.sep).join('/'), full });
}
files.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

const locals = [];
const centrals = [];
let offset = 0;
for (const { name, full } of files) {
  const data = await readFile(full);
  const packed = deflateRawSync(data, { level: 9 });
  const nameBytes = Buffer.from(name, 'utf8');
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4); // version needed
  local.writeUInt16LE(0x0800, 6); // UTF-8 names
  local.writeUInt16LE(8, 8); // deflate
  local.writeUInt16LE(0, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc32(data) >>> 0, 14);
  local.writeUInt32LE(packed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBytes.length, 26);
  local.writeUInt16LE(0, 28);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4); // made by
  local.copy(central, 6, 4, 30); // version needed .. name length (extra length 0)
  central.writeUInt32LE(offset, 42);
  locals.push(local, nameBytes, packed);
  centrals.push(central, nameBytes);
  offset += local.length + nameBytes.length + packed.length;
}
const directory = Buffer.concat(centrals);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(directory.length, 12);
end.writeUInt32LE(offset, 16);

await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, Buffer.concat([...locals, directory, end]));
console.log(`packed ${files.length} files into ${path.relative(root, out)}`);
