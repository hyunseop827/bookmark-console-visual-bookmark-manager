import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BADGE_MS, showBadge } from '../../src/background/badge';

describe('showBadge (037, 078)', () => {
  /** What the toolbar button of each tab shows: its badge and its tooltip. */
  let shown: Map<number, { text?: string; title?: string; color?: string }>;
  /** Tabs closed meanwhile: Chrome refuses to change their button. */
  let closed: Set<number>;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    shown = new Map();
    closed = new Set();
    const change = async ({ tabId, ...what }: { tabId: number; text?: string; title?: string; color?: string }) => {
      if (closed.has(tabId)) throw new Error(`No tab with id: ${tabId}.`);
      shown.set(tabId, { ...shown.get(tabId), ...what });
    };
    // Not vi.fn: it handles what it returns, so a refusal nothing catches would go unseen.
    vi.stubGlobal('chrome', { action: { setBadgeBackgroundColor: change, setBadgeText: change, setTitle: change } });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows ✓ or ! with why, then the button as it was', async () => {
    for (const { ok, text, color, title } of [
      { ok: true, text: '✓', color: '#2f6fe4', title: '북마크 썸네일로 저장했습니다.' },
      { ok: false, text: '!', color: '#cf3159', title: '북마크한 페이지가 아닙니다. 먼저 북마크해 주세요.' },
    ]) {
      await showBadge(3, ok, title);
      expect(shown.get(3)).toEqual({ text, title, color });
      await vi.advanceTimersByTimeAsync(BADGE_MS - 1);
      expect(shown.get(3)).toMatchObject({ text, title });
      await vi.advanceTimersByTimeAsync(1);
      // The button's own tooltip (manifest default_title) again.
      expect(shown.get(3)).toMatchObject({ text: '', title: '북마크 콘솔 열기' });
    }
  });

  it('shows a result that comes right after another for its full time, and each tab’s apart', async () => {
    await showBadge(3, false, '먼저');
    await vi.advanceTimersByTimeAsync(BADGE_MS - 1000);
    await showBadge(3, true, '나중');
    await showBadge(4, true, '다른 탭');
    // The first result's time is over: the second still shows.
    await vi.advanceTimersByTimeAsync(BADGE_MS - 1);
    expect(shown.get(3)).toMatchObject({ text: '✓', title: '나중' });
    expect(shown.get(4)).toMatchObject({ text: '✓', title: '다른 탭' });
    await vi.advanceTimersByTimeAsync(1);
    expect(shown.get(3)).toMatchObject({ text: '', title: '북마크 콘솔 열기' });
    expect(shown.get(4)).toMatchObject({ text: '', title: '북마크 콘솔 열기' });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does nothing without a tab, or for a tab closed before or meanwhile', async () => {
    await showBadge(undefined, true, '');
    closed.add(5);
    await showBadge(5, true, '닫힌 탭');
    expect(shown.size).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
    await showBadge(6, true, '곧 닫힐 탭');
    closed.add(6);
    // Putting the button back is refused; nothing is thrown (an unhandled rejection would fail the run).
    await vi.advanceTimersByTimeAsync(BADGE_MS);
    expect(shown.get(6)).toMatchObject({ text: '✓' });
  });
});
