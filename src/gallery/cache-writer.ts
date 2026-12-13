// Writes the answers of the pictures fetched from the web (web previews, playlist thumbnails) to their
// cache in chrome.storage.local together (076): the answers that come in about the same time go in one
// write, not one write each. It is a cache only: answers not written yet when the page goes away are
// asked again the next time.

/** Answers are written this long after the first of them not written yet. */
export const SAVE_DELAY_MS = 1000;

/** The part of chrome.storage.local written (a fake implements it in unit tests). */
export interface WritableArea {
  set(items: Record<string, unknown>): Promise<void>;
}

export class CacheWriter {
  private unsaved: Record<string, unknown> = {};
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly area: WritableArea) {}

  /** Writes `value` under `key` with the others given before the write (SAVE_DELAY_MS). */
  write(key: string, value: unknown): void {
    this.unsaved[key] = value;
    this.timer ??= setTimeout(() => void this.flush(), SAVE_DELAY_MS);
  }

  /** Writes what is not written yet, now (also when the page goes away). A failed write is let go: kept in memory for the page. */
  async flush(): Promise<void> {
    clearTimeout(this.timer);
    this.timer = undefined;
    const items = this.unsaved;
    this.unsaved = {};
    if (Object.keys(items).length === 0) return;
    try {
      await this.area.set(items);
    } catch {
      // Kept in memory for this page; asked again next time.
    }
  }
}
