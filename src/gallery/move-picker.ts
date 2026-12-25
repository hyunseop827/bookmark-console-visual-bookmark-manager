// Moving a bookmark or folder to another folder from the dock (047): the folders it can go to, the
// ones used last first, narrowed by what is typed. The gallery shows them in a small dialog, and the
// quick add's small window (078) under its folder field, with the folder it is in now first.
import { bookmarkBar } from './bookmarks';
import { folderName } from './folder-name';
import { t } from './i18n';
import { fold } from './tags';

type BookmarkNode = chrome.bookmarks.BookmarkTreeNode;

/**
 * A folder to move to: its id, its name, and the folders above it from the top (음악 › 재즈). The
 * bookmark bar is the gallery's outer view (054): it is named 맨 위, and left out of the paths below it.
 * `current`: the folder it is in now (078, the quick add's window shows it first, marked).
 */
export interface FolderChoice {
  id: string;
  name: string;
  path: string;
  current?: true;
}

/** Where this PC keeps the folders moved to last (localStorage of the gallery page). */
export const RECENT_FOLDERS_KEY = 'gallery.recentFolders';
/** How many of them are kept, and shown first. */
export const RECENT_FOLDERS = 5;
/** Where this PC keeps the folder quick add puts new bookmarks in (078, storage.local: the service worker reads it). */
export const QUICK_ADD_FOLDER_KEY = 'quickAddFolder';
/**
 * The small window's last choice (storage.local): the bookmark, the folder chosen for it and when. The
 * service worker keeps that folder for the next quick add once Chrome says the bookmark went there (079).
 */
export const QUICK_ADD_CHOICE_KEY = 'quickAddChoice';

/**
 * The folders `movingId` can be moved to, in the order of the tree (each folder before what is in
 * it), with the ids in `recent` first in that order: every folder but the root, the one it is in now,
 * and (moving a folder) itself and the folders inside it. `withCurrent` (078): the one it is in now
 * too, first of all, marked `current`.
 */
export function folderChoices(
  nodesById: ReadonlyMap<string, BookmarkNode>,
  rootId: string | undefined,
  movingId: string,
  recent: readonly string[] = [],
  { withCurrent = false }: { withCurrent?: boolean } = {},
): FolderChoice[] {
  const moving = nodesById.get(movingId);
  const root = rootId === undefined ? undefined : nodesById.get(rootId);
  if (!moving || !root) return [];
  const barId = bookmarkBar(root.children ?? [])?.id;
  const all: FolderChoice[] = [];
  let current: FolderChoice | undefined;
  const walk = (node: BookmarkNode, above: string[]) => {
    for (const child of node.children ?? []) {
      if (child.url !== undefined || child.id === movingId) continue;
      const isBar = child.id === barId;
      const name = isBar ? t('move.top') : folderName(child.title);
      if (child.id !== moving.parentId) all.push({ id: child.id, name, path: above.join(' › ') });
      else if (withCurrent) current = { id: child.id, name, path: above.join(' › '), current: true };
      walk(child, isBar ? above : [...above, name]);
    }
  };
  walk(root, []);
  const first = recent.map((id) => all.find((choice) => choice.id === id)).filter((choice): choice is FolderChoice => choice !== undefined);
  return [...(current ? [current] : []), ...first, ...all.filter((choice) => !first.includes(choice))];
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

/** The parts of a folder list (startFolderPicker) and what it does with the folder chosen. */
interface FolderPickerParts {
  /** The field narrowing the folders by what is typed: a combobox controlling `list`. */
  filter: HTMLInputElement;
  /** The folders: a listbox. */
  list: HTMLElement;
  /** Start of its options' ids (for the field's aria-activedescendant). */
  idPrefix: string;
  /** Called with the folder chosen: Enter on the one marked, or a press on one. */
  pick(id: string): void;
}

interface FolderPicker {
  /** Shows `choices` narrowed by what the field holds, the first of them marked. */
  show(choices: readonly FolderChoice[]): void;
  /**
   * The folders as they are by now (086): shown at once, or, once something is typed, ↑↓ marked one or
   * anything is pressed, from the next letter on, so that the folder taken is the one seen. `also` shows what
   * else is told with them: only a press keeps it for the next letter too.
   */
  update(choices: readonly FolderChoice[], also: () => void): void;
  /** Takes its listeners away. */
  stop(): void;
}

/**
 * A folder list narrowed by a field (047's move dialog, and the quick add's window, 078): what is typed
 * narrows the folders by name or path (filterChoices), ↑↓ mark one (the first at first), Enter or a press
 * takes it. The folder a bookmark is in now (`current`) shows as such.
 */
export function startFolderPicker({ filter, list, idPrefix, pick }: FolderPickerParts): FolderPicker {
  const doc = list.ownerDocument;
  let choices: readonly FolderChoice[] = [];
  let shown: FolderChoice[] = [];
  let active = 0;
  /** What the ones shown were narrowed by. */
  let typed = '';
  /** Something was typed, or ↑↓ marked one. */
  let touched = false;
  /** Something was pressed, on a folder or not (onPress). */
  let pressed = false;
  /** What else was told since (update). */
  let late: (() => void) | undefined;
  const mark = (index: number) => {
    active = index;
    list.querySelectorAll<HTMLElement>('.move-option').forEach((option, i) => {
      option.setAttribute('aria-selected', String(i === index));
      if (i === index) option.scrollIntoView({ block: 'nearest' });
    });
    if (shown[index]) filter.setAttribute('aria-activedescendant', `${idPrefix}-${index}`);
    else filter.removeAttribute('aria-activedescendant');
  };
  const draw = () => {
    typed = filter.value;
    shown = filterChoices(choices, typed);
    list.replaceChildren(
      ...shown.map((choice, index) => {
        const option = doc.createElement('li');
        option.className = 'move-option';
        option.id = `${idPrefix}-${index}`;
        option.setAttribute('role', 'option');
        option.dataset.folderId = choice.id;
        const name = doc.createElement('span');
        name.className = 'move-option-name';
        name.textContent = choice.name;
        option.append(name);
        if (choice.current) {
          const now = doc.createElement('span');
          now.className = 'move-option-current';
          now.textContent = t('move.current');
          option.append(now);
        }
        if (choice.path !== '') {
          const path = doc.createElement('span');
          path.className = 'move-option-path';
          path.textContent = choice.path;
          option.append(path);
        }
        return option;
      }),
    );
    if (shown.length === 0) {
      const empty = doc.createElement('li');
      empty.className = 'move-empty';
      empty.textContent = t('move.none');
      list.append(empty);
    }
    mark(0);
  };
  const onInput = () => {
    // The Enter that ends a Korean syllable first says the letters already there again.
    if (filter.value === typed) return;
    touched = true;
    late?.();
    late = undefined;
    draw();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.isComposing) return;
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && shown.length > 0) {
      event.preventDefault();
      touched = true;
      mark((active + (event.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      // Held down (from the press that opened the window, say) it takes none: let go, moving to the first
      // again and again would send a bookmark to and fro between the last two folders (086).
      const choice = event.repeat ? undefined : shown[active];
      if (choice) pick(choice.id);
    }
  };
  const optionAt = (event: Event) => (event.target as Element | null)?.closest<HTMLElement>('.move-option');
  const onClick = (event: MouseEvent) => {
    const id = optionAt(event)?.dataset.folderId;
    if (id !== undefined) pick(id);
  };
  // A press takes what is there as it is let go, and the window grows and shrinks with its folders and title:
  // pressed anywhere in it, above or below, it stays as it is. Beside it none of it comes (the second press of
  // a double one on 독's button). Not mousedown: a finger's comes only as it is let go.
  const onPress = (event: PointerEvent) => {
    const { left, right } = (list.closest('dialog') ?? list).getBoundingClientRect();
    if (event.clientX >= left && event.clientX <= right) pressed = true;
  };
  // A press on a folder leaves focus in the field (the quick add's window stays open).
  const keepFocus = (event: MouseEvent) => {
    if (optionAt(event)) event.preventDefault();
  };
  filter.addEventListener('input', onInput);
  filter.addEventListener('keydown', onKey);
  list.addEventListener('click', onClick);
  list.addEventListener('mousedown', keepFocus);
  doc.addEventListener('pointerdown', onPress);
  return {
    show(next) {
      choices = next;
      draw();
    },
    update(next, also) {
      if (pressed) late = also;
      else also();
      if (JSON.stringify(next) === JSON.stringify(choices)) return;
      choices = next;
      if (!pressed && (!touched || shown.length === 0)) draw();
    },
    stop() {
      filter.removeEventListener('input', onInput);
      filter.removeEventListener('keydown', onKey);
      list.removeEventListener('click', onClick);
      list.removeEventListener('mousedown', keepFocus);
      doc.removeEventListener('pointerdown', onPress);
    },
  };
}
