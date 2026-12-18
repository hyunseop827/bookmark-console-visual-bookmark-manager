// Which files are part of the extension (079): the build copies only those from src/ (scripts/build.mjs),
// and the package packs only those from dist/ (scripts/package.mjs), which may hold what was left there
// after the build (a .DS_Store from Finder).
import path from 'node:path';

/** Under src/ but not part of the extension: the drawing only `npm run icons` reads (071). */
const NOT_SHIPPED = new Set([path.join('icons', 'icon-small.svg')]);

/**
 * Whether the file `name` (its path in src/ or a build, as path.relative gives it) is part of the
 * extension: not a hidden file or one in a hidden folder (a .DS_Store, which git does not show either),
 * nor one of NOT_SHIPPED.
 */
export function shipped(name) {
  return !name.split(path.sep).some((part) => part.startsWith('.')) && !NOT_SHIPPED.has(name);
}
