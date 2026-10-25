// Builds the unpacked extension into dist/.
// TypeScript entry points are bundled with esbuild; every other file under src/ is copied as is.
import { build } from 'esbuild';
import { cp, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');

const entryPoints = ['background.ts', 'gallery/gallery.ts'];

await rm(dist, { recursive: true, force: true });

await build({
  entryPoints: entryPoints.map((entry) => path.join(src, entry)),
  outbase: src,
  outdir: dist,
  bundle: true,
  format: 'esm',
  target: 'chrome114',
  sourcemap: true,
  logLevel: 'warning',
});

for (const entry of await readdir(src, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || entry.name.endsWith('.ts')) continue;
  const from = path.join(entry.parentPath, entry.name);
  await cp(from, path.join(dist, path.relative(src, from)));
}

console.log(`built ${path.relative(root, dist)}/`);
