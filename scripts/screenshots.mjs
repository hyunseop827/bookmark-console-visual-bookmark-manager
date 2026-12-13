// Takes the Chrome Web Store screenshots (npm run screenshots): loads dist/ as an extension in a
// headless Chromium with a fresh profile, adds example bookmarks, folders and tags, and saves the
// gallery at 1280x800 in the dark theme (release/screenshot-1.png) and the light one
// (release/screenshot-2.png), chosen as the palette keeps it (the theme no longer follows the
// system, 042). Previews are on (061: YouTube thumbnails and web previews), as for a user who turned
// them on; the access to websites they need is stood in for, as in the browser tests (Chrome's prompt
// cannot be pressed from here). No site is reached all the same (every web request is cut off), so
// the example bookmarks show their fallback art. Then it draws the small promo tile (075,
// release/promo-small.png), the other picture the store lists the extension with.
import { chromium } from '@playwright/test';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const THEMES = [
  ['dark', 'screenshot-1.png'],
  ['light', 'screenshot-2.png'],
];

const FOLDERS = [
  ['🎵 음악', [['Lo-fi 작업 음악', 'https://music.example/lofi'], ['재즈 플레이리스트', 'https://music.example/jazz']]],
  ['📚 공부', [['TypeScript 핸드북', 'https://docs.example/ts']]],
  ['✈️ 여행', [['도쿄 3박 4일', 'https://travel.example/tokyo']]],
];
/** Tags typed on the first bookmark cards, in order. */
const TAGS = ['디자인 영감', '요리', '개발 블로그'];
const BOOKMARKS = [
  ['디자인 영감 모음', 'https://design.example/'],
  ['오늘의 레시피', 'https://recipe.example/today'],
  ['개발자 블로그', 'https://blog.example/dev'],
  ['날씨', 'https://weather.example/'],
  ['사진 갤러리', 'https://photos.example/'],
  ['뉴스 요약', 'https://news.example/brief'],
  ['캘린더', 'https://calendar.example/'],
  ['지도', 'https://maps.example/'],
];

for (const [theme, file] of THEMES) {
  const profile = await mkdtemp(path.join(os.tmpdir(), 'gallery-shot-'));
  const context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium',
    viewport: { width: 1280, height: 800 },
    args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
  });
  try {
    await context.route(/^https?:\/\//, (route) => route.abort());
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
    await worker.evaluate(
      async ({ folders, bookmarks }) => {
        for (const [title, children] of folders) {
          const folder = await chrome.bookmarks.create({ parentId: '1', title });
          for (const [child, url] of children) await chrome.bookmarks.create({ parentId: folder.id, title: child, url });
        }
        for (const [title, url] of bookmarks) await chrome.bookmarks.create({ parentId: '1', title, url });
      },
      { folders: FOLDERS, bookmarks: BOOKMARKS },
    );
    const page = await context.newPage();
    // The theme, as the palette keeps it on this PC, before the page draws.
    await page.addInitScript((theme) => localStorage.setItem('gallery.theme', theme), theme);
    // Previews on: access to websites granted (061).
    await page.addInitScript(() => {
      if (globalThis.chrome?.permissions) Object.assign(chrome.permissions, { contains: async () => true });
    });
    await page.goto(`chrome-extension://${new URL(worker.url()).host}/gallery/index.html`);
    await page.locator('body[data-ready="true"]').waitFor();
    // Tags are typed in each card's tag field, opened from the dock once the card is chosen
    // (space ends a tag, Enter closes the field). The dock then shows the last card.
    for (const [index, tags] of TAGS.entries()) {
      const card = page.locator('#cards .card').nth(index);
      await card.locator('.card-link').click();
      await page.locator('.dock-action', { hasText: '태그' }).click();
      await page.keyboard.type(`${tags} `);
      await page.keyboard.press('Enter');
    }
    await page.mouse.move(1, 799);
    await page.waitForTimeout(1500); // let the cards finish coming in
    await mkdir(path.join(root, 'release'), { recursive: true });
    const out = path.join(root, 'release', file);
    await page.screenshot({ path: out });
    console.log(`saved ${path.relative(root, out)}`);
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
