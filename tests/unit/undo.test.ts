import { describe, expect, it, vi } from 'vitest';
import { UndoKeeper } from '../../src/gallery/undo';

describe('UndoKeeper (080)', () => {
  it('goes back from the change made last, once, and names it', () => {
    const undo = new UndoKeeper();
    const [first, second] = [vi.fn(), vi.fn()];
    undo.keep('‘A’ 지우기', first);
    undo.keep('‘B’ 옮기기', second);
    expect(undo.run()).toBe(true);
    expect(second).toHaveBeenCalledWith('되돌렸습니다: ‘B’ 옮기기');
    // Nothing is kept of the one before it.
    expect(undo.run()).toBe(false);
    expect(first).not.toHaveBeenCalled();
  });

  it('the toast’s button goes back from its own change, also once a newer one is kept', () => {
    const undo = new UndoKeeper();
    const [first, second] = [vi.fn(), vi.fn()];
    const toast = undo.keep('‘A’ 지우기', first);
    undo.keep('‘B’ 옮기기', second);
    toast.run();
    expect(first).toHaveBeenCalledWith('되돌렸습니다.');
    // The newer one is still the keys’.
    expect(undo.run()).toBe(true);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('pressed in the toast, a change is not undone again by the keys', () => {
    const undo = new UndoKeeper();
    const run = vi.fn();
    undo.keep('‘A’ 지우기', run).run();
    expect(undo.run()).toBe(false);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('after a change with no way back, the one before it is not undone in its place', () => {
    const undo = new UndoKeeper();
    const run = vi.fn();
    undo.keep('‘A’ 지우기', run);
    undo.forget();
    expect(undo.run()).toBe(false);
    expect(run).not.toHaveBeenCalled();
  });
});
