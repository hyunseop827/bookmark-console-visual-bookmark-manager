// Dragging tiles to reorder them or to move them into a folder. Where a drop lands is decided by
// the caller (from Chrome's bookmark tree); this module tracks the drag, finds the tile, path step
// or tile list under the pointer (or the tile nearest to it), and shows where the drop goes: while
// the order may change, the dragged tile itself is the empty slot and moves there, the other tiles
// sliding aside (like icons on a phone's home screen); else the target is marked drop-before,
// drop-after or drop-into. It also scrolls near the edges and reports the drop.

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

/**
 * How much farther than the nearest tile so far the rows are still searched: a lifted tile, or one
 * still sliding to its new place, stands out of its row.
 */
const OUT_OF_ROW = 60;

/** Index of the first of `count` rects, in rows from top to bottom, that ends at `y` or below; `count` when none does. */
function firstEndingAt(count: number, rectOf: (index: number) => Rect, y: number): number {
  let low = 0;
  let high = count;
  while (low < high) {
    const middle = (low + high) >> 1;
    const rect = rectOf(middle);
    if (rect.top + rect.height < y) low = middle + 1;
    else high = middle;
  }
  return low;
}

/**
 * Index of the rect nearest to (`x`, `y`) among `count` in rows from top to bottom (distance 0 inside
 * it; the first of equals), or -1 below the last row and when there are none. Only the rows around `y`
 * are measured (079): this runs at every move of a drag, over thousands of tiles.
 */
export function nearestInRows(count: number, rectOf: (index: number) => Rect, x: number, y: number): number {
  let best = -1;
  let bestDistance = Infinity;
  let below = true;
  /** Takes the rect at `index` if it is nearer; false once its row is farther than the nearest rect so far. */
  const look = (index: number): boolean => {
    const rect = rectOf(index);
    const bottom = rect.top + rect.height;
    if (y <= bottom) below = false;
    const dx = Math.max(rect.left - x, 0, x - (rect.left + rect.width));
    const dy = Math.max(rect.top - y, 0, y - bottom);
    const distance = Math.hypot(dx, dy);
    if (distance < bestDistance || (distance === bestDistance && index < best)) {
      best = index;
      bestDistance = distance;
    }
    return dy <= bestDistance + OUT_OF_ROW;
  };
  const start = firstEndingAt(count, rectOf, y);
  for (let index = start; index < count && look(index); index += 1);
  for (let index = start - 1; index >= 0 && look(index); index -= 1);
  return below ? -1 : best;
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
   * True while the order may change (the view shows Chrome's order): the dragged tile then moves
   * through the lists as an empty slot, the other tiles making room.
   */
  live?(): boolean;
  /** Draws the tiles again, when a drag that moved the slot ends without a drop and it cannot be put back. */
  redraw?(): void;
}

const TILES = '.card, .folder-card';
const MARKS = ['drop-before', 'drop-after', 'drop-into'];

/** The id being dragged; shared by every root, so a tile can be dropped in another list or on a path step. */
let draggingId: string | undefined;
const scrollingDocs = new WeakSet<Document>();

/**
 * The dragged tile (the empty slot while the order may change), where it was when the drag
 * started, the tile beside which the slot was last put (and on which side), and whether the drag
 * was dropped.
 */
let draggedTile: HTMLElement | undefined;
let origin: { parent: Node; next: Node | null } | undefined;
let anchor: { target: HTMLElement; placement: 'before' | 'after' } | undefined;
let dropped = false;
/** The element marked as where the drop goes. */
let marked: Element | undefined;

/** How long the other tiles take to slide to their new places. */
export const SLIDE_MS = 300;

/** The tiles shown in `list`, in order: rows from top to bottom. */
function tilesIn(list: Element): HTMLElement[] {
  return [...list.children].filter((child): child is HTMLElement => child.matches(TILES) && !(child as HTMLElement).hidden);
}

/** The tile of `tiles` (one list's) nearest to the pointer; none below the last row, which is the end of the list. */
function nearestTile(tiles: readonly HTMLElement[], event: DragEvent): HTMLElement | undefined {
  return tiles[nearestInRows(tiles.length, (index) => tiles[index]!.getBoundingClientRect(), event.clientX, event.clientY)];
}

/**
 * Runs `change` (which moves tiles in the page) and slides the tiles on screen from where they
 * were to where they are now, rather than letting them jump (unless motion is to be reduced).
 */
function slide(doc: Document, change: () => void): void {
  const view = doc.defaultView;
  const still = view?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? true;
  const height = view?.innerHeight ?? 0;
  const before = new Map<HTMLElement, DOMRect>();
  if (!still) {
    // Only the rows on the screen, and a little more (079), of the gallery's list and each open folder
    // window's (a closed one's tiles have no place).
    for (const list of doc.querySelectorAll('.cards')) {
      if (list.getClientRects().length === 0) continue;
      const tiles = tilesIn(list).filter((tile) => tile !== draggedTile);
      const rectOf = (index: number) => tiles[index]!.getBoundingClientRect();
      for (let index = firstEndingAt(tiles.length, rectOf, -200); index < tiles.length; index += 1) {
        const rect = rectOf(index);
        if (rect.top > height + 200) break;
        before.set(tiles[index]!, rect);
      }
    }
  }
  change();
  const moved: HTMLElement[] = [];
  for (const [tile, rect] of before) {
    const now = tile.getBoundingClientRect();
    const dx = rect.left - now.left;
    const dy = rect.top - now.top;
    if (!tile.isConnected || (dx === 0 && dy === 0)) continue;
    tile.style.transition = 'none';
    tile.style.translate = `${dx}px ${dy}px`;
    moved.push(tile);
  }
  if (moved.length === 0) return;
  void doc.body.offsetWidth; // apply the start positions before sliding from them
  for (const tile of moved) {
    tile.style.transition = `translate ${SLIDE_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`;
    tile.style.translate = '';
    tile.addEventListener('transitionend', () => (tile.style.transition = ''), { once: true });
  }
}

/** Puts the dragged tile (the empty slot) before or after `target`, sliding the others, unless it is there. */
function moveSlot(target: HTMLElement, placement: 'before' | 'after'): void {
  const tile = draggedTile;
  if (!tile) return;
  anchor = { target, placement };
  const there = placement === 'before' ? target.previousElementSibling === tile : target.nextElementSibling === tile;
  if (there) return;
  slide(target.ownerDocument, () => (placement === 'before' ? target.before(tile) : target.after(tile)));
}

/** True when the slot has left the place the drag started from. */
function slotMoved(): boolean {
  return draggedTile !== undefined && origin !== undefined && (draggedTile.parentNode !== origin.parent || draggedTile.nextSibling !== origin.next);
}

/** Takes the mark off where the drop was to go: one element, kept (079), not looked for in the whole page. */
function clearMark(): void {
  marked?.classList.remove(...MARKS);
  marked = undefined;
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
    // The page's top edge is the bottom of the top bar that stays over it (061, --bar-height set by
    // gallery.ts): a pointer over the bar scrolls up fastest.
    const pageTop = parseFloat(doc.documentElement.style.getPropertyValue('--bar-height')) || 0;
    const top = area ? area.getBoundingClientRect().top : pageTop;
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

  /** True when the pointer is on the empty slot (the dragged tile), or in a gap nearest to it. */
  const onSlot = (event: DragEvent): boolean => {
    if (!draggedTile || !root.contains(draggedTile)) return false;
    const under = (event.target as Element | null)?.closest<HTMLElement>(TILES);
    if (under) return under === draggedTile;
    if (!listTarget) return false;
    return nearestTile(tilesIn(root), event) === draggedTile;
  };

  /** The target of a drop of `id` at the event's pointer and where it lands, or undefined. */
  const resolve = (id: string, event: DragEvent): { target: HTMLElement; placement: Placement } | undefined => {
    const direct = (event.target as Element | null)?.closest<HTMLElement>(targets);
    if (direct && root.contains(direct)) {
      const placement = options.placement(id, direct, event, true);
      return placement ? { target: direct, placement } : undefined;
    }
    if (!listTarget) return undefined;
    // The slot is not a place beside which to drop.
    const nearest = nearestTile(tilesIn(root).filter((tile) => tile !== draggedTile), event);
    const besideTile = nearest ? options.placement(id, nearest, event, false) : undefined;
    if (nearest && besideTile) return { target: nearest, placement: besideTile };
    const intoList = options.placement(id, root, event, false);
    return intoList ? { target: root, placement: intoList } : undefined;
  };

  /** Whether the slot follows the pointer: while the order may change, beside a tile (not into one). */
  const slotsBeside = (found: { target: HTMLElement; placement: Placement }): found is { target: HTMLElement; placement: 'before' | 'after' } =>
    (options.live?.() ?? false) && draggedTile !== undefined && found.placement !== 'into' && found.target.matches(TILES);

  /** Ends the drag (dropped or not): a slot moved but not dropped goes back where it was. */
  const finish = () => {
    if (draggingId === undefined) return;
    const tile = draggedTile;
    const from = origin;
    const putBack = !dropped && slotMoved();
    draggingId = undefined;
    clearMark();
    for (const dragged of doc.querySelectorAll('.tile--dragging')) dragged.classList.remove('tile--dragging');
    tile?.classList.remove('tile--dragging');
    draggedTile = undefined;
    origin = undefined;
    anchor = undefined;
    dropped = false;
    if (putBack && tile && from) {
      const next = from.next && from.next.parentNode === from.parent ? from.next : null;
      if (tile.isConnected && from.parent.isConnected) slide(doc, () => from.parent.insertBefore(tile, next));
      else options.redraw?.();
    }
    options.end();
  };

  root.addEventListener('dragstart', (event) => {
    const tile = (event.target as Element | null)?.closest<HTMLElement>(TILES);
    const id = tile ? options.draggableId(tile) : undefined;
    if (!tile || id === undefined || !event.dataTransfer || !tile.parentNode) {
      event.preventDefault();
      return;
    }
    draggingId = id;
    draggedTile = tile;
    origin = { parent: tile.parentNode, next: tile.nextSibling };
    anchor = undefined;
    dropped = false;
    options.start();
    event.dataTransfer.effectAllowed = 'move';
    // Some data is needed for the drag to start; nothing useful is offered to other pages.
    event.dataTransfer.setData('application/x-bookmark-tile', id);
    // Chrome pictures the tile being dragged when this handler returns; it turns into the empty
    // slot only after that.
    requestAnimationFrame(() => {
      if (draggedTile === tile) tile.classList.add('tile--dragging');
    });
    // On the tile itself, not the list: the slot moves between lists, and the end of the drag
    // reaches the tile wherever it is.
    tile.addEventListener('dragend', finish, { once: true });
  });
  /**
   * Over a list while dragging: says whether a drop is taken there and shows where it goes. Also on
   * dragenter: when the element under the pointer changes (the slot moving under it), Chrome takes a
   * drop there only if dragenter was accepted, before any dragover.
   */
  const over = (event: DragEvent) => {
    if (draggingId === undefined) return;
    clearMark();
    if ((options.live?.() ?? false) && onSlot(event)) {
      // On the slot: the drop stays there.
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
      return;
    }
    const found = resolve(draggingId, event);
    if (!found) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    if (slotsBeside(found)) moveSlot(found.target, found.placement);
    else {
      marked = found.target;
      marked.classList.add(`drop-${found.placement}`);
    }
  };
  root.addEventListener('dragenter', over);
  root.addEventListener('dragover', over);
  root.addEventListener('dragleave', (event) => {
    if (!root.contains(event.relatedTarget as Node | null)) clearMark();
  });
  root.addEventListener('drop', (event) => {
    const id = draggingId;
    clearMark();
    if (id === undefined) return;
    if ((options.live?.() ?? false) && onSlot(event)) {
      event.preventDefault();
      // Where the slot was last put; a slot never moved is dropped where it started (no change).
      if (!anchor || !slotMoved()) return;
      dropped = true;
      options.drop(id, anchor.target, anchor.placement);
      return;
    }
    const found = resolve(id, event);
    if (!found) return;
    event.preventDefault();
    dropped = true;
    options.drop(id, found.target, found.placement);
  });
}
