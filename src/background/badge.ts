// The toolbar button's badge after something done on a page from its menu or a shortcut (037's capture,
// 078's quick add): ✓, or ! with why as the button's tooltip, on that tab only, for a while.
// The words follow Chrome's language (i18n.ts: no choice is kept where the worker runs).
import { t } from '../gallery/i18n';

/** What the toolbar badge shows after a capture or a quick add, and for how long. */
export const BADGE_DONE = '✓';
export const BADGE_FAILED = '!';
export const BADGE_MS = 4000;

/** The pending reset of each tab's badge: a new result replaces it, so each result shows its full time. */
const badgeResets = new Map<number, ReturnType<typeof setTimeout>>();

/**
 * Shows a result on the toolbar button of tab `tabId` for BADGE_MS: ✓ (`ok`) or !, with `title` as the
 * button's tooltip, then the button as it was.
 */
export async function showBadge(tabId: number | undefined, ok: boolean, title: string): Promise<void> {
  if (tabId === undefined) return;
  clearTimeout(badgeResets.get(tabId));
  badgeResets.delete(tabId);
  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: ok ? '#2f6fe4' : '#cf3159' });
    await chrome.action.setBadgeText({ tabId, text: ok ? BADGE_DONE : BADGE_FAILED });
    await chrome.action.setTitle({ tabId, title });
    const reset = setTimeout(() => {
      badgeResets.delete(tabId);
      // The tab may be gone by then.
      void chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {});
      // The toolbar button's own tooltip (manifest default_title, in Chrome's language as here).
      void chrome.action.setTitle({ tabId, title: t('action.title') }).catch(() => {});
    }, BADGE_MS);
    badgeResets.set(tabId, reset);
  } catch {
    // The tab closed meanwhile.
  }
}
