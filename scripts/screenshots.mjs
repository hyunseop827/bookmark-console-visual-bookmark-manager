// Takes the Chrome Web Store screenshot (npm run screenshots): loads dist/ as an extension in a
// headless Chromium with a fresh profile, adds example bookmarks and folders, and saves the gallery
// at 1280x800 as release/screenshot-1.png. Pages are not fetched, so cards show their fallback art.
import { chromium } from '@playwright/test';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const out = path.join(root, 'release', 'screenshot-1.png');

const FOLDERS = [
  ['🎵 음악', [['Lo-fi 작업 음악', 'https://music.example/lofi'], ['재즈 플레이리스트', 'https://music.example/jazz']]],
  ['📚 공부', [['TypeScript 핸드북', 'https://docs.example/ts']]],
  ['✈️ 여행', [['도쿄 3박 4일', 'https://travel.example/tokyo']]],
];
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
  await page.goto(`chrome-extension://${new URL(worker.url()).host}/gallery/index.html`);
  await page.locator('body[data-ready="true"]').waitFor();
  await page.waitForTimeout(1500); // let the cards finish coming in
  await mkdir(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out });
  console.log(`saved ${path.relative(root, out)}`);
} finally {
  await context.close();
  await rm(profile, { recursive: true, force: true });
}
