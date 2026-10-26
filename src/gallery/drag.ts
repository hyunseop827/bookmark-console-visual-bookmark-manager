// Dragging tiles to reorder them or to move them into a folder. Where a drop lands is decided by
// the caller (from Chrome's bookmark tree); this module tracks the drag, marks the tile or path step
// under the pointer with drop-before, drop-after or drop-into, and reports the drop.

/** Where a dropped tile goes: before or after the target tile, or into the target folder. */
export type Placement = 'before' | 'after' | 'into';

/**
 * Where a drop at `x` on a tile spanning `rect` lands. A folder tile takes the drop into it in its
 * middle half and before or after it on its outer quarters; a bookmark tile takes it before or after
 * it by halves. Without `canReorder`, only a folder takes the drop, anywhere on it.
 */
export function placementAt(
  x: number,
  rect: { left: number; width: number },
  isFolder: boolean,
  canReorder: boolean,
): Placement | undefined {
  const at = (x - rect.left) / rect.width;
  if (!canReorder) return isFolder ? 'into' : undefined;
  if (!isFolder) return at < 0.5 ? 'before' : 'after';
  if (at < 0.25) return 'before';
  if (at > 0.75) return 'after';
  return 'into';
}

export interface DragOptions {
  /** The id a tile is dragged as, or undefined when it may not be dragged now. */
  draggableId(tile: HTMLElement): string | undefined;
  /** Where a drop of `id` on `target` at the event's pointer lands, or undefined to refuse it. */
  placement(id: string, target: HTMLElement, event: DragEvent): Placement | undefined;
  /** Moves `id` as the drop says. */
  drop(id: string, target: HTMLElement, placement: Placement): void;
  /** Called when a drag starts, and when it ends (dropped or not). */
  start(): void;
  end(): void;
}

const TILES = '.card, .folder-card';
const MARKS = ['drop-before', 'drop-after', 'drop-into'];

/** The id being dragged; shared by every root, so a tile can be dropped on a path step. */
let draggingId: string | undefined;

function clearMarks(doc: Document): void {
  for (const marked of doc.querySelectorAll(MARKS.map((mark) => `.${mark}`).join(', '))) {
    marked.classList.remove(...MARKS);
  }
}

/** Lets tiles inside `root` be dragged, and elements matching `targets` inside it take drops. */
export function enableDrag(root: HTMLElement, targets: string, options: DragOptions): void {
  const doc = root.ownerDocument;
  const targetOf = (event: Event) => (event.target as Element | null)?.closest<HTMLElement>(targets) ?? undefined;

  root.addEventListener('dragstart', (event) => {
    const tile = (event.target as Element | null)?.closest<HTMLElement>(TILES);
    const id = tile ? options.draggableId(tile) : undefined;
    if (!tile || id === undefined || !event.dataTransfer) {
      event.preventDefault();
      return;
    }
    draggingId = id;
    options.start();
    event.dataTransfer.effectAllowed = 'move';
    // Some data is needed for the drag to start; nothing useful is offered to other pages.
    event.dataTransfer.setData('application/x-bookmark-tile', id);
    tile.classList.add('tile--dragging');
  });
  root.addEventListener('dragend', () => {
    draggingId = undefined;
    options.end();
    clearMarks(doc);
    for (const tile of doc.querySelectorAll('.tile--dragging')) tile.classList.remove('tile--dragging');
  });
  root.addEventListener('dragover', (event) => {
    const target = targetOf(event);
    const placement = draggingId !== undefined && target ? options.placement(draggingId, target, event) : undefined;
    clearMarks(doc);
    if (!target || !placement) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    target.classList.add(`drop-${placement}`);
  });
  root.addEventListener('dragleave', (event) => {
    const target = targetOf(event);
    if (target && !target.contains(event.relatedTarget as Node | null)) target.classList.remove(...MARKS);
  });
  root.addEventListener('drop', (event) => {
    const target = targetOf(event);
    const id = draggingId;
    clearMarks(doc);
    if (id === undefined || !target) return;
    const placement = options.placement(id, target, event);
    if (!placement) return;
    event.preventDefault();
    options.drop(id, target, placement);
  });
}
