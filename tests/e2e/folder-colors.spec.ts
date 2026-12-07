// Folder colors (057): chosen from the dock, kept in storage.sync by the folder's place, shown on its
// tile and its window, carried over when the folder is renamed or moved.
import type { Page, Worker } from '@playwright/test';
import { expect, placeFolderWindow, test } from './fixtures';

/** Bookmark bar: 음악/[M1], 공부/[S1], A. */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    await chrome.bookmarks.create({ parentId: music.id, title: 'M1', url: 'https://m1.example/' });
    const study = await chrome.bookmarks.create({ parentId: '1', title: '공부' });
    await chrome.bookmarks.create({ parentId: study.id, title: 'S1', url: 'https://s1.example/' });
    await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    return { music: music.id, study: study.id };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const folderTile = (page: Page, id: string) => page.locator(`#cards .folder-card[data-folder-id="${id}"]`);
const storedColors = (worker: Worker) => worker.evaluate(async () => (await chrome.storage.sync.get('fc')).fc as Record<string, string> | undefined);

async function chooseColor(page: Page, id: string, color: string) {
  await folderTile(page, id).locator('.folder-open').focus();
  await page.locator('#dock .dock-action', { hasText: '색 바꾸기' }).click();
  await expect(page.locator('#color-dialog')).toBeVisible();
  await page.locator(`#color-swatches .color-swatch[data-color="${color}"]`).click();
  await expect(page.locator('#color-dialog')).toBeHidden();
}

test('a folder takes a color from the dock: its tile and window show it, synced and kept', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await folderTile(page, music).locator('.folder-open').focus();
  await expect(page.locator('#dock .dock-action > span')).toHaveText(['열기', '이름 바꾸기', '색 바꾸기', '폴더로 옮기기', '지우기']);
  await page.locator('#dock .dock-action', { hasText: '색 바꾸기' }).click();
  // 기본 and eight colors, 기본 chosen; named for a screen reader.
  await expect(page.locator('#color-title')).toHaveText('‘음악’ 폴더 색');
  await expect(page.locator('#color-swatches .color-swatch')).toHaveCount(9);
  await expect(page.locator('#color-swatches .color-swatch[aria-checked="true"]')).toHaveAttribute('aria-label', '기본 (이름에 따라)');
  await expect(page.locator('#color-swatches .color-swatch[data-color="teal"]')).toHaveAttribute('aria-label', '청록');
  await page.locator('#color-swatches .color-swatch[data-color="teal"]').click();
  await expect(page.locator('#color-dialog')).toBeHidden();
  const thumb = folderTile(page, music).locator('.folder-thumb');
  await expect(thumb).toHaveAttribute('data-color', 'teal');
  expect(await thumb.evaluate((element) => getComputedStyle(element).getPropertyValue('--hue').trim())).toBe('180');
  await expect(folderTile(page, study).locator('.folder-thumb')).not.toHaveAttribute('data-color', /./);
  // In storage.sync, one item for all colors.
  await expect.poll(async () => Object.values((await storedColors(serviceWorker)) ?? {})).toEqual(['teal']);
  expect(Object.keys((await storedColors(serviceWorker))!)[0]).toMatch(/^[0-9a-f]{8}$/);
  // Its window's folder icon has the color too.
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page, music).locator('.folder-open').dblclick();
  await expect(page.locator('#folder-window')).toHaveAttribute('data-color', 'teal');
  await page.locator('#folder-window .folder-close:not(.folder-maximize)').click();
  // Kept after a reload.
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'teal');
  // 기본 takes it away (and the item goes).
  await chooseColor(page, music, '');
  await expect(folderTile(page, music).locator('.folder-thumb')).not.toHaveAttribute('data-color', /./);
  await expect.poll(() => storedColors(serviceWorker)).toBeUndefined();
});

test('the color follows the folder when it is renamed or moved', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseColor(page, music, 'red');
  // Renamed (here, or in Chrome while the gallery is open).
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: 'Music' }), music);
  await expect(folderTile(page, music).locator('.card-title')).toHaveText('Music');
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'red');
  // Moved into 공부: shown there (its paper in 공부's tile too) and in its window.
  await serviceWorker.evaluate(([id, into]) => chrome.bookmarks.move(id!, { parentId: into }), [music, study]);
  await expect(folderTile(page, music)).toHaveCount(0);
  await expect(folderTile(page, study).locator('.folder-paper--folder')).toHaveAttribute('data-color', 'red');
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page, study).locator('.folder-open').dblclick();
  await expect(page.locator(`#folder-window .folder-card[data-folder-id="${music}"] .folder-thumb`)).toHaveAttribute('data-color', 'red');
  // One color only, under its new place.
  await expect.poll(async () => Object.values((await storedColors(serviceWorker)) ?? {})).toEqual(['red']);
  // Kept after a reload, renamed again while the gallery was closed (this PC remembers its folder).
  await page.close();
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: '음악 모음' }), music);
  const again = await context.newPage();
  await openGallery(again, extensionId);
  await again.locator(`#cards .folder-card[data-folder-id="${study}"] .folder-open`).dblclick();
  await expect(again.locator(`#folder-window .folder-card[data-folder-id="${music}"] .folder-thumb`)).toHaveAttribute('data-color', 'red');
});

test('the swatches: arrow keys take a color at once, Enter or Escape closes, and Escape leaves the window open', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page, study).locator('.folder-open').dblclick();
  await folderTile(page, music).locator('.folder-open').focus();
  await page.locator('#dock .dock-action', { hasText: '색 바꾸기' }).click();
  await expect(page.locator('#color-swatches .color-swatch[data-color=""]')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#color-swatches .color-swatch[data-color="red"]')).toBeFocused();
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'red');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#color-swatches .color-swatch[data-color="pink"]')).toHaveAttribute('aria-checked', 'true');
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
  await page.keyboard.press('Escape');
  await expect(page.locator('#color-dialog')).toBeHidden();
  await expect(page.locator('#folder-window')).toBeVisible();
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
  // Enter on a swatch takes it and closes.
  await page.locator('#dock .dock-action', { hasText: '색 바꾸기' }).click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.locator('#color-dialog')).toBeHidden();
  await expect(folderTile(page, music).locator('.folder-thumb')).not.toHaveAttribute('data-color', /./);
});

test('a color chosen on another PC shows at once', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseColor(page, music, 'green');
  await expect.poll(async () => Object.values((await storedColors(serviceWorker)) ?? {})).toEqual(['green']);
  const key = Object.keys((await storedColors(serviceWorker))!)[0]!;
  await serviceWorker.evaluate((key) => chrome.storage.sync.set({ fc: { [key]: 'purple' } }), key);
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'purple');
});

test('arrow keys try colors without writing; the color is written once, when the dialog closes', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.evaluate(() => {
    (window as unknown as { colorWrites: number }).colorWrites = 0;
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync' && 'fc' in changes) (window as unknown as { colorWrites: number }).colorWrites += 1;
    });
  });
  const writes = () => page.evaluate(() => (window as unknown as { colorWrites: number }).colorWrites);
  await folderTile(page, music).locator('.folder-open').focus();
  await page.locator('#dock .dock-action', { hasText: '색 바꾸기' }).click();
  for (let i = 0; i < 30; i += 1) await page.keyboard.press('ArrowRight');
  // 30 steps round 9 swatches: the 3rd after 기본 (yellow), shown at once, not written yet.
  await expect(page.locator('#color-swatches .color-swatch[aria-checked="true"]')).toHaveAttribute('data-color', 'yellow');
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'yellow');
  expect(await writes()).toBe(0);
  await page.keyboard.press('Escape');
  await expect.poll(writes).toBe(1);
  await expect.poll(async () => Object.values((await storedColors(serviceWorker)) ?? {})).toEqual(['yellow']);
  await page.waitForTimeout(300);
  expect(await writes()).toBe(1);
});

test('a folder renamed into the place of a deleted colored folder keeps its own color', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseColor(page, music, 'red');
  await chooseColor(page, study, 'blue');
  // 공부 (blue) deleted; 음악 (red) renamed 공부: it stays red.
  await serviceWorker.evaluate((id) => chrome.bookmarks.removeTree(id), study);
  await expect(folderTile(page, study)).toHaveCount(0);
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: '공부' }), music);
  await expect(folderTile(page, music).locator('.card-title')).toHaveText('공부');
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'red');
  await expect.poll(async () => Object.values((await storedColors(serviceWorker)) ?? {})).toEqual(['red']);
});

test('a color changed on another PC waits while a folder name is being edited', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseColor(page, music, 'green');
  await expect.poll(async () => Object.values((await storedColors(serviceWorker)) ?? {})).toEqual(['green']);
  const key = Object.keys((await storedColors(serviceWorker))!)[0]!;
  await folderTile(page, music).locator('.folder-open').focus();
  await page.keyboard.press('F2');
  const input = folderTile(page, music).locator('.card-rename-input');
  await expect(input).toBeFocused();
  await page.keyboard.press('End');
  await page.keyboard.type(' 새이름');
  await serviceWorker.evaluate((key) => chrome.storage.sync.set({ fc: { [key]: 'purple' } }), key);
  await page.waitForTimeout(300);
  // The field is still there, as typed, and the name not saved yet.
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('음악 새이름');
  expect((await serviceWorker.evaluate((id) => chrome.bookmarks.get(id), music))[0]!.title).toBe('음악');
  // Once the edit ends, the new color shows.
  await page.keyboard.press('Escape');
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'purple');
});

test('folders that swapped names while the gallery was closed keep their own colors', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await chooseColor(page, music, 'red');
  await expect.poll(async () => Object.values((await storedColors(serviceWorker)) ?? {})).toEqual(['red']);
  await chooseColor(page, study, 'blue');
  await expect.poll(async () => Object.values((await storedColors(serviceWorker)) ?? {}).sort()).toEqual(['blue', 'red']);
  await page.close();
  // 음악 ↔ 공부, by a name in between.
  await serviceWorker.evaluate(async ([a, b]) => {
    await chrome.bookmarks.update(a!, { title: 'tmp' });
    await chrome.bookmarks.update(b!, { title: '음악' });
    await chrome.bookmarks.update(a!, { title: '공부' });
  }, [music, study]);
  const again = await context.newPage();
  await openGallery(again, extensionId);
  await expect(again.locator(`#cards .folder-card[data-folder-id="${music}"] .folder-thumb`)).toHaveAttribute('data-color', 'red');
  await expect(again.locator(`#cards .folder-card[data-folder-id="${study}"] .folder-thumb`)).toHaveAttribute('data-color', 'blue');
});

