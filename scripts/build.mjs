// Builds the unpacked extension into dist/.
// TypeScript entry points are bundled with esbuild; every other file under src/ is copied as is, but
// for hidden ones and those that are not part of the extension (NOT_SHIPPED).
// --release leaves out source maps (the package for the Chrome Web Store, npm run package);
// --out <dir> builds into another folder, for tests only: it must be inside the system temporary
// folder and outside the project (the output folder is deleted first). Unknown options are an error.
import { build } from 'esbuild';
import { existsSync, realpathSync } from 'node:fs';
import { cp, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const { values: options } = parseArgs({ options: { release: { type: 'boolean', default: false }, out: { type: 'string' } } });
const dist = options.out === undefined ? path.join(root, 'dist') : tempFolder(options.out);

/** True when `folder` is `parent` or inside it (names starting with ".." inside count as inside). */
function within(folder, parent) {
  const relative = path.relative(parent, folder);
  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

/**
 * `out` as a real path (links resolved, from its deepest existing folder) strictly inside the
 * system temporary folder, and neither inside the project nor holding it (compared ignoring case,
 * for file systems that do); anything else stops the build before anything is deleted.
 */
function tempFolder(out) {
  const wanted = path.resolve(root, out);
  let existing = wanted;
  while (!existsSync(existing)) existing = path.dirname(existing);
  const real = path.join(realpathSync.native(existing), path.relative(existing, wanted));
  const temp = realpathSync.native(os.tmpdir());
  const project = realpathSync.native(root).toLowerCase();
  const touchesProject = within(real.toLowerCase(), project) || within(project, real.toLowerCase());
  if (out === '' || real === temp || !within(real, temp) || touchesProject) {
    console.error(`refusing to build into ${wanted}: --out must be a folder inside ${os.tmpdir()}, outside the project`);
    process.exit(1);
  }
  return real;
}

const entryPoints = ['background.ts', 'gallery/gallery.ts', 'gallery/quick-add.ts', 'gallery/theme-boot.ts'];

await rm(dist, { recursive: true, force: true });

await build({
  entryPoints: entryPoints.map((entry) => path.join(src, entry)),
  outbase: src,
  outdir: dist,
  bundle: true,
  format: 'esm',
  target: 'chrome116',
  sourcemap: !options.release,
  logLevel: 'warning',
});

/** Under src/ but not part of the extension (079): the drawing only `npm run icons` reads (071). */
const NOT_SHIPPED = new Set([path.join('icons', 'icon-small.svg')]);

for (const entry of await readdir(src, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || entry.name.endsWith('.ts')) continue;
  const from = path.join(entry.parentPath, entry.name);
  const name = path.relative(src, from);
  // Hidden files, or in a hidden folder: a .DS_Store from Finder, which git does not show either (079).
  const hidden = name.split(path.sep).some((part) => part.startsWith('.'));
  if (hidden || NOT_SHIPPED.has(name)) continue;
  await cp(from, path.join(dist, name));
}

console.log(`built ${path.relative(root, dist)}/`);
