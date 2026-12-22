// Launches Chromium with dist/ loaded as an unpacked extension.
import { chromium, test as base, type BrowserContext, type Locator, type Page, type Worker } from '@playwright/test';
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const extensionPath = path.join(root, 'dist');

/**
 * Bundles a source module and installs its exports in the service worker or an extension page as
 * `globalThis[name]`, so tests can call the real code. The toolbar button itself cannot be clicked
 * from Playwright.
 */
export async function installModule(target: Worker | Page, entry: string, name: string): Promise<void> {
  const result = await build({
    entryPoints: [path.join(root, entry)],
    bundle: true,
    format: 'iife',
    globalName: name,
    target: 'chrome116',
    write: false,
  });
  const code = result.outputFiles[0]?.text;
  if (!code) throw new Error(`could not bundle ${entry}`);
  const script = `${code}\nglobalThis.${name} = ${name};`;
  if ('mainFrame' in target) await target.evaluate(script);
  else await target.evaluate(script);
}

export const test = base.extend<{ context: BrowserContext; serviceWorker: Worker; extensionId: string; keepWelcome: boolean }>({
  // The first install opens the welcome in a tab of its own (068): closed before the test, so the
  // tests start with no gallery tab, unless the test keeps it.
  keepWelcome: [false, { option: true }],
  context: async ({ keepWelcome }, use) => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      // Tiles come in with a short animation; tests measure and press them where they end up.
      reducedMotion: 'reduce',
      // Narrow enough that the home has no dock (042): tiles keep their own bar of buttons, which
      // most tests press. Tests of the dock make the window wider.
      viewport: { width: 1000, height: 800 },
      // Korean, as the page's words are checked in Korean (053: the page follows the browser's
      // language). This sets the pages' language only. Chrome's own, which the service worker has,
      // does not come from --lang on a Mac or on Linux (measured, 079): a Mac's comes from its system
      // settings, Linux's from LANGUAGE (.github/workflows/check.yml). --lang is kept for Windows,
      // where Chrome reads it.
      locale: 'ko-KR',
      args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`, '--lang=ko'],
    });
    // By its page (the welcome takes #welcome from its address once shown). Looked for often, as every
    // test waits for it and it comes about 0.1 s after the launch (079).
    const isWelcome = (page: Page) => page.url().includes('/gallery/index.html');
    for (let tries = 0; tries < 500 && !context.pages().some(isWelcome); tries++) await new Promise((done) => setTimeout(done, 10));
    if (!keepWelcome) await Promise.all(context.pages().filter(isWelcome).map((page) => page.close()));
    await use(context);
    await context.close();
  },
  serviceWorker: async ({ context }, use) => {
    await use(context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker')));
  },
  extensionId: async ({ serviceWorker }, use) => {
    await use(new URL(serviceWorker.url()).host);
  },
});

export const expect = test.expect;

/** What a gallery of thousands of bookmarks may take to show: 5 s, more on GitHub's slower machine (079). */
export const THOUSANDS_MS = process.env.CI ? 15_000 : 5000;

/** From here, the tabs `page` asks Chrome for are kept instead of opened; the ones asked for so far (080). */
export async function keepTabs(page: Page): Promise<() => Promise<chrome.tabs.CreateProperties[]>> {
  await page.evaluate(() => {
    const asked: chrome.tabs.CreateProperties[] = ((globalThis as unknown as { asked: chrome.tabs.CreateProperties[] }).asked = []);
    chrome.tabs.create = ((properties: chrome.tabs.CreateProperties) => {
      asked.push(properties);
      return Promise.resolve({});
    }) as typeof chrome.tabs.create;
  });
  return () => page.evaluate(() => (globalThis as unknown as { asked: chrome.tabs.CreateProperties[] }).asked);
}

/** Presses 미리보기 켜기, then 계속 in the window that says what previews do (080), which asks for access. */
export async function askForPreviews(page: Page): Promise<void> {
  await page.locator('#web-previews').click();
  await page.locator('#previews-go').click();
}

/**
 * Lets the gallery's late writes happen now, not seconds later (079): tags are saved 1 to 2 s after an
 * edit (metadata-store.ts), the previews' cache 1 s after an answer (cache-writer.ts). It moves the
 * pages' clock on, which `page.clock.install()` must have put in before the gallery opened (in every
 * page of the test, those opened later too; otherwise it keeps time with the real one). The write
 * itself still takes a moment: poll what it writes, or wait a little before finding nothing written.
 */
export const passSaveDelay = (page: Page): Promise<void> => page.clock.runFor(2_100);

/**
 * What lies under the page for contrastOver: in each theme, the pixel of the backdrop pictures hardest to
 * read on, under their veil (as tests/unit/contrast.test.ts, 079).
 */
export const HARDEST_PIXEL = { light: [144, 146, 157], dark: [119, 123, 135] } as const;

/**
 * The contrast (WCAG's) of the words of `locator` with what they lie on (079): its background and those of
 * the elements it is in, drawn over `under`, which stands for the backdrop (HARDEST_PIXEL). Colors only,
 * with the gradients of one color the sheet lays over a background as one more (a glass under the
 * pointer); any other background image is not counted. For its `ring` (080, the outline round it, 0 when it
 * has none): what the element lies on, or the band of one color drawn round it (a shadow that is all
 * spread) when that goes out past the ring.
 */
export function contrastOver(locator: Locator, under: readonly number[], what: 'words' | 'ring' = 'words'): Promise<number> {
  return locator.evaluate((element, [under, what]) => {
    const rgba = (value: string) => {
      const [red = 0, green = 0, blue = 0, alpha = 1] = (value.match(/[\d.]+/g) ?? []).map(Number);
      return [red, green, blue, alpha];
    };
    const drawn = (below: number[], color: number[]) => color.map((part, at) => (at === 3 ? 1 : part * color[3]! + below[at]! * (1 - color[3]!)));
    const own = getComputedStyle(element);
    const layers: number[][] = [];
    for (let at = what === 'ring' ? element.parentElement : element; at && at !== document.body; at = at.parentElement) {
      const style = getComputedStyle(at);
      // The first image is drawn on top, the color under them all.
      const glass = [...style.backgroundImage.matchAll(/linear-gradient\((rgba?\([^)]*\)), \1\)/g)].map((match) => rgba(match[1]!));
      layers.unshift(rgba(style.backgroundColor), ...glass.reverse());
    }
    if (what === 'ring') {
      const out = own.outlineStyle === 'none' ? 0 : parseFloat(own.outlineWidth) + parseFloat(own.outlineOffset);
      if (out === 0) return 0;
      for (const [, band, spread, inset] of own.boxShadow.matchAll(/(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px( inset)?/g)) {
        if (!inset && Number(spread) > out) layers.push(rgba(band!));
      }
    }
    const back = layers.reduce(drawn, [...under, 1]);
    const words = drawn(back, rgba(what === 'ring' ? own.outlineColor : own.color));
    const luminance = (color: number[]) => {
      const [red, green, blue] = color.slice(0, 3).map((part) => (part <= 10.31475 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
    };
    const [dark, bright] = [luminance(words), luminance(back)].sort((one, other) => one - other);
    return (bright! + 0.05) / (dark! + 0.05);
  }, [under, what] as const);
}

/**
 * Waits until the gallery has been drawn again for every change made in Chrome's bookmarks so far (079):
 * a bookmark made after them in Other bookmarks is counted in the header. For checks that something
 * outlasts that redraw, in place of a wait as long as it might take; Other bookmarks has one more.
 */
export async function redrawnSince(page: Page, worker: Worker): Promise<void> {
  const before = (await page.locator('#count').textContent()) ?? '';
  await worker.evaluate(() => chrome.bookmarks.create({ parentId: '2', title: 'Z', url: 'https://z.example/' }));
  await expect(page.locator('#count')).not.toHaveText(before);
}

/**
 * Cuts off every http(s) request that no route of the test answers, so tests never reach real sites.
 * Call it before the test's own routes: Playwright tries the route added last first, so those come
 * before this one.
 */
export async function blockInternet(context: BrowserContext): Promise<void> {
  await context.route(/^https?:\/\//, (route) => route.abort());
}

/**
 * Stands in for chrome.permissions in the extension's pages: Chrome's permission prompt cannot be
 * pressed from Playwright. The grant is kept in localStorage across reloads (`granted`: given from
 * the first page on, until the page gives it back); `window.permissionState.answer` is what the
 * prompt answers, and `requested` what it was asked.
 */
export async function fakePermissions(target: Page | BrowserContext, { granted = false } = {}): Promise<void> {
  await target.addInitScript((granted) => {
    // Other pages (about:blank) have no chrome.permissions.
    const permissions = (globalThis as { chrome?: { permissions?: object } }).chrome?.permissions;
    if (!permissions) return;
    const state = { requested: [] as unknown[], answer: true };
    (window as unknown as { permissionState: typeof state }).permissionState = state;
    if (granted && localStorage.getItem('test.grantGiven') === null) {
      localStorage.setItem('test.grantGiven', '1');
      localStorage.setItem('test.granted', '1');
    }
    const isGranted = () => localStorage.getItem('test.granted') === '1';
    Object.assign(permissions, {
      contains: async () => isGranted(),
      request: async (request: unknown) => {
        state.requested.push(request);
        if (state.answer) localStorage.setItem('test.granted', '1');
        return state.answer;
      },
      remove: async () => {
        localStorage.removeItem('test.granted');
        return true;
      },
    });
  }, granted);
}

/**
 * Opens the gallery with previews on (061: YouTube thumbnails and web previews), as for a user who
 * turned them on: the permission is stood in for (fakePermissions), and every site the test does not
 * serve itself is cut off (blockInternet), so call it before the test's own routes.
 */
export async function grantPreviews(context: BrowserContext): Promise<void> {
  await blockInternet(context);
  await fakePermissions(context, { granted: true });
}

/** Opens the palette panel (theme and backdrop) if it is closed. */
export async function openPalette(page: Page): Promise<void> {
  if (await page.locator('#palette').isHidden()) await page.locator('#palette-button').click();
}

/** Chooses a theme (`light`, `dark`) in the palette. */
export async function chooseTheme(page: Page, value: string): Promise<void> {
  await openPalette(page);
  await page.locator(`.palette-theme[data-choice="${value}"]`).click();
}

/** Chooses a backdrop by id in the palette. */
export async function chooseBackdrop(page: Page, id: string): Promise<void> {
  await openPalette(page);
  await page.locator(`.palette-backdrop[data-backdrop="${id}"]`).click();
}

/** The checked theme of the palette (its data-choice holds the value). */
export const checkedTheme = (page: Page) => page.locator('.palette-theme[aria-checked="true"]');

/** The checked backdrop of the palette (its data-backdrop holds the id). */
export const checkedBackdrop = (page: Page) => page.locator('.palette-backdrop[aria-checked="true"]');

/**
 * Keeps a place and size for the folder window (044) on this PC, so it opens there (call before the
 * window first opens on `page`): tests that drag between it and the gallery keep the gallery's
 * tiles out from under it.
 */
export async function placeFolderWindow(page: Page, rect: { x: number; y: number; width: number; height: number }): Promise<void> {
  await page.evaluate((rect) => localStorage.setItem('gallery.folderWindow', JSON.stringify({ ...rect, maximized: false })), rect);
}

/**
 * Shows scope `value` (078): its choice in 보여 줄 것 (전체, 북마크, 폴더, 태그), or for 태그 없음 and 중복
 * 북마크 there (which shows 모두) and then the choice in 북마크's filter, by the arrow keys (a folder
 * window may be over the filter).
 */
export async function chooseShow(page: Page, value: 'all' | 'bookmarks' | 'folders' | 'tags' | 'untagged' | 'duplicates'): Promise<void> {
  const filtered = value === 'untagged' || value === 'duplicates';
  await page.locator(`#show-switch [data-scope="${filtered ? 'bookmarks' : value}"]`).click();
  if (!filtered) return;
  const all = page.locator('#bookmark-filter [data-scope="bookmarks"]');
  await expect(all).toHaveAttribute('aria-checked', 'true');
  await all.focus();
  await page.keyboard.press(value === 'untagged' ? 'ArrowRight' : 'End');
  await expect(page.locator(`#bookmark-filter [data-scope="${value}"]`)).toHaveAttribute('aria-checked', 'true');
}

/** The checked choice of 보여 줄 것 (078; its data-scope holds the value). */
export const shownChoice = (page: Page) => page.locator('#show-switch [aria-checked="true"]');
