// The page's language (053): Korean or English, the browser's at first, chosen in the settings.
import type { Page, Worker } from '@playwright/test';
import { expect, openPalette, test } from './fixtures';

async function seed(worker: Worker) {
  await worker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: 'Work' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'Docs', url: 'https://docs.example/' });
    for (const title of ['Alpha', 'Beta']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** Every Hangul word the page shows or says: text, labels, titles, placeholders (option texts too). */
const hangul = (page: Page) =>
  page.evaluate(() => {
    const found = new Set<string>();
    const add = (text: string | null | undefined) => {
      for (const word of (text ?? '').match(/[\p{Script=Hangul}][\p{Script=Hangul}\s·]*/gu) ?? []) found.add(word.trim());
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) add(walker.currentNode.textContent);
    for (const element of document.querySelectorAll('*')) {
      for (const name of ['aria-label', 'title', 'placeholder']) add(element.getAttribute(name));
    }
    add(document.title);
    return [...found].sort();
  });

async function chooseLanguage(page: Page, value: string) {
  await openPalette(page);
  await Promise.all([page.waitForEvent('load'), page.locator('#palette-language').selectOption(value)]);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  // Opened again with the settings open on the language menu.
  await expect(page.locator('#palette')).toBeVisible();
  await expect(page.locator('#palette-language')).toBeFocused();
  await expect(page.locator('#palette-language')).toHaveValue(value);
}

test('the page follows the browser’s Korean at first, and English chosen in the settings is kept on this PC', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await openGallery(page, extensionId);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
  await expect(page.locator('#section-name')).toHaveText('전체 북마크');
  await openPalette(page);
  await expect(page.locator('#palette-language')).toHaveValue('auto');
  await expect(page.locator('#palette-language option')).toHaveText(['자동 (브라우저 언어)', '한국어', 'English']);

  await chooseLanguage(page, 'en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Bookmark Gallery');
  await expect(page.locator('#section-name')).toHaveText('All bookmarks');
  // The clock in English order: the time, then AM or PM small after it (055).
  expect(await page.locator('#clock > span').evaluateAll((spans) => spans.map((span) => span.className))).toEqual(['home-clock-digits', 'home-clock-period']);
  await expect(page.locator('#clock .home-clock-period')).toHaveText(/^[AP]M$/);
  await expect(page.locator('#search')).toHaveAttribute('placeholder', 'Search titles, addresses, #tags');
  await expect(page.locator('#palette-button')).toHaveText('Settings');
  await expect(page.locator('#view option')).toHaveText(['Small tiles', 'Medium tiles', 'Large tiles', 'List']);
  await expect(page.locator('.folder-card').first()).toContainText('1 bookmark');
  // The dock speaks English too.
  await page.locator('#cards .card', { hasText: 'Alpha' }).click({ position: { x: 20, y: 20 } });
  await expect(page.locator('#dock-kind')).toHaveText('Bookmark');
  await expect(page.locator('#dock-actions')).toContainText('Open in new tab');
  // So do the shortcuts window and the settings, which the page draws.
  await openPalette(page);
  await page.locator('#shortcuts-button').click();
  await expect(page.locator('#shortcuts-dialog')).toBeVisible();
  await expect(page.locator('#shortcuts-title')).toHaveText('Shortcuts');
  await expect(page.locator('#shortcuts-list')).toContainText('Go to search');
  await page.locator('#shortcuts-close').click();
  await openPalette(page);
  await expect(page.locator('#palette-language')).toHaveValue('en');
  // Nothing Korean is left but the language's own names (the bookmark bar, which Chrome names in its
  // own language, is not shown since 054).
  expect(await hangul(page)).toEqual(['언어', '한국어'].sort());

  // Kept after a reload (the settings closed then), and Korean again when chosen.
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(page.locator('#palette')).toBeHidden();
  await expect(page.locator('#section-name')).toHaveText('All bookmarks');
  await chooseLanguage(page, 'ko');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
  await expect(page.locator('#section-name')).toHaveText('전체 북마크');
  await expect(page.locator('#palette-button')).toHaveText('설정');
});

test('a long English date keeps the clock and the settings in one row, right of the search field when wide (055)', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  // A Wednesday in September: one of the longest dates in English.
  await page.clock.setFixedTime(new Date(2026, 8, 30, 12, 59));
  await page.addInitScript(() => localStorage.setItem('gallery.language', 'en'));
  await page.setViewportSize({ width: 1440, height: 900 });
  await openGallery(page, extensionId);
  await expect(page.locator('#clock-date')).toHaveText('Wednesday, September 30');
  const boxes = async () => ({
    search: (await page.locator('.gallery-search-box').boundingBox())!,
    clock: (await page.locator('.home-clock').boundingBox())!,
    settings: (await page.locator('#palette-button').boundingBox())!,
    bar: (await page.locator('.gallery-header').boundingBox())!,
    scroll: await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  });
  for (const width of [1440, 760, 740, 721]) {
    await page.setViewportSize({ width, height: 900 });
    const { search, clock, settings, bar, scroll } = await boxes();
    // The top bar across the whole window (061), all in it.
    expect([bar.x, bar.width], `${width}`).toEqual([0, width]);
    expect(search.y + search.height, `${width}`).toBeLessThanOrEqual(bar.y + bar.height);
    // One row: the clock and 설정 right of the search field.
    expect(clock.x, `${width}`).toBeGreaterThanOrEqual(search.x + search.width);
    expect(settings.x, `${width}`).toBeGreaterThan(clock.x + clock.width);
    expect(settings.y, `${width}`).toBeLessThan(search.y + search.height);
    expect(scroll, `${width}`).toBe(0);
    // The search field gives up width first: the date shows whole.
    expect(await page.locator('#clock-date').evaluate((date) => date.scrollWidth <= date.clientWidth + 1), `${width}`).toBe(true);
  }
  for (const width of [720, 360, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const { search, clock, settings, bar, scroll } = await boxes();
    // The top bar across the whole window (061), in two rows: the search field below, in it too; the
    // clock and 설정 side by side above it.
    expect([bar.x, bar.width], `${width}`).toEqual([0, width]);
    expect(search.y + search.height, `${width}`).toBeLessThanOrEqual(bar.y + bar.height);
    expect(search.y, `${width}`).toBeGreaterThanOrEqual(clock.y + clock.height - 1);
    expect(settings.x, `${width}`).toBeGreaterThan(clock.x + clock.width);
    expect(settings.y + settings.height / 2, `${width}`).toBeGreaterThan(clock.y);
    expect(settings.y + settings.height / 2, `${width}`).toBeLessThan(clock.y + clock.height);
    expect(scroll, `${width}`).toBe(0);
    if (width >= 360) expect(await page.locator('#clock-date').evaluate((date) => date.scrollWidth <= date.clientWidth + 1), `${width}`).toBe(true);
  }
  // The sync warning (shown only when saving has a problem, 051) goes under the clock when there is
  // no room beside it: never over it.
  await page.evaluate(() => {
    const line = document.querySelector<HTMLElement>('.home-sync')!;
    line.hidden = false;
    document.getElementById('sync-state')!.textContent = 'Check saving';
  });
  for (const width of [1440, 721, 360]) {
    await page.setViewportSize({ width, height: 900 });
    const time = (await page.locator('#clock').boundingBox())!;
    const date = (await page.locator('#clock-date').boundingBox())!;
    const sync = (await page.locator('.home-sync').boundingBox())!;
    const apart = (a: typeof time, b: typeof time) => a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1;
    expect(apart(time, sync) && apart(date, sync), `${width}`).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}`).toBe(0);
  }
  await page.evaluate(() => {
    document.querySelector<HTMLElement>('.home-sync')!.hidden = true;
  });
  await page.setViewportSize({ width: 320, height: 900 });
  // The time stays whole; only the date may end in an ellipsis in the narrowest window.
  expect(await page.locator('#clock').evaluate((clock) => clock.scrollWidth <= clock.clientWidth + 1)).toBe(true);
});
