// The way back from the last change made in this tab (080). Only the newest change's is kept: Ctrl+Z (⌘Z on
// a Mac) runs it, after the toast with its 되돌리기 is gone too. Older ones are not, as bookmarks and tags
// also change in other tabs and on other PCs: going back step by step would write over what changed there.
import { t } from './i18n';

/** Puts a change back, then says `said`, or why it could not. */
type WayBack = (said: string) => void;

export class UndoKeeper {
  private kept: { what: string; run: WayBack } | undefined;

  /**
   * Keeps `run` for the change just made, in place of the one before (`what` names the change for who
   * presses the keys once its toast is gone: "‘음악’ 옮기기"). Returns the toast's 되돌리기 for it, which
   * goes back from that very change, a newer one kept or not.
   */
  keep(what: string, run: WayBack): { label: string; run: () => void } {
    const kept = { what, run };
    this.kept = kept;
    return {
      label: t('common.undo'),
      run: () => {
        if (this.kept === kept) this.kept = undefined;
        run(t('restore.done'));
      },
    };
  }

  /**
   * The change just made (a thumbnail, a cleanup) has no way back, or one is only being made: nothing is
   * kept, so that the keys never go back from an older change in its place.
   */
  forget(): void {
    this.kept = undefined;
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
