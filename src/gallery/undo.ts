// The way back from the last change made in this tab (080). Only the newest change's is kept: Ctrl+Z (⌘Z on
// a Mac) runs it, after the toast with its 되돌리기 is gone too. Older ones are not, as bookmarks and tags
// also change in other tabs and on other PCs: going back step by step would write over what changed there.
import { MAX_TAGS, uniqueTags } from '../storage/metadata-store';
import { t } from './i18n';

/** Puts a change back, then says `said`, or why it could not. */
type WayBack = (said: string) => void;

/**
 * What one tag editor changes of a bookmark's tags, from its first save to its last (080). What changes them
 * meanwhile elsewhere (another PC, the quick add's window), which the open editor shows, is no part of it:
 * going back leaves that as it is.
 */
export class TagsChanged {
  private before: string[] | undefined;
  private after: string[] = [];

  /** Before each save: the tags as they are. */
  saving(now: string[]): void {
    this.before = this.before === undefined ? now : this.withOthers(this.before, now);
  }

  /** After each save: the tags as it left them. */
  saved(now: string[]): void {
    this.after = now;
  }

  /**
   * From what to what they changed here, with the tags `now`; undefined when nothing did. With no room for a
   * tag taken off here beside those given elsewhere since (MAX_TAGS), there is nothing to go back to: `now`.
   */
  edit(now: string[]): { before: string[]; after: string[] } | undefined {
    if (this.before === undefined) return undefined;
    const before = this.withOthers(this.before, now);
    if (before.length === now.length && before.every((tag, index) => tag === now[index])) return undefined;
    return { before: uniqueTags(before).length > MAX_TAGS ? now : before, after: now };
  }

  /** `tags` with what changed elsewhere since the last save here (from `after` to `now`) changed in them too. */
  private withOthers(tags: string[], now: string[]): string[] {
    const kept = tags.filter((tag) => !this.after.includes(tag) || now.includes(tag));
    return [...kept, ...now.filter((tag) => !this.after.includes(tag) && !kept.includes(tag))];
  }
}

/** A change made (`what`) and how to go back from it; `undone` once its toast's button did. */
interface Kept {
  what: string;
  run: WayBack;
  undone?: boolean;
}

export class UndoKeeper {
  private kept: Kept | undefined;
  /** How many changes were made so far, with a way back or without. */
  private made = 0;

  /**
   * Keeps `run` for the change just made, in place of the one before (`what` names the change for who
   * presses the keys once its toast is gone: "‘음악’ 옮기기"). Returns the toast's 되돌리기 for it, which
   * goes back from that very change, a newer one kept or not.
   */
  keep(what: string, run: WayBack): { label: string; run: () => void } {
    const kept: Kept = { what, run };
    this.kept = kept;
    this.made += 1;
    return {
      label: t('common.undo'),
      run: () => {
        if (this.kept === kept) this.kept = undefined;
        kept.undone = true;
        run(t('restore.done'));
      },
    };
  }

  /**
   * The change just made (a thumbnail, a cleanup) has no way back, or one is only being made: nothing is
   * kept, so that the keys never go back from an older change in its place. Returns how to keep the older one
   * after all, when the change was not made (a photo that could not be saved): unless a newer one was made, or
   * it was undone, meanwhile.
   */
  forget(): () => void {
    const { kept } = this;
    const made = (this.made += 1);
    this.kept = undefined;
    return () => {
      if (kept && !kept.undone && this.made === made) this.kept = kept;
    };
  }

  /** Runs the way back kept, once; false when there is none. */
  run(): boolean {
    const kept = this.kept;
    if (!kept) return false;
    this.kept = undefined;
    kept.run(t('restore.doneWhat', { what: kept.what }));
    return true;
  }
}
