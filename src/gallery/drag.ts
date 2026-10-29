// Dragging tiles to reorder them or to move them into a folder. Where a drop lands is decided by
// the caller (from Chrome's bookmark tree); this module tracks the drag, finds the tile, path step
// or tile list under the pointer (or the tile nearest to it), marks it with drop-before, drop-after
// or drop-into, scrolls near the edges, springs a folder open when the pointer rests on it, and
// reports the drop.

/** Where a dropped tile goes: before or after the target tile, or into the target folder. */
export type Placement = 'before' | 'after' | 'into';

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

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

/** Where a drop at `x` beside a tile (in a gap, not on it) lands: before it left of its middle, else after. */
export function gapPlacement(x: number, rect: { left: number; width: number }): 'before' | 'after' {
  return x < rect.left + rect.width / 2 ? 'before' : 'after';
}

/** Index of the rect nearest to (`x`, `y`) (distance 0 inside it; the first of equals), or -1 when there are none. */
export function nearestIndex(rects: readonly Rect[], x: number, y: number): number {
  let best = -1;
  let bestDistance = Infinity;
  rects.forEach((rect, index) => {
    const dx = Math.max(rect.left - x, 0, x - (rect.left + rect.width));
    const dy = Math.max(rect.top - y, 0, y - (rect.top + rect.height));
    const distance = Math.hypot(dx, dy);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

/** Pointer within this many pixels of a scroll area's top or bottom edge scrolls it while dragging. */
export const EDGE_ZONE = 60;
const EDGE_MAX_STEP = 24;

/**
 * How far to scroll for a pointer `distance` pixels inside an edge: nothing outside the zone, then
 * faster the closer it is to the edge.
 */
export function edgeStep(distance: number): number {
  if (distance >= EDGE_ZONE) return 0;
  return Math.ceil(((EDGE_ZONE - Math.max(distance, 0)) / EDGE_ZONE) * EDGE_MAX_STEP);
}

/** A pointer resting this long where a drop would go into a folder springs that folder open. */
export const SPRING_DELAY_MS = 650;

export interface DragOptions {
  /** The id a tile is dragged as, or undefined when it may not be dragged now. */
  draggableId(tile: HTMLElement): string | undefined;
  /**
   * Where a drop of `id` on `target` (a tile, path step or tile list) at the event's pointer lands,
   * or undefined to refuse it. `onTile` is false when the pointer is beside the target tile, not on it.
   */
  placement(id: string, target: HTMLElement, event: DragEvent, onTile: boolean): Placement | undefined;
  /** Moves `id` as the drop says. */
  drop(id: string, target: HTMLElement, placement: Placement): void;
  /** Called when a drag starts, and when it ends (dropped or not). */
  start(): void;
  end(): void;
  /**
   * Opens the folder of `target` (a folder tile or path step a drop would go into), once the pointer
   * has rested on it for SPRING_DELAY_MS. Without it, folders do not spring open.
   */
  spring?(target: HTMLElement): void;
  /** False for a folder target that would not open (already shown): it does not glow or wait. */
  springable?(target: HTMLElement): boolean;
}

const TILES = '.card, .folder-card';
const MARKS = ['drop-before', 'drop-after', 'drop-into'];

/** The id being dragged; shared by every root, so a tile can be dropped in another list or on a path step. */
let draggingId: string | undefined;
const scrollingDocs = new WeakSet<Document>();

/**
 * Spring-loaded folders: the folder target the pointer rests on (marked drop-spring while waiting),
 * its timer, and the target last sprung open, which is not opened again while the pointer stays.
 */
let springTarget: HTMLElement | undefined;
let springTimer: ReturnType<typeof setTimeout> | undefined;
let sprung: HTMLElement | undefined;

function disarmSpring(): void {
  clearTimeout(springTimer);
  springTimer = undefined;
  springTarget?.classList.remove('drop-spring');
  springTarget = undefined;
}

/**
 * Waits on `target` (or stops waiting, with undefined): after SPRING_DELAY_MS still marked
 * drop-into (so the pointer did not leave it meanwhile), `open` is called with it.
 */
function armSpring(target: HTMLElement | undefined, open: ((target: HTMLElement) => void) | undefined): void {
  if (target === springTarget) return;
  disarmSpring();
  if (target !== sprung) sprung = undefined;
  if (!target || !open || target === sprung) return;
  springTarget = target;
  target.classList.add('drop-spring');
  springTimer = setTimeout(() => {
    const ready = target.isConnected && target.classList.contains('drop-into');
    disarmSpring();
    if (!ready) return;
    sprung = target;
    open(target);
  }, SPRING_DELAY_MS);
}

function clearMarks(doc: Document): void {
  for (const marked of doc.querySelectorAll(MARKS.map((mark) => `.${mark}`).join(', '))) {
    marked.classList.remove(...MARKS);
  }
}

/**
 * While a tile is dragged, a pointer near the top or bottom edge scrolls the area under it: the
 * nearest element marked `data-drag-scroll`, else the page (not from inside a dialog). dragover keeps coming while the pointer
 * rests, so the area keeps scrolling.
 */
function enableEdgeScroll(doc: Document): void {
  if (scrollingDocs.has(doc)) return;
  scrollingDocs.add(doc);
  doc.addEventListener('dragover', (event) => {
    if (draggingId === undefined) return;
    const under = event.target as Element | null;
    const area = under?.closest<HTMLElement>('[data-drag-scroll]');
    // Elsewhere in a panel or dialog (its header), neither it nor the page behind it scrolls.
    if (!area && under?.closest('dialog')) return;
    const view = doc.defaultView;
    const top = area ? area.getBoundingClientRect().top : 0;
    const bottom = area ? area.getBoundingClientRect().bottom : (view?.innerHeight ?? 0);
    const up = edgeStep(event.clientY - top);
    const down = edgeStep(bottom - event.clientY);
    const step = down > 0 ? down : -up;
    if (step === 0) return;
    if (area) area.scrollTop += step;
    else view?.scrollBy(0, step);
  });
}

/**
 * Lets tiles inside `root` be dragged, and elements matching `targets` inside it take drops. With
 * `listTarget`, a drop elsewhere in `root` goes beside the nearest tile (before or after it), or to
 * `root` itself below the last row, when that tile refuses, or when there is none.
 */
export function enableDrag(root: HTMLElement, targets: string, options: DragOptions, listTarget = false): void {
  const doc = root.ownerDocument;
  enableEdgeScroll(doc);

  /** The target of a drop of `id` at the event's pointer and where it lands, or undefined. */
  const resolve = (id: string, event: DragEvent): { target: HTMLElement; placement: Placement } | undefined => {
    const direct = (event.target as Element | null)?.closest<HTMLElement>(targets);
    if (direct && root.contains(direct)) {
      const placement = options.placement(id, direct, event, true);
      return placement ? { target: direct, placement } : undefined;
    }
    if (!listTarget) return undefined;
    const tiles = [...root.querySelectorAll<HTMLElement>(TILES)].filter((tile) => tile.parentElement === root && !tile.hidden);
    const rects = tiles.map((tile) => tile.getBoundingClientRect());
    // Below the last row is the end of the list, not beside a tile of that row.
    const belowAll = rects.every((rect) => event.clientY > rect.bottom);
    const nearest = belowAll ? undefined : tiles[nearestIndex(rects, event.clientX, event.clientY)];
    const besideTile = nearest ? options.placement(id, nearest, event, false) : undefined;
    if (nearest && besideTile) return { target: nearest, placement: besideTile };
    const intoList = options.placement(id, root, event, false);
    return intoList ? { target: root, placement: intoList } : undefined;
  };

  /** Ends the drag (dropped or not). */
  const finish = () => {
    if (draggingId === undefined) return;
    draggingId = undefined;
    disarmSpring();
    sprung = undefined;
    options.end();
    clearMarks(doc);
    for (const tile of doc.querySelectorAll('.tile--dragging')) tile.classList.remove('tile--dragging');
  };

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
    // On the tile itself, not the list: a folder springing open may redraw the list without the
    // tile, and the end of the drag then reaches only the tile.
    tile.addEventListener('dragend', finish, { once: true });
  });
  root.addEventListener('dragover', (event) => {
    const found = draggingId === undefined ? undefined : resolve(draggingId, event);
    clearMarks(doc);
    const into = found?.placement === 'into' && found.target !== root ? found.target : undefined;
    const folder = into && (options.springable?.(into) ?? true) ? into : undefined;
    armSpring(folder, options.spring);
    if (!found) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    found.target.classList.add(`drop-${found.placement}`);
  });
  root.addEventListener('dragleave', (event) => {
    if (!root.contains(event.relatedTarget as Node | null)) {
      clearMarks(doc);
      disarmSpring();
    }
  });
  root.addEventListener('drop', (event) => {
    const id = draggingId;
    clearMarks(doc);
    disarmSpring();
    const found = id === undefined ? undefined : resolve(id, event);
    if (id === undefined || !found) return;
    event.preventDefault();
    options.drop(id, found.target, found.placement);
  });
}
