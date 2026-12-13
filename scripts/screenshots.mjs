// Takes the Chrome Web Store screenshots (npm run screenshots): loads dist/ as an extension in a
// headless Chromium with a fresh profile, adds example bookmarks, folders and tags, and saves the
// gallery at 1280x800 in the dark theme and the light one, chosen as the palette keeps it (the theme
// no longer follows the system, 042): in English (release/screenshot-1.png dark, screenshot-2.png
// light: the store's default language) and in Korean (release/screenshot-ko-1.png,
// screenshot-ko-2.png), each with its examples in that language (076). Previews are on (061: YouTube
// thumbnails and web previews), as for a user who turned them on; the access to websites they need is
// stood in for, as in the browser tests (Chrome's prompt cannot be pressed from here). No site is
// reached all the same: each example page is answered here with a page naming its picture (og:image),
// and that picture with one drawn for it (screenshot-pictures.mjs), so the tiles show thumbnails
// (076); every other web request is cut off, and counted. Then it draws the small promo tile (075,
// release/promo-small.png), the other picture the store lists the extension with.
import { chromium } from '@playwright/test';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PICTURES } from './screenshot-pictures.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
/** The shots, in English first (the store's default language), then in Korean: [language, theme, file]. */
const SHOTS = [
  ['en', 'dark', 'screenshot-1.png'],
  ['en', 'light', 'screenshot-2.png'],
  ['ko', 'dark', 'screenshot-ko-1.png'],
  ['ko', 'light', 'screenshot-ko-2.png'],
];

/** The example folders with their bookmarks, by language; the addresses are the same in both. */
const FOLDERS = {
  en: [
    ['🎵 Music', [['Lo-fi music for work', 'https://music.example/lofi'], ['Jazz playlist', 'https://music.example/jazz']]],
    ['📚 Study', [['TypeScript handbook', 'https://docs.example/ts']]],
    ['✈️ Travel', [['Tokyo in 4 days', 'https://travel.example/tokyo']]],
  ],
  ko: [
    ['🎵 음악', [['Lo-fi 작업 음악', 'https://music.example/lofi'], ['재즈 플레이리스트', 'https://music.example/jazz']]],
    ['📚 공부', [['TypeScript 핸드북', 'https://docs.example/ts']]],
    ['✈️ 여행', [['도쿄 3박 4일', 'https://travel.example/tokyo']]],
  ],
};
/** Tags typed on the first bookmark cards, in order, by language (a space ends a tag). */
const TAGS = {
  en: ['design inspiration', 'cooking', 'dev blog'],
  ko: ['디자인 영감', '요리', '개발 블로그'],
};
/** The example bookmarks beside the folders, by language. */
const BOOKMARKS = {
  en: [
    ['Design inspiration', 'https://design.example/'],
    ['Today’s recipe', 'https://recipe.example/today'],
    ['Developer blog', 'https://blog.example/dev'],
    ['Weather', 'https://weather.example/'],
    ['Photo gallery', 'https://photos.example/'],
    ['News digest', 'https://news.example/brief'],
    ['Calendar', 'https://calendar.example/'],
    ['Maps', 'https://maps.example/'],
  ],
  ko: [
    ['디자인 영감 모음', 'https://design.example/'],
    ['오늘의 레시피', 'https://recipe.example/today'],
    ['개발자 블로그', 'https://blog.example/dev'],
    ['날씨', 'https://weather.example/'],
    ['사진 갤러리', 'https://photos.example/'],
    ['뉴스 요약', 'https://news.example/brief'],
    ['캘린더', 'https://calendar.example/'],
    ['지도', 'https://maps.example/'],
  ],
};

/**
 * What the example pages are answered with (076), by address: a page naming its picture (og:image) on
 * an image host of the examples, and there the picture drawn for it (screenshot-pictures.mjs).
 */
const PAGES = new Map();
const IMAGES = new Map();
for (const [index, [address, picture]] of [...PICTURES].entries()) {
  const image = `https://img.example/${index + 1}.svg`;
  PAGES.set(new URL(address).href, `<!doctype html><html><head><meta charset="utf-8"><meta property="og:image" content="${image}"></head><body></body></html>`);
  IMAGES.set(image, picture);
}
/**
 * How long the scene (the tags in the rail, the pictures on the screen) is waited for before the shot
 * is taken all the same (ms).
 */
const SCENE_WAIT_MS = 15_000;
/** How long the page's animations are waited for before the shot is taken all the same (ms). */
const SETTLE_WAIT_MS = 5_000;

/**
 * Answers the example pages and their pictures in `context` (076), and cuts off every other web
 * request. Returns the tally, which grows as requests come: pages and pictures answered, and the
 * addresses cut off. A page is fetched by the gallery from the extension's page, across origins: CORS
 * allows it in place of the access to websites, as in the browser tests.
 */
async function serveExamples(context) {
  const tally = { pages: 0, pictures: 0, cutOff: [] };
  await context.route(/^https?:\/\//, (route) => {
    const url = route.request().url();
    const page = PAGES.get(url);
    if (page !== undefined) {
      tally.pages += 1;
      return route.fulfill({ contentType: 'text/html; charset=utf-8', headers: { 'access-control-allow-origin': '*' }, body: page });
    }
    const picture = IMAGES.get(url);
    if (picture !== undefined) {
      tally.pictures += 1;
      return route.fulfill({ contentType: 'image/svg+xml', body: picture });
    }
    tally.cutOff.push(url);
    return route.abort();
  });
  return tally;
}

/**
 * In the page: what of the scene is not drawn yet. The rail when it does not list the `tags` tags
 * typed; and the example pages among `served` whose picture is not drawn yet (shown, its image
 * loaded) on a tile on the screen (a card, a folder tile's paper), or in the dock for the chosen card.
 */
function sceneMissing({ served, tags }) {
  const missing = [];
  const rail = document.getElementById('tag-bar');
  if (tags > 0 && (!rail || rail.hidden || rail.querySelectorAll('.tag-chip').length < tags)) missing.push(`the ${tags} tags in the rail`);
  const pages = new Set(served);
  const onScreen = (element) => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && box.bottom > 0 && box.right > 0 && box.top < innerHeight && box.left < innerWidth;
  };
  const drawn = (thumb) =>
    thumb.classList.contains('card-thumb--image') && [...thumb.querySelectorAll('img.card-image')].some((image) => image.complete && image.naturalWidth > 0);
  const addressOf = (thumb) => {
    const address = thumb.dataset.url ?? thumb.closest('.card')?.querySelector('a.card-link')?.href;
    return address === undefined ? undefined : new URL(address).href;
  };
  for (const thumb of document.querySelectorAll('.card .card-thumb, .folder-paper[data-url]')) {
    const address = addressOf(thumb);
    if (pages.has(address) && onScreen(thumb) && !drawn(thumb)) missing.push(address);
  }
  const chosen = document.querySelector('.card.tile--selected .card-thumb');
  const dock = document.querySelector('#dock-preview .dock-picture');
  if (chosen && dock && pages.has(addressOf(chosen)) && onScreen(dock) && !drawn(dock)) missing.push(`${addressOf(chosen)} (dock)`);
  return missing;
}

/**
 * Waits until the scene is drawn (sceneMissing): the `tags` tags typed listed in the rail, and the
 * pictures of the example pages on the screen (076: previews may be asked for the tiles on the screen
 * first), at most SCENE_WAIT_MS; then the shot is taken as it is, with a warning naming what is missing.
 */
async function waitForScene(page, file, tags) {
  const scene = { served: [...PAGES.keys()], tags };
  const until = Date.now() + SCENE_WAIT_MS;
  let missing = await page.evaluate(sceneMissing, scene);
  while (missing.length > 0 && Date.now() < until) {
    await page.waitForTimeout(100);
    missing = await page.evaluate(sceneMissing, scene);
  }
  if (missing.length > 0) console.warn(`warning: ${file}: not drawn after ${SCENE_WAIT_MS / 1000}s: ${missing.join(', ')}`);
}

/**
 * Waits for the page's animations and transitions to end (the tiles coming in, a picture fading in),
 * but endless ones (a backdrop drifting), at most SETTLE_WAIT_MS; then the shot is taken as it is.
 */
async function settle(page, file) {
  try {
    await page.waitForFunction(
      () => document.getAnimations().every((animation) => animation.playState !== 'running' || animation.effect?.getComputedTiming().iterations === Infinity),
      undefined,
      { timeout: SETTLE_WAIT_MS },
    );
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error;
    console.warn(`warning: ${file}: still moving after ${SETTLE_WAIT_MS / 1000}s`);
  }
}

for (const [lang, theme, file] of SHOTS) {
  const profile = await mkdtemp(path.join(os.tmpdir(), 'gallery-shot-'));
  const context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium',
    viewport: { width: 1280, height: 800 },
    args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
  });
  try {
    const tally = await serveExamples(context);
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
    await worker.evaluate(
      async ({ folders, bookmarks }) => {
        for (const [title, children] of folders) {
          const folder = await chrome.bookmarks.create({ parentId: '1', title });
          for (const [child, url] of children) await chrome.bookmarks.create({ parentId: folder.id, title: child, url });
        }
        for (const [title, url] of bookmarks) await chrome.bookmarks.create({ parentId: '1', title, url });
      },
      { folders: FOLDERS[lang], bookmarks: BOOKMARKS[lang] },
    );
    const page = await context.newPage();
    // The theme, as the palette keeps it on this PC, and the language chosen in the settings (053),
    // before the page draws.
    await page.addInitScript(
      ({ theme, lang }) => {
        localStorage.setItem('gallery.theme', theme);
        localStorage.setItem('gallery.language', lang);
      },
      { theme, lang },
    );
    // Previews on: access to websites granted (061).
    await page.addInitScript(() => {
      if (globalThis.chrome?.permissions) Object.assign(chrome.permissions, { contains: async () => true });
    });
    await page.goto(`chrome-extension://${new URL(worker.url()).host}/gallery/index.html`);
    await page.locator('body[data-ready="true"]').waitFor();
    // Tags are typed in each card's tag field, opened from the dock's tag button (found by its action,
    // in either language) once the card is chosen (space ends a tag, Enter closes the field). The dock
    // then shows the last card.
    for (const [index, tags] of TAGS[lang].entries()) {
      const card = page.locator('#cards .card').nth(index);
      await card.locator('.card-link').click();
      await page.locator('.dock-action[data-action="tags"]').click();
      await page.keyboard.type(`${tags} `);
      await page.keyboard.press('Enter');
    }
    await page.mouse.move(1, 799);
    // Every word typed is a tag of its own in the rail.
    await waitForScene(page, file, new Set(TAGS[lang].flatMap((tags) => tags.split(' '))).size);
    await settle(page, file);
    await mkdir(path.join(root, 'release'), { recursive: true });
    const out = path.join(root, 'release', file);
    await page.screenshot({ path: out });
    const cutOff = [...new Set(tally.cutOff)];
    console.log(
      `saved ${path.relative(root, out)} (${lang}, ${theme}): answered ${tally.pages} example pages and ${tally.pictures} pictures, ` +
        `cut off ${tally.cutOff.length} other web requests${cutOff.length > 0 ? `: ${cutOff.join(', ')}` : ''}`,
    );
  } finally {
    await context.close();
    await rm(profile, { recursive: true, force: true });
  }
}

// The small promo tile (075): 440x280, in English, as the store takes one promo tile for every
// language. The app's icon (src/icons/icon.svg, as it is) on a deep sea lit with the icon's own blues,
// the name in two lines and what it is beside it, and a row of small tiles under them for the gallery.
// Drawn by the same Chromium in the system's font, as the gallery is, onto an opaque page (so a PNG
// with no alpha). An icon that cannot be read ends it with an error before the tile is written; the
// screenshots above are saved by then.
let icon;
try {
  icon = await readFile(path.join(root, 'src', 'icons', 'icon.svg'), 'utf8');
} catch (error) {
  throw new Error(`could not read src/icons/icon.svg for the promo tile: ${error.message}`, { cause: error });
}
const PROMO = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; width: 440px; height: 280px; overflow: hidden; }
  body {
    position: relative;
    color: #ffffff;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    background:
      radial-gradient(120% 90% at 0% 100%, rgba(14, 165, 233, 0.55), transparent 60%),
      radial-gradient(90% 70% at 100% 0%, rgba(103, 232, 249, 0.28), transparent 60%),
      linear-gradient(160deg, #0b1f45 0%, #0a1430 100%);
  }
  .row { position: absolute; left: 36px; top: 54px; display: flex; align-items: center; gap: 24px; }
  .icon { width: 116px; height: 116px; filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.35)); }
  .icon svg { display: block; width: 100%; height: 100%; }
  .name { font-size: 38px; font-weight: 800; line-height: 1.02; letter-spacing: -0.5px; }
  .name span { display: block; }
  .name .accent { color: #67e8f9; }
  .what { margin-top: 10px; color: #cfe6ff; font-size: 16px; font-weight: 600; letter-spacing: 0.2px; }
  .tiles { position: absolute; left: 36px; right: 36px; bottom: 30px; display: flex; gap: 10px; }
  .tiles i { flex: 1; height: 28px; border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 7px; background: rgba(255, 255, 255, 0.12); }
  .tiles i:nth-child(2) { border-color: rgba(103, 232, 249, 0.7); background: rgba(103, 232, 249, 0.42); }
</style></head><body>
  <div class="row">
    <div class="icon">${icon}</div>
    <div><div class="name"><span>Bookmark</span><span class="accent">Console</span></div><div class="what">Visual Bookmark Manager</div></div>
  </div>
  <div class="tiles"><i></i><i></i><i></i><i></i><i></i><i></i></div>
</body></html>`;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 440, height: 280 }, deviceScaleFactor: 1 });
  await page.setContent(PROMO);
  await page.evaluate(() => document.fonts.ready);
  await mkdir(path.join(root, 'release'), { recursive: true });
  const out = path.join(root, 'release', 'promo-small.png');
  await page.screenshot({ path: out });
  console.log(`saved ${path.relative(root, out)}`);
} finally {
  await browser.close();
}
