import { describe, expect, it, vi } from 'vitest';
import { TagsChanged, UndoKeeper } from '../../src/gallery/undo';
import { MAX_TAGS, normalizeTags } from '../../src/storage/metadata-store';

describe('UndoKeeper (080)', () => {
  it('keeps the one before after all when none of the changes begun over each other was made', () => {
    const undo = new UndoKeeper();
    const before = vi.fn();
    // Two photos chosen one after the other, neither of which can be read, in either order.
    for (const order of [[0, 1], [1, 0]]) {
      undo.keep('‘A’ 지우기', before);
      const failed = [undo.forget(), undo.forget()];
      failed[order[0]!]!();
      expect(undo.run()).toBe(false);
      failed[order[1]!]!();
      expect(undo.run()).toBe(true);
    }
    expect(before).toHaveBeenCalledTimes(2);

    // Undone since, it does not come back with the next one that fails.
    undo.forget()();
    expect(undo.run()).toBe(false);

    // One of them made (the other's end alone is told), it is not undone in its place.
    undo.keep('‘A’ 지우기', before);
    undo.forget();
    undo.forget()();
    expect(undo.run()).toBe(false);
    undo.forget()();
    expect(undo.run()).toBe(false);
    expect(before).toHaveBeenCalledTimes(2);
  });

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

  it('keeps the one before after all when that change was not made, unless a newer one was, or it was undone', () => {
    const undo = new UndoKeeper();
    const [before, newer] = [vi.fn(), vi.fn()];
    undo.keep('‘A’ 지우기', before);
    undo.forget()();
    expect(undo.run()).toBe(true);
    expect(before).toHaveBeenCalledTimes(1);

    undo.keep('‘A’ 지우기', before);
    const afterNewer = undo.forget();
    undo.keep('‘B’ 옮기기', newer);
    afterNewer();
    expect(undo.run()).toBe(true);
    expect(newer).toHaveBeenCalledTimes(1);
    expect(undo.run()).toBe(false);

    // A newer one with no way back is one as well.
    undo.keep('‘A’ 지우기', before);
    const afterAnother = undo.forget();
    undo.forget();
    afterAnother();
    expect(undo.run()).toBe(false);

    const toast = undo.keep('‘A’ 지우기', before);
    const afterPress = undo.forget();
    toast.run();
    afterPress();
    expect(undo.run()).toBe(false);
  });
});

describe('TagsChanged (080)', () => {
  /** An editor open on the tags `tags`; `type` is a save made in it, `elsewhere` a change it only shows. */
  function editor(...tags: string[]) {
    let now = tags;
    const changed = new TagsChanged();
    const type = (...next: string[]) => {
      changed.saving(now);
      now = next;
      changed.saved(now);
    };
    const elsewhere = (...next: string[]) => (now = next);
    return { type, elsewhere, edit: () => changed.edit(now) };
  }

  it('goes from the tags before the first save to those after the last; nothing when they are the same, or never saved', () => {
    const one = editor('A');
    expect(one.edit()).toBeUndefined();
    one.type('A', 'B');
    one.type('A', 'B', 'C');
    expect(one.edit()).toEqual({ before: ['A'], after: ['A', 'B', 'C'] });
    one.type('A');
    expect(one.edit()).toBeUndefined();
  });

  it('leaves out what was changed elsewhere, before, between and after the saves here', () => {
    const only = editor('A');
    only.elsewhere('A', '남');
    expect(only.edit()).toBeUndefined();

    const before = editor('A');
    before.elsewhere('A', '남');
    before.type('A', '남', 'B');
    expect(before.edit()).toEqual({ before: ['A', '남'], after: ['A', '남', 'B'] });

    const after = editor('A', '옛');
    after.type('A', '옛', 'B');
    after.elsewhere('A', 'B', '남');
    expect(after.edit()).toEqual({ before: ['A', '남'], after: ['A', 'B', '남'] });

    const between = editor('A');
    between.type('A', 'B');
    between.elsewhere('남', 'A', 'B');
    between.type('남', 'A', 'B', 'C');
    between.elsewhere('남', 'B', 'C');
    expect(between.edit()).toEqual({ before: ['남'], after: ['남', 'B', 'C'] });
  });

  it('gives back a tag taken off here, not one taken off elsewhere meanwhile', () => {
    const tags = editor('A', 'B', 'C');
    tags.type('A', 'C');
    tags.elsewhere('A');
    expect(tags.edit()).toEqual({ before: ['A', 'B'], after: ['A'] });
  });

  it('has nothing to go back to when one taken off here has no room beside those given elsewhere since', () => {
    const ten = Array.from({ length: MAX_TAGS }, (_, i) => `${i + 1}`);
    const full = editor(...ten);
    full.type(...ten.slice(1));
    full.elsewhere(...ten.slice(1), '남');
    expect(full.edit()).toEqual({ before: [...ten.slice(1), '남'], after: [...ten.slice(1), '남'] });
    // Two taken off, one given: neither comes back alone.
    const two = editor(...ten);
    two.type(...ten.slice(2));
    two.elsewhere(...ten.slice(2), '남');
    expect(two.edit()).toEqual({ before: [...ten.slice(2), '남'], after: [...ten.slice(2), '남'] });
    // As many as there is room for in all.
    const room = editor(...ten.slice(1));
    room.type(...ten.slice(2));
    room.elsewhere(...ten.slice(2), '남');
    expect(room.edit()).toEqual({ before: [...ten.slice(1), '남'], after: [...ten.slice(2), '남'] });
    // One given elsewhere in another letter case is the one taken off here: no more than there were.
    const spelled = editor('AI', ...ten.slice(1));
    spelled.type(...ten.slice(2));
    spelled.elsewhere(...ten.slice(2), 'ai');
    expect(normalizeTags(spelled.edit()!.before)).toEqual(['AI', ...ten.slice(1)]);
  });
});
