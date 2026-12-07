// Moving a bookmark or folder to another folder from the dock (047): the folders it can go to, the
// ones used last first, narrowed by what is typed. The gallery shows them in a small dialog.
import { folderName } from './folder-name';
import { t } from './i18n';
import { fold } from './tags';

type BookmarkNode = chrome.bookmarks.BookmarkTreeNode;

/**
 * A folder to move to: its id, its name, and the folders above it from the top (음악 › 재즈). The
 * bookmark bar is the gallery's outer view (054): it is named 맨 위, and left out of the paths below it.
 */
export interface FolderChoice {
  id: string;
  name: string;
  path: string;
}

/** Where this PC keeps the folders moved to last (localStorage of the gallery page). */
export const RECENT_FOLDERS_KEY = 'gallery.recentFolders';
/** How many of them are kept, and shown first. */
export const RECENT_FOLDERS = 5;

/**
 * The folders `movingId` can be moved to, in the order of the tree (each folder before what is in
 * it), with the ids in `recent` first in that order: every folder but the root, the one it is in now,
 * and (moving a folder) itself and the folders inside it.
 */
export function folderChoices(
  nodesById: ReadonlyMap<string, BookmarkNode>,
  rootId: string | undefined,
  movingId: string,
  recent: readonly string[] = [],
): FolderChoice[] {
  const moving = nodesById.get(movingId);
  const root = rootId === undefined ? undefined : nodesById.get(rootId);
  if (!moving || !root) return [];
  const barId = root.children?.[0]?.id; // the bookmark bar, as topLevel (bookmarks.ts) finds it
  const all: FolderChoice[] = [];
  const walk = (node: BookmarkNode, above: string[]) => {
    for (const child of node.children ?? []) {
      if (child.url !== undefined || child.id === movingId) continue;
      const isBar = child.id === barId;
      const name = isBar ? t('move.top') : folderName(child.title);
      if (child.id !== moving.parentId) all.push({ id: child.id, name, path: above.join(' › ') });
      walk(child, isBar ? above : [...above, name]);
    }
  };
  walk(root, []);
  const first = recent.map((id) => all.find((choice) => choice.id === id)).filter((choice): choice is FolderChoice => choice !== undefined);
  return [...first, ...all.filter((choice) => !first.includes(choice))];
}

/** The choices whose name (first) or path holds every typed word, case-insensitively; all of them for nothing typed. */
export function filterChoices(choices: readonly FolderChoice[], query: string): FolderChoice[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...choices];
  const inName = (choice: FolderChoice) => words.every((word) => fold(choice.name).includes(word));
  const inPath = (choice: FolderChoice) => words.every((word) => fold(`${choice.path} ${choice.name}`).includes(word));
  return [...choices.filter(inName), ...choices.filter((choice) => !inName(choice) && inPath(choice))];
}

/** The ids kept as moved to last, or none when what is kept is not a list of ids. */
export function readRecent(text: string | null): string[] {
  try {
    const value = JSON.parse(text ?? '[]') as unknown;
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string').slice(0, RECENT_FOLDERS) : [];
  } catch {
    return [];
  }
}

/** `recent` with `id` in front (once), RECENT_FOLDERS at most. */
export function withRecent(recent: readonly string[], id: string): string[] {
  return [id, ...recent.filter((other) => other !== id)].slice(0, RECENT_FOLDERS);
}
