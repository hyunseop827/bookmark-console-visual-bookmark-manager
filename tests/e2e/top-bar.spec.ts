// The top bar (061): the search pill, the clock and 설정 in a band across the whole window that stays at
// the top of the screen, apart from the dock and the tiles below it; folder windows stay below it and
// the settings come over them; who made it at the bottom of the settings. The app's icon (071) in the
// tab, at the left end of the bar and in the settings' about block.
import { readFileSync } from 'node:fs';
import type { Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

/** A folder with a bookmark in it, then `count` bookmarks: enough to scroll the page. */
async function seed(worker: Worker, count: number) {
  return worker.evaluate(async (count) => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    await chrome.bookmarks.create({ parentId: music.id, title: '재즈', url: 'https://jazz.example/' });
    for (let i = 0; i < count; i += 1) await chrome.bookmarks.create({ parentId: '1', title: `B${i}`, url: `https://b${i}.example/` });
    return { music: music.id };
  }, count);
}

async function openGallery(page: Page, extensionId: string, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

/** The extension's version, as its manifest has it. */
const VERSION = (JSON.parse(readFileSync('src/manifest.json', 'utf8')) as { version: string }).version;

/** Where `selector` is on the screen now. */
const rectOf = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((element) => {
    const box = element.getBoundingClientRect();
    return { x: box.x, y: box.y, width: box.width, height: box.height, right: box.right, bottom: box.bottom };
  });

test('the header is a bar of its own across the whole window that stays at the top, the dock and the tiles below it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, 80);
  const page = await context.newPage();
  await openGallery(page, extensionId, { width: 1440, height: 1000 });
  const bar = await rectOf(page, '.gallery-header');
  expect([bar.x, bar.y, bar.width]).toEqual([0, 0, 1440]);
  // Its own glass (a see-through color, blurred) and a line along its bottom, on a layer of its own:
  // not on the header itself, which would then hold the fixed settings panel inside it.
  const look = await page.locator('.gallery-header').evaluate((header) => {
    const layer = getComputedStyle(header, '::before');
    return {
      position: getComputedStyle(header).position,
      own: getComputedStyle(header).backdropFilter,
      background: layer.backgroundColor,
      blur: layer.backdropFilter,
      border: [layer.borderBottomWidth, layer.borderBottomStyle],
      width: layer.width,
    };
  });
  expect(look.position).toBe('sticky');
  expect(look.own).toBe('none');
  expect(look.background).not.toBe('rgba(0, 0, 0, 0)');
  expect(look.background).toMatch(/^rgba\(/);
  expect(look.blur).toContain('blur');
  expect(look.border).toEqual(['1px', 'solid']);
  expect(look.width).toBe('1440px');
  // The search pill, the clock and 설정 are in it.
  for (const selector of ['.gallery-search-box', '.home-clock', '#palette-button']) {
    const box = await rectOf(page, selector);
    expect(box.y, selector).toBeGreaterThanOrEqual(bar.y);
    expect(box.bottom, selector).toBeLessThanOrEqual(bar.bottom);
  }
  // The clock as it was (055): the time large and thin, the date on the line under it.
  expect(await page.locator('#clock').evaluate((clock) => parseFloat(getComputedStyle(clock).fontSize))).toBeGreaterThanOrEqual(28);
  expect(await page.locator('#clock').evaluate((clock) => Number(getComputedStyle(clock).fontWeight))).toBeLessThanOrEqual(300);
  const time = await rectOf(page, '#clock');
  expect((await rectOf(page, '#clock-date')).y).toBeGreaterThanOrEqual(time.bottom - 1);
  // The dock and the tiles start below it: the dock's top is under the bar's bottom, not across it.
  const dock = await rectOf(page, '#dock');
  expect(dock.y).toBeGreaterThan(bar.bottom);
  expect((await rectOf(page, '.section-title')).y).toBeGreaterThan(bar.bottom);
  expect((await rectOf(page, '#cards .folder-card')).y).toBeGreaterThan(bar.bottom);

  // Scrolled down: the bar stays at the top, the tiles go under it, and the dock stays where it was,
  // below the bar.
  await page.evaluate(() => window.scrollTo(0, 1500));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(1500);
  await page.waitForTimeout(150);
  expect(await rectOf(page, '.gallery-header')).toEqual(bar);
  const scrolledDock = await rectOf(page, '#dock');
  expect(scrolledDock.y).toBeGreaterThan(bar.bottom);
  expect(scrolledDock).toEqual(dock);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest('.gallery-header') !== null, [700, bar.bottom - 4])).toBe(true);
  // The bar keeps its glass over the tiles under it.
  expect(await page.locator('.gallery-header').evaluate((header) => getComputedStyle(header, '::before').backgroundColor)).toBe(look.background);
  // A tile scrolled into view from above (as a new folder is) stops below the bar, not under it.
  await page.locator('#cards .folder-card').evaluate((tile) => tile.scrollIntoView({ block: 'nearest' }));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect((await rectOf(page, '#cards .folder-card')).y).toBeGreaterThanOrEqual(bar.bottom);
  // So does what Shift+Tab reaches in the row of tiles above, under the bar: from the first tile of a
  // row just below the bar, the last tile of the row before it.
  await page.evaluate(() => window.scrollTo(0, 1500));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(1500);
  const first = await page.evaluate((barBottom) => {
    const link = [...document.querySelectorAll<HTMLElement>('#cards .card .card-link')].find(
      (link) => link.closest('.card')!.getBoundingClientRect().top > 300,
    )!;
    link.focus({ preventScroll: true });
    window.scrollBy(0, link.closest('.card')!.getBoundingClientRect().top - barBottom - 10);
    return link.title;
  }, bar.bottom);
  await page.keyboard.press('Shift+Tab');
  const reached = await page.evaluate(() => {
    const element = document.activeElement as HTMLElement;
    return { inCards: element.closest('#cards') !== null, title: element.title, top: element.getBoundingClientRect().top };
  });
  expect(reached.inCards).toBe(true);
  expect(reached.title).not.toBe(first);
  expect(reached.top).toBeGreaterThanOrEqual(bar.bottom);

  // Focus coming into the bar (the search field by its key, 설정 again as its panel closes) leaves the
  // page where it is: the bar is on the screen all the time.
  await page.evaluate(() => window.scrollTo(0, 1500));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(1500);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('/');
  await expect(page.locator('#search')).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(1500);
  await page.locator('#palette-button').click();
  await expect(page.locator('#palette')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#palette')).toBeHidden();
  await expect(page.locator('#palette-button')).toBeFocused();
  await page.waitForTimeout(150);
  expect(await page.evaluate(() => window.scrollY)).toBe(1500);
});

test('보여 줄 것 (078) is beside the search field, never narrower than 200px from 721px; narrow, only its icons, the names their labels; from 720px in the field’s row', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker, 3);
  const page = await context.newPage();
  // A Wednesday in September: one of the longest dates in English.
  await page.clock.setFixedTime(new Date(2026, 8, 30, 12, 59));
  await openGallery(page, extensionId, { width: 1440, height: 900 });
  const layout = async () => ({
    field: await rectOf(page, '#search-box'),
    choices: await rectOf(page, '#show-switch'),
    tools: await rectOf(page, '.gallery-tools'),
    clock: await rectOf(page, '.home-clock'),
    scroll: await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  });
  const names = page.locator('#show-switch .show-choice-name');
  for (const language of ['ko', 'en']) {
    await page.evaluate((language) => localStorage.setItem('gallery.language', language), language);
    await page.reload();
    await expect(page.locator('body[data-ready="true"]')).toBeVisible();
    // With the sync warning too (shown only when saving has a problem, 051), which widens the status.
    for (const warning of [false, true]) {
      await page.evaluate((warning) => {
        document.querySelector<HTMLElement>('.home-sync')!.hidden = !warning;
      }, warning);
      if (warning) await expect(page.locator('.home-sync')).toHaveText(language === 'en' ? 'Check saving' : '저장 확인 필요');
      for (const width of [1440, 1200, 1100, 1000, 900, 860, 800, 760, 721]) {
        await page.setViewportSize({ width, height: 900 });
        const { field, choices, tools, scroll } = await layout();
        const at = `${language}${warning ? ' warning' : ''} ${width}`;
        expect(field.width, at).toBeGreaterThanOrEqual(200);
        // Right of the field in the middle of its height, or under it where even the icons have no
        // room beside it; never over the clock and 설정.
        const beside = choices.x >= field.right && Math.abs(choices.y + choices.height / 2 - (field.y + field.height / 2)) <= 1;
        const under = choices.y >= field.bottom && choices.x >= field.x - 1;
        expect(beside || under, at).toBe(true);
        expect(Math.max(field.right, choices.right), at).toBeLessThanOrEqual(tools.x);
        expect(scroll, at).toBe(0);
        // Beside it wherever there is room for the icons: always without the warning in Korean.
        if (language === 'ko' && !warning) expect(beside, at).toBe(true);
      }
    }
  }
  // Wide, each choice shows its icon and name; narrow, only the icons, the names kept as their labels
  // and titles (a screen reader reads the same).
  await page.evaluate(() => localStorage.setItem('gallery.language', 'ko'));
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const name of await names.all()) await expect(name).toBeVisible();
  await page.setViewportSize({ width: 860, height: 900 });
  for (const name of await names.all()) await expect(name).toBeHidden();
  const bookmarks = page.getByRole('radiogroup', { name: '보여 줄 것' }).getByRole('radio', { name: '북마크' });
  await expect(bookmarks).toBeVisible();
  await expect(bookmarks).toHaveAttribute('title', '북마크');
  expect(await bookmarks.evaluate((choice) => getComputedStyle(choice, '::before').width)).toBe('16px');
  // 720px and less: the search field's row, under the clock and 설정, all of it in the window.
  for (const width of [720, 600, 360]) {
    await page.setViewportSize({ width, height: 900 });
    const { field, choices, clock, scroll } = await layout();
    expect(Math.abs(choices.y + choices.height / 2 - (field.y + field.height / 2)), `${width}`).toBeLessThanOrEqual(1);
    expect(choices.x, `${width}`).toBeGreaterThanOrEqual(field.right);
    expect(field.y, `${width}`).toBeGreaterThanOrEqual(clock.bottom - 1);
    expect(choices.right, `${width}`).toBeLessThanOrEqual(width);
    expect(scroll, `${width}`).toBe(0);
  }
});

test('folder windows stay below the bar, first opened, moved up and made large, and the settings come over them', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker, 30);
  const page = await context.newPage();
  await openGallery(page, extensionId, { width: 1280, height: 800 });
  const barBottom = (await rectOf(page, '.gallery-header')).bottom;
  await page.locator(`#cards .folder-card[data-folder-id="${music}"] .folder-open`).dblclick();
  const panel = page.locator('#folder-window');
  await expect(panel).toBeVisible();
  await panel.evaluate((dialog) => Promise.all(dialog.getAnimations().map((animation) => animation.finished)));
  const top = async () => (await rectOf(page, '#folder-window')).y;
  // First opened.
  expect(await top()).toBeGreaterThanOrEqual(barBottom);
  // Moved up by its title bar, as far as it goes: still below the bar.
  const grab = await rectOf(page, '#folder-window-bar');
  await page.mouse.move(grab.x + grab.width / 2, grab.y + grab.height / 2);
  await page.mouse.down();
  await page.mouse.move(grab.x + grab.width / 2, 0, { steps: 6 });
  await page.mouse.up();
  expect(await top()).toBeGreaterThanOrEqual(barBottom);
  expect(await top()).toBeLessThan(barBottom + 16);
  // The page scrolled under it: the window and the bar stay where they are.
  await page.evaluate(() => window.scrollTo(0, 400));
  expect(await top()).toBeGreaterThanOrEqual(barBottom);
  expect((await rectOf(page, '.gallery-header')).y).toBe(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  // Made large: still below the bar, down to the bottom of the screen.
  await page.locator('#folder-maximize').click();
  await expect(page.locator('#folder-maximize')).toHaveAttribute('aria-pressed', 'true');
  const large = await rectOf(page, '#folder-window');
  expect(large.y).toBeGreaterThanOrEqual(barBottom);
  expect(large.bottom).toBeLessThanOrEqual(800);
  // Opened while the window is there, the settings panel comes over it (it used to be under it).
  await page.locator('#palette-button').click();
  await expect(page.locator('#palette')).toBeVisible();
  const settings = await rectOf(page, '#palette');
  const left = Math.max(settings.x, large.x);
  const right = Math.min(settings.right, large.right);
  const upper = Math.max(settings.y, large.y);
  const lower = Math.min(settings.bottom, large.bottom);
  expect(right - left).toBeGreaterThan(20);
  expect(lower - upper).toBeGreaterThan(20);
  const shown = await page.evaluate(
    ([x, y]) => {
      const element = document.elementFromPoint(x!, y!);
      return { palette: element?.closest('#palette') !== null, window: element?.closest('.folder-window') !== null };
    },
    [(left + right) / 2, (upper + lower) / 2],
  );
  expect(shown).toEqual({ palette: true, window: false });
  await page.keyboard.press('Escape');
  await expect(page.locator('#palette')).toBeHidden();

  // The bar grown while the window is open (a warning shown in it, as when the tags' storage is nearly
  // full): the window moves down below it, and back up when it goes.
  const warning = page.locator('#storage-warning');
  await warning.evaluate((element: HTMLElement) => {
    element.textContent = '태그 저장 공간이 거의 찼습니다.';
    element.hidden = false;
  });
  const grown = (await rectOf(page, '.gallery-header')).bottom;
  expect(grown).toBeGreaterThan(barBottom + 10);
  await expect.poll(top).toBeGreaterThanOrEqual(grown);
  expect((await rectOf(page, '#folder-window')).bottom).toBeLessThanOrEqual(800);
  await warning.evaluate((element: HTMLElement) => (element.hidden = true));
  await expect.poll(top).toBe(large.y);

  // Back to its own size, which is where it first opened (it was never resized).
  await page.locator('#folder-maximize').click();
  await expect(page.locator('#folder-maximize')).toHaveAttribute('aria-pressed', 'false');
  const own = await rectOf(page, '#folder-window');

  // A short screen, the bar one row or two: the window, large or not, stays all on the screen below
  // the bar (its least height gives way), so its corner and its bottom can still be reached.
  for (const size of [
    { width: 1280, height: 340 },
    { width: 700, height: 400 },
    { width: 700, height: 200 },
  ]) {
    await page.setViewportSize(size);
    for (const made of ['true', 'false']) {
      const maximize = page.locator('#folder-maximize');
      if ((await maximize.getAttribute('aria-pressed')) !== made) await maximize.click();
      await expect(maximize).toHaveAttribute('aria-pressed', made);
      await expect
        .poll(async () => {
          const bar = (await rectOf(page, '.gallery-header')).bottom;
          const box = await rectOf(page, '#folder-window');
          return { below: box.y >= bar, on: box.bottom <= size.height };
        })
        .toEqual({ below: true, on: true });
    }
  }
  // Next to no room below the bar: the window is only its border there, still below the bar, and its
  // own size is not lost (a size laid out smaller than the one given is not one the corner made).
  for (const height of [142, 140]) {
    await page.setViewportSize({ width: 700, height });
    await expect.poll(async () => (await rectOf(page, '#folder-window')).y).toBeGreaterThanOrEqual((await rectOf(page, '.gallery-header')).bottom);
    // Let a size the window took be seen (ResizeObserver, then a frame) before the screen grows again.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect.poll(() => rectOf(page, '#folder-window')).toEqual(own);
});

test('the settings end with how it was made and the maker’s GitHub link, reached by Tab before the panel closes, in English too', async ({
  context,
  extensionId,
}) => {
  // The link opens the maker's page in a new tab: answered here, so no request leaves the test.
  await context.route('https://github.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>GitHub</title>' }));
  const page = await context.newPage();
  await openGallery(page, extensionId, { width: 1440, height: 1000 });
  await page.locator('#palette-button').click();
  await expect(page.locator('#palette')).toBeVisible();
  // At the very bottom, right after the shortcuts row, 백업 (073), 저장 공간 (080) and 초기화 (066).
  await expect(page.locator('#palette > :last-child')).toHaveClass('palette-credit');
  await expect(page.locator('#shortcuts-button + #backup-button + #storage-button + #reset-button + .palette-credit')).toHaveCount(1);
  await expect(page.locator('.palette-credit-note')).toHaveText('Claude와 바이브 코딩으로 만들었습니다');
  const link = page.locator('#palette-credit-link');
  await expect(link).toHaveText('만든 이 · GitHub hyunseop827');
  await expect(link).toHaveAttribute('href', 'https://github.com/hyunseop827');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  // An about block (071): the app's icon at the left, the extension's name and version above the
  // two lines, beside it. The name in the page's language, as the tab's title (075).
  const icon = page.locator('.palette-credit > .palette-about-icon');
  await expect(icon).toHaveAttribute('src', '../icons/icon.svg');
  await expect(icon).toHaveAttribute('alt', '');
  await expect.poll(() => icon.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(120);
  await expect(page.locator('#palette-app-name')).toHaveText('북마크 콘솔');
  await expect(page.locator('#palette-version')).toHaveText(`버전 ${VERSION}`);
  const iconBox = await rectOf(page, '.palette-about-icon');
  expect([iconBox.width, iconBox.height]).toEqual([36, 36]);
  const lines = [];
  for (const selector of ['.palette-about', '.palette-credit-note', '#palette-credit-link']) lines.push(await rectOf(page, selector));
  for (const line of lines) expect(line.x).toBeGreaterThanOrEqual(iconBox.right);
  expect(lines[1]!.y).toBeGreaterThanOrEqual(lines[0]!.bottom - 1);
  expect(lines[2]!.y).toBeGreaterThanOrEqual(lines[1]!.bottom - 1);
  // Small and dim, under a faint line.
  const credit = page.locator('.palette-credit');
  await expect(credit).toHaveCSS('border-top-width', '1px');
  expect(await credit.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))).toBeLessThan(
    await page.locator('#shortcuts-button').evaluate((element) => parseFloat(getComputedStyle(element).fontSize)),
  );

  // Tab: the shortcuts row, 백업, 저장 공간, 초기화, then the link (the panel stays open), then out (the panel closes).
  await page.locator('#shortcuts-button').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#backup-button')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#storage-button')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#reset-button')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  await expect(page.locator('#palette')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#palette')).toBeHidden();

  // Pressed, it opens the maker's page in a new tab; the gallery stays.
  await page.locator('#palette-button').click();
  const tab = context.waitForEvent('page');
  await link.click();
  const opened = await tab;
  await opened.waitForLoadState();
  expect(opened.url()).toBe('https://github.com/hyunseop827');
  await opened.close();
  await page.bringToFront();
  expect(page.url()).toContain('/gallery/index.html');

  // In a narrow window it fits the panel: nothing sideways.
  await page.setViewportSize({ width: 320, height: 700 });
  if (await page.locator('#palette').isHidden()) await page.locator('#palette-button').click();
  // Placed again in the narrow window once it has its resize event.
  await expect.poll(async () => (await rectOf(page, '#palette')).right).toBeLessThanOrEqual(320);
  await page.locator('#palette').evaluate((panel) => (panel.scrollTop = panel.scrollHeight));
  const panelBox = await rectOf(page, '#palette');
  const linkBox = await rectOf(page, '#palette-credit-link');
  expect(linkBox.x).toBeGreaterThanOrEqual(panelBox.x);
  expect(linkBox.right).toBeLessThanOrEqual(panelBox.right);
  expect((await rectOf(page, '.palette-about-icon')).x).toBeGreaterThanOrEqual(panelBox.x);
  expect(await page.locator('#palette').evaluate((panel) => panel.scrollWidth <= panel.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);

  // In English.
  await page.evaluate(() => localStorage.setItem('gallery.language', 'en'));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await page.locator('#palette-button').click();
  await expect(page.locator('.palette-credit-note')).toHaveText('Vibe-coded with Claude');
  await expect(link).toHaveText('Made by hyunseop827 on GitHub');
  await expect(link).toHaveAttribute('href', 'https://github.com/hyunseop827');
  // The name in the page's language too (075).
  await expect(page.locator('#palette-app-name')).toHaveText('Bookmark Console');
  await expect(page.locator('#palette-version')).toHaveText(`Version ${VERSION}`);
});

test('the app’s icon (071): in the tab, and at the left end of the bar in the full layout, as a picture only', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await openGallery(page, extensionId, { width: 1440, height: 1000 });
  // The tab's icon: the drawing made for 16 px, and its double for screens of twice the pixels.
  const icons = await page.evaluate(() =>
    Promise.all(
      [...document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]')].map(async (link) => ({
        href: link.getAttribute('href'),
        sizes: link.sizes.value,
        type: link.type,
        found: (await fetch(link.href)).ok,
      })),
    ),
  );
  expect(icons).toEqual([
    { href: '../icons/icon-16.png', sizes: '16x16', type: 'image/png', found: true },
    { href: '../icons/icon-32.png', sizes: '32x32', type: 'image/png', found: true },
  ]);
  // First in the bar, before the search pill: a picture, with no words of its own (the hidden h1
  // names the page) and nothing to reach by Tab.
  const brand = page.locator('.gallery-bar > .gallery-brand');
  await expect(page.locator('.gallery-bar > :first-child')).toHaveClass('gallery-brand');
  await expect(brand).toHaveAttribute('src', '../icons/icon.svg');
  await expect(brand).toHaveAttribute('alt', '');
  await expect.poll(() => brand.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(120);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('북마크 콘솔');
  expect(await brand.evaluate((image) => image.tabIndex)).toBe(-1);
  for (const width of [1440, 1001]) {
    await page.setViewportSize({ width, height: 900 });
    const bar = await rectOf(page, '.gallery-header');
    const icon = await rectOf(page, '.gallery-brand');
    const search = await rectOf(page, '.gallery-search-box');
    expect([icon.x, icon.width, icon.height], `${width}`).toEqual([48, 34, 34]);
    expect(icon.right, `${width}`).toBeLessThan(search.x);
    expect(Math.abs(icon.y + icon.height / 2 - (search.y + search.height / 2)), `${width}`).toBeLessThanOrEqual(1);
    expect(icon.bottom, `${width}`).toBeLessThanOrEqual(bar.bottom);
  }
  // Not in narrower windows, with no dock either (1000px and less): the bar keeps its room, one row
  // or two.
  for (const width of [1000, 721, 720, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(brand, `${width}`).toBeHidden();
  }
});
