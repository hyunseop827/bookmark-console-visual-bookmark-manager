// Moving between tiles and tags with the keyboard. The functions here only decide where a key goes;
// the gallery reads the tiles' places and moves the focus.

/** Where a tile is laid out (its place without transforms, so moving tiles do not skew it). */
export interface TileBox {
  left: number;
  top: number;
  width: number;
}

/** Tiles whose tops differ by no more than this are in one row. */
const ROW_TOLERANCE = 4;

/**
 * Where `key` goes from tile `current` among `boxes` (the visible tiles, in their order): the index of
 * the tile to focus, `'above'` when ArrowUp is pressed on the first row (the rail of tags may take
 * it, or 보여 줄 것 in 태그, 078), or undefined when the key does not move (an edge, or not a moving
 * key).
 * ArrowLeft/ArrowRight go to the previous or next tile, Home/End to the first or last. ArrowUp and
 * ArrowDown go to the row above or below, to the tile whose middle is nearest across; in the list,
 * where every tile is a row, that is the previous or next tile.
 */
export function tileTarget(boxes: readonly TileBox[], current: number, key: string): number | 'above' | undefined {
  const here = boxes[current];
  if (!here) return undefined;
  const last = boxes.length - 1;
  switch (key) {
    case 'ArrowLeft':
      return current > 0 ? current - 1 : undefined;
    case 'ArrowRight':
      return current < last ? current + 1 : undefined;
    case 'Home':
      return current === 0 ? undefined : 0;
    case 'End':
      return current === last ? undefined : last;
    case 'ArrowUp':
    case 'ArrowDown': {
      const down = key === 'ArrowDown';
      const rows = boxes
        .map((box) => box.top)
        .filter((top) => (down ? top > here.top + ROW_TOLERANCE : top < here.top - ROW_TOLERANCE));
      if (rows.length === 0) return down ? undefined : 'above';
      const rowTop = down ? Math.min(...rows) : Math.max(...rows);
      const middle = here.left + here.width / 2;
      let best: number | undefined;
      let bestDistance = Infinity;
      boxes.forEach((box, index) => {
        if (Math.abs(box.top - rowTop) > ROW_TOLERANCE) return;
        const distance = Math.abs(box.left + box.width / 2 - middle);
        if (distance < bestDistance) {
          best = index;
          bestDistance = distance;
        }
      });
      return best;
    }
    default:
      return undefined;
  }
}

/**
 * Where `key` goes along the rail's tags (059), from `current` of `count`: the index to focus,
 * `'below'` for ArrowDown (to the tiles), or undefined when it does not move.
 */
export function categoryTarget(count: number, current: number, key: string): number | 'below' | undefined {
  switch (key) {
    case 'ArrowLeft':
      return current > 0 ? current - 1 : undefined;
    case 'ArrowRight':
      return current < count - 1 ? current + 1 : undefined;
    case 'Home':
      return current === 0 ? undefined : 0;
    case 'End':
      return current === count - 1 ? undefined : count - 1;
    case 'ArrowDown':
      return 'below';
    default:
      return undefined;
  }
}
