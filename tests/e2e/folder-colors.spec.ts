// Folder colors (057): chosen in the thumbnail editor (064: its 글자·색, in place of 057's color
// dialog), kept in storage.sync by the folder's place, shown on its tile and its window, carried over
// when the folder is renamed or moved.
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
const editor = (page: Page) => page.locator('#dock-editor .card-thumb-editor');
const swatch = (page: Page, color: string) => editor(page).locator(`.card-thumb-swatch[data-color="${color}"]`);

/** Opens folder `id`'s thumbnail editor in the dock, on its 글자·색. */
async function openColors(page: Page, id: string) {
  await folderTile(page, id).locator('.folder-open').focus();
  await page.locator('#dock .dock-action', { hasText: '썸네일 바꾸기' }).click();
  await expect(editor(page)).toBeVisible();
  await editor(page).locator('.card-thumb-part', { hasText: '글자·색' }).click();
}

async function chooseColor(page: Page, id: string, color: string) {
  await openColors(page, id);
  await swatch(page, color).click();
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(page.locator('#dock-editor')).toBeHidden();
}

test('a folder takes a color from the dock: its tile and window show it, synced and kept', async ({ context, extensionId, serviceWorker }) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await folderTile(page, music).locator('.folder-open').focus();
  await expect(page.locator('#dock .dock-action > span')).toHaveText(['열기', '이름 바꾸기', '썸네일 바꾸기', '폴더로 옮기기', '지우기']);
  await openColors(page, music);
  // 기본 and eight colors, 기본 chosen; named for a screen reader.
  await expect(editor(page).locator('.card-thumb-swatches')).toHaveAttribute('aria-label', '폴더 색');
  await expect(editor(page).locator('.card-thumb-swatch')).toHaveCount(9);
  await expect(editor(page).locator('.card-thumb-swatch[aria-checked="true"]')).toHaveAttribute('aria-label', '기본 (이름에 따라)');
  await expect(swatch(page, 'teal')).toHaveAttribute('aria-label', '청록');
  await swatch(page, 'teal').click();
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(page.locator('#dock-editor')).toBeHidden();
  // Its body, tab and front flap are drawn in its hue.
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
  const icon = await page.locator('#folder-window .folder-window-header').evaluate((header) => getComputedStyle(header, '::before').backgroundColor);
  const teal = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.color = 'hsl(180 72% 62%)';
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  expect(icon).toBe(teal);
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

test('the swatches: arrow keys move and choose, shown in the dock until 적용; Escape closes without a change and leaves the window open', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music, study } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await placeFolderWindow(page, { x: 40, y: 460, width: 520, height: 360 });
  await folderTile(page, study).locator('.folder-open').dblclick();
  await openColors(page, music);
  await swatch(page, '').focus();
  await page.keyboard.press('ArrowRight');
  await expect(swatch(page, 'red')).toBeFocused();
  await expect(swatch(page, 'red')).toHaveAttribute('aria-checked', 'true');
  // The dock's picture shows it; the tile not until it is applied.
  await expect(page.locator('#dock-preview .folder-thumb')).toHaveAttribute('data-color', 'red');
  await expect(folderTile(page, music).locator('.folder-thumb')).not.toHaveAttribute('data-color', /./);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(swatch(page, 'pink')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#dock-preview .folder-thumb')).toHaveAttribute('data-color', 'pink');
  await page.keyboard.press('Escape');
  await expect(page.locator('#dock-editor')).toBeHidden();
  await expect(page.locator('#folder-window')).toBeVisible();
  await expect(folderTile(page, music).locator('.folder-thumb')).not.toHaveAttribute('data-color', /./);
  await expect(page.locator('#dock-preview .folder-thumb')).not.toHaveAttribute('data-color', /./);
  // 적용 keeps it.
  await openColors(page, music);
  await swatch(page, '').focus();
  await page.keyboard.press('ArrowLeft');
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect(folderTile(page, music).locator('.folder-thumb')).toHaveAttribute('data-color', 'pink');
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

test('arrow keys try colors without writing; the color is written once, when it is applied', async ({ context, extensionId, serviceWorker }) => {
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
  await openColors(page, music);
  await swatch(page, '').focus();
  for (let i = 0; i < 30; i += 1) await page.keyboard.press('ArrowRight');
  // 30 steps round 9 swatches: the 3rd after 기본 (yellow), shown at once in the dock, not written yet.
  await expect(editor(page).locator('.card-thumb-swatch[aria-checked="true"]')).toHaveAttribute('data-color', 'yellow');
  await expect(page.locator('#dock-preview .folder-thumb')).toHaveAttribute('data-color', 'yellow');
  expect(await writes()).toBe(0);
  await editor(page).locator('.card-thumb-look-apply').click();
  await expect.poll(writes).toBe(1);
  await expect.poll(async () => Object.values((await storedColors(serviceWorker)) ?? {})).toEqual(['yellow']);
  await page.waitForTimeout(300);
  expect(await writes()).toBe(1);
  // The same color again: nothing written.
  await chooseColor(page, music, 'yellow');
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
