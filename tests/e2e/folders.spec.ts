import type { Locator, Page, Worker } from '@playwright/test';
import { expect, installModule, redrawnSince, test } from './fixtures';

/**
 * Bookmark bar: A, 음악/[힙합 영상, 재즈/[J1]]. Other bookmarks: O1. Mobile bookmarks stays empty.
 * Returns the ids and the titles Chrome gives the top-level folders.
 */
async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const a = await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    const hiphop = await chrome.bookmarks.create({ parentId: music.id, title: '힙합 영상', url: 'https://hiphop.example/' });
    const jazz = await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    const j1 = await chrome.bookmarks.create({ parentId: jazz.id, title: 'J1', url: 'https://j1.example/' });
    const o1 = await chrome.bookmarks.create({ parentId: '2', title: 'O1', url: 'https://o1.example/' });
    const [other] = await chrome.bookmarks.get('2');
    return { a: a.id, music: music.id, hiphop: hiphop.id, jazz: jazz.id, j1: j1.id, o1: o1.id, otherTitle: other!.title };
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

function folderTile(scope: Page | Locator, name: string) {
  const page = 'page' in scope ? scope.page() : scope;
  return scope.locator('.folder-card').filter({ has: page.locator('.folder-name', { hasText: new RegExp(`^${name}$`) }) });
}

async function openFolder(page: Page, name: string) {
  await folderTile(page, name).locator('.folder-open').dblclick();
  await expect(page.locator('#folder-window')).toBeVisible();
}

function titlesIn(page: Page, root: string) {
  return page.locator(`${root} .card-title`).allTextContents();
}

async function bookmarkTitles(worker: Worker, parentId: string) {
  return worker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), parentId);
}

test('the outer view shows the bookmark bar opened, then other non-empty top-level folders', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { otherTitle } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  expect(await titlesIn(page, '#cards')).toEqual(['A', '음악', otherTitle]);
  await expect(page.locator('#cards .card')).toHaveCount(1);
  await expect(page.locator('#cards .folder-card')).toHaveCount(2);
  await expect(page.locator('#count')).toHaveText('북마크 4개');
  // The heading counts every bookmark, those in folders too (077), not the three tiles.
  await expect(page.locator('#section-count')).toHaveText('4');
  // In one piece, so a cut heading never shows part of the number (077).
  await expect(page.locator('#section-count')).toHaveCSS('display', 'inline-block');
  await expect(folderTile(page, '음악').locator('.card-meta')).toHaveText('북마크 1 · 폴더 1');
  await expect(folderTile(page, otherTitle).locator('.card-meta')).toHaveText('북마크 1');
  // Top-level folders cannot be renamed or deleted; other folders can. Every folder's thumbnail can
  // change (064: it is the gallery's own).
  await expect(folderTile(page, otherTitle).locator('.card-action')).toHaveCount(1);
  await expect(folderTile(page, otherTitle).locator('.card-thumb-edit')).toHaveAttribute('aria-label', `폴더 설정: ${otherTitle}`);
  await expect(folderTile(page, '음악').locator('.card-edit')).toHaveAttribute('aria-label', '폴더 이름 바꾸기: 음악');
  await expect(folderTile(page, '음악').locator('.card-delete')).toHaveAttribute('aria-label', '폴더 지우기: 음악');
  await expect(folderTile(page, '음악').locator('.folder-open')).toHaveAttribute('aria-label', '폴더 열기: 음악');
});

test('a folder opens in a window over the gallery: subfolders open inside, the path goes back, Escape and its close button close it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { otherTitle } = await seed(serviceWorker);
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: '빈' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const dialog = page.locator('#folder-window');
  const path = page.locator('#folder-path');

  await openFolder(page, '음악');
  await expect(path).toHaveText('음악');
  expect(await titlesIn(page, '#folder-cards')).toEqual(['힙합 영상', '재즈']);
  // The gallery stays behind, untouched.
  await expect(page.locator('#cards .folder-card')).toHaveCount(3);

  await folderTile(dialog, '재즈').locator('.folder-open').dblclick();
  await expect(path.locator('.folder-path-step')).toHaveText(['음악']);
  await expect(path.locator('.folder-path-current')).toHaveText('재즈');
  expect(await titlesIn(page, '#folder-cards')).toEqual(['J1']);
  // Drawn again, the path keeps the focus (080).
  await path.locator('.folder-path-step').focus();
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'New', url: 'https://new.example/' }));
  await expect(page.locator('#cards .card-title', { hasText: 'New' })).toBeVisible();
  await expect(path.locator('.folder-path-step')).toBeFocused();
  await path.locator('.folder-path-step', { hasText: '음악' }).click();
  expect(await titlesIn(page, '#folder-cards')).toEqual(['힙합 영상', '재즈']);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await openFolder(page, '음악');
  await page.locator('#folder-close').click();
  await expect(dialog).toBeHidden();
  // Like a window of the desktop, a press outside it leaves it open.
  await openFolder(page, '음악');
  await page.mouse.click(4, 4);
  await expect(dialog).toBeVisible();
  await page.locator('#folder-close').click();
  // Escape in the search field clears the search only.
  await openFolder(page, '음악');
  await page.locator('#search').fill('x');
  await page.locator('#search').press('Escape');
  await expect(page.locator('#search')).toHaveValue('');
  await expect(dialog).toBeVisible();
  await page.locator('#folder-close').click();

  // Another top-level folder starts its path with its own name.
  await openFolder(page, otherTitle);
  await expect(path).toHaveText(otherTitle);
  expect(await titlesIn(page, '#folder-cards')).toEqual(['O1']);
  await page.keyboard.press('Escape');

  await openFolder(page, '빈');
  await expect(page.locator('#folder-cards .cards-empty')).toHaveText('빈 폴더입니다.');
});

test('new folder asks for a name first, then makes it in the bar or in the open folder', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const dialog = page.locator('#folder-name-dialog');
  const field = page.locator('#folder-name-input');
  const create = page.locator('#folder-name-create');

  // Cancel and Escape make nothing.
  await page.locator('#new-folder').click();
  await expect(dialog).toBeVisible();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('새 폴더');
  await dialog.locator('.confirm-cancel').click();
  await expect(dialog).toBeHidden();
  await page.locator('#new-folder').click();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  expect(await bookmarkTitles(serviceWorker, '1')).toEqual(['A', '음악']);

  // The default name is selected, so typing replaces it; a blank name cannot be made.
  await page.locator('#new-folder').click();
  await page.keyboard.type('  ');
  await expect(create).toBeDisabled();
  await field.press('Enter');
  await expect(dialog).toBeVisible();
  await page.keyboard.type('공부 ');
  await expect(create).toBeEnabled();
  await field.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(folderTile(page, '공부').locator('.folder-open')).toBeFocused();
  // Chrome's onCreated redraws the tiles a moment later; focus stays on the new tile.
  await redrawnSince(page, serviceWorker);
  await expect(folderTile(page, '공부').locator('.folder-open')).toBeFocused();
  expect(await bookmarkTitles(serviceWorker, '1')).toEqual(['A', '음악', '공부']);

  // In the folder window, the create button makes it in the open folder and the window stays.
  await openFolder(page, '음악');
  await page.locator('#folder-new').click();
  await create.click();
  await expect(page.locator('#folder-window')).toBeVisible();
  await expect(folderTile(page.locator('#folder-cards'), '새 폴더')).toBeVisible();
  expect(await bookmarkTitles(serviceWorker, music)).toEqual(['힙합 영상', '재즈', '새 폴더']);
  await redrawnSince(page, serviceWorker);
  await expect(folderTile(page.locator('#folder-cards'), '새 폴더').locator('.folder-open')).toBeFocused();
  // Escape in the name dialog closes only the name dialog.
  await page.locator('#folder-new').click();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('#folder-window')).toBeVisible();
});

test('new folder while searching keeps the search and says where the folder went', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await page.locator('#search').fill('x');
  await page.locator('#new-folder').click();
  await page.keyboard.type('공부');
  await page.locator('#folder-name-create').click();
  await expect(page.locator('#status')).toHaveText('‘공부’ 폴더를 만들었습니다.');
  await expect(page.locator('#search')).toHaveValue('x');
  expect(await bookmarkTitles(serviceWorker, '1')).toEqual(['A', '음악', '공부']);
  await page.locator('#search').fill('');
  await expect(folderTile(page, '공부')).toBeVisible();
});

test('a folder with a blank name shows as 이름 없는 폴더, and renaming to blank is allowed', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const blank = await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '   ' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'B1', url: 'https://b1.example/' });
    return folder.id;
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);

  const tile = page.locator(`.folder-card[data-folder-id="${blank}"]`);
  await expect(tile.locator('.folder-name')).toHaveText('이름 없는 폴더');
  await expect(tile.locator('.folder-open')).toHaveAttribute('aria-label', '폴더 열기: 이름 없는 폴더');
  await tile.locator('.folder-open').dblclick();
  await expect(page.locator('#folder-path')).toHaveText('이름 없는 폴더');
  await page.keyboard.press('Escape');
  await tile.hover();
  await tile.locator('.card-delete').click();
  await expect(page.locator('#confirm-message')).toHaveText('‘이름 없는 폴더’ 폴더와 안의 북마크 1개를 모두 지울까요?');
  await page.keyboard.press('Escape');

  const musicTile = folderTile(page, '음악');
  await musicTile.hover();
  await musicTile.locator('.card-edit').click();
  await page.locator('.card-rename-input').fill('');
  await page.locator('.card-rename-input').press('Enter');
  await expect(page.locator(`.folder-card[data-folder-id="${music}"] .folder-name`)).toHaveText('이름 없는 폴더');
  expect(await serviceWorker.evaluate(async (id) => (await chrome.bookmarks.get(id))[0]!.title, music)).toBe('');
});

test('a folder is renamed in Chrome from its ✎', async ({ context, extensionId, serviceWorker }) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const tile = folderTile(page, '음악');
  await tile.hover();
  await tile.locator('.card-edit').click();
  const field = page.locator('.card-rename-input');
  await expect(field).toHaveValue('음악');
  await field.fill('노래');
  await field.press('Enter');
  await expect(folderTile(page, '노래')).toBeVisible();
  expect(await serviceWorker.evaluate(async (id) => (await chrome.bookmarks.get(id))[0]!.title, music)).toBe('노래');
});

test('deleting asks first: cancel and Escape keep it, delete removes it from Chrome', async ({ context, extensionId, serviceWorker }) => {
  const { a, music } = await seed(serviceWorker);
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: '빈' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const confirm = page.locator('#confirm');
  const card = page.locator('#cards .card').first();

  await card.hover();
  await card.locator('.card-delete').click();
  await expect(confirm).toBeVisible();
  await expect(page.locator('#confirm-message')).toHaveText('‘A’ 북마크를 지울까요?');
  await expect(page.locator('#confirm .confirm-cancel')).toBeFocused();
  await page.locator('#confirm .confirm-cancel').click();
  await expect(confirm).toBeHidden();
  await card.hover();
  await card.locator('.card-delete').click();
  await page.keyboard.press('Escape');
  await expect(confirm).toBeHidden();
  // Enter on the focused cancel button does not delete either.
  await card.hover();
  await card.locator('.card-delete').click();
  await page.keyboard.press('Enter');
  await expect(confirm).toBeHidden();
  expect(await bookmarkTitles(serviceWorker, '1')).toEqual(['A', '음악', '빈']);

  await card.hover();
  await card.locator('.card-delete').click();
  await page.locator('#confirm .confirm-delete').click();
  await expect(page.locator('#cards .card')).toHaveCount(0);
  expect(await serviceWorker.evaluate((id) => chrome.bookmarks.get(id).then(() => true, () => false), a)).toBe(false);

  // An empty folder, then a folder with contents (counted all the way down).
  const empty = folderTile(page, '빈');
  await empty.hover();
  await empty.locator('.card-delete').click();
  await expect(page.locator('#confirm-message')).toHaveText('‘빈’ 폴더를 지울까요?');
  await page.locator('#confirm .confirm-delete').click();
  await expect(folderTile(page, '빈')).toHaveCount(0);

  const tile = folderTile(page, '음악');
  await tile.hover();
  await tile.locator('.card-delete').click();
  await expect(page.locator('#confirm-message')).toHaveText('‘음악’ 폴더와 안의 북마크 2개, 폴더 1개를 모두 지울까요?');
  await page.locator('#confirm .confirm-delete').click();
  await expect(folderTile(page, '음악')).toHaveCount(0);
  expect(await serviceWorker.evaluate((id) => chrome.bookmarks.get(id).then(() => true, () => false), music)).toBe(false);
  expect(await bookmarkTitles(serviceWorker, '1')).toEqual([]);
});

test('bookmarks are deleted, renamed and tagged inside the folder window too', async ({ context, extensionId, serviceWorker }) => {
  const { jazz } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await openFolder(page, '음악');
  const window = page.locator('#folder-cards');

  // Rename; Escape in the field cancels the rename and keeps the window open.
  const card = window.locator('.card').first();
  await card.hover();
  await card.locator('.card-edit').click();
  await page.locator('.card-rename-input').press('Escape');
  await expect(page.locator('#folder-window')).toBeVisible();
  await card.hover();
  await card.locator('.card-edit').click();
  await page.locator('.card-rename-input').fill('랩');
  await page.locator('.card-rename-input').press('Enter');
  await expect(window.locator('.card-title').first()).toHaveText('랩');

  // Tags.
  await window.locator('.card').first().hover();
  await window.locator('.card').first().locator('.card-tags-edit').click();
  await page.locator('.card-tags-form-input').fill('힙합 ');
  await page.locator('.card-tags-form-input').press('Escape');
  await expect(page.locator('#folder-window')).toBeVisible();
  await expect(window.locator('.card').first().locator('.card-tag')).toHaveText(['#힙합']);

  // Delete inside a subfolder.
  await folderTile(window, '재즈').locator('.folder-open').dblclick();
  await window.locator('.card').first().hover();
  await window.locator('.card').first().locator('.card-delete').click();
  await page.locator('#confirm .confirm-delete').click();
  await expect(window.locator('.cards-empty')).toHaveText('빈 폴더입니다.');
  await expect(page.locator('#folder-window')).toBeVisible();
  expect(await bookmarkTitles(serviceWorker, jazz)).toEqual([]);
});

test('searching shows every matching bookmark, folders included, without folder tiles', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);

  // Tag J1 (two folders down) from the folder window.
  await openFolder(page, '음악');
  await folderTile(page.locator('#folder-cards'), '재즈').locator('.folder-open').dblclick();
  const j1 = page.locator('#folder-cards .card').first();
  await j1.hover();
  await j1.locator('.card-tags-edit').click();
  await page.locator('.card-tags-form-input').fill('재즈곡 ');
  await page.locator('.card-tags-form-input').press('Enter');
  await page.keyboard.press('Escape');
  await expect(page.locator('#folder-window')).toBeHidden();

  await page.locator('#search').fill('재즈');
  await expect(page.locator('#cards .folder-card')).toHaveCount(0);
  expect(await page.locator('#cards .card:not([hidden]) .card-title').allTextContents()).toEqual(['J1']);
  await expect(page.locator('#count')).toHaveText('북마크 4개');
  await expect(page.locator('#section-count')).toHaveText('1');

  await page.locator('#search').fill('');
  await expect(page.locator('#cards .folder-card')).toHaveCount(2);
  expect(await titlesIn(page, '#cards')).toContain('음악');
  // No words: every bookmark again (077), not the number found.
  await expect(page.locator('#section-count')).toHaveText('4');
});

test('changes made elsewhere show in the open folder window, which closes if its folder goes away', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await openFolder(page, '음악');

  await serviceWorker.evaluate((id) => chrome.bookmarks.create({ parentId: id, title: '새 곡', url: 'https://new.example/' }), music);
  await expect.poll(() => titlesIn(page, '#folder-cards')).toEqual(['힙합 영상', '재즈', '새 곡']);
  await expect(folderTile(page, '음악').locator('.card-meta')).toHaveText('북마크 2 · 폴더 1');
  // One made in a folder counts, though the tiles stay the same (077).
  await expect(page.locator('#section-count')).toHaveText('5');

  await serviceWorker.evaluate((id) => chrome.bookmarks.removeTree(id), music);
  await expect(page.locator('#folder-window')).toBeHidden();
  await expect(folderTile(page, '음악')).toHaveCount(0);
  // Those in a folder taken away go with it: A and O1 are left (077).
  await expect(page.locator('#section-count')).toHaveText('2');
});

test('a redraw puts focus back on the same button of the same tile', async ({ context, extensionId, serviceWorker }) => {
  const { a, music } = await seed(serviceWorker);
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const buttons = [
    `.card[data-id="${a}"] .card-edit`,
    `.card[data-id="${a}"] .card-delete`,
    `.folder-card[data-folder-id="${music}"] .card-delete`,
    `.folder-card[data-folder-id="${music}"] .card-edit`,
  ];
  for (const [index, selector] of buttons.entries()) {
    await page.locator(selector).focus();
    // A change made elsewhere redraws every tile.
    await serviceWorker.evaluate((n) => chrome.bookmarks.create({ parentId: '1', title: `N${n}`, url: `https://n${n}.example/` }), index);
    await expect(page.locator('#cards .card-title', { hasText: `N${index}` })).toHaveCount(1);
    await expect(page.locator(selector)).toBeFocused();
  }
});

test('a folder with many bookmarks shows every card at full height, text rows included', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '많음' });
    for (let i = 0; i < 30; i++) await chrome.bookmarks.create({ parentId: folder.id, title: `곡 ${i}`, url: `https://song${i}.example/` });
  });
  const page = await context.newPage();
  await page.setViewportSize({ width: 1100, height: 700 });
  await openGallery(page, extensionId);
  await openFolder(page, '많음');
  await expect(page.locator('#folder-cards .card')).toHaveCount(30);

  /**
   * Titles of the cards shown in the list (off-screen cards skip layout: content-visibility), each
   * with whether its text rows end below the card (cut off). Measured once cards scrolled into view
   * have been laid out: none of them has its contents skipped any more (079: a frame or two, not 1 s).
   */
  const shownCards = () =>
    page.locator('#folder-cards').evaluate(async (list) => {
      const shown = () => {
        const view = list.getBoundingClientRect();
        return [...list.querySelectorAll('.card')].filter((card) => {
          const box = card.getBoundingClientRect();
          return box.bottom > view.top && box.top < view.bottom;
        });
      };
      const skipped = () => shown().some((card) => !card.querySelector('.card-body')!.checkVisibility({ contentVisibilityAuto: true }));
      // At most a second of frames: then measured as they are.
      for (let frames = 0; frames < 60 && skipped(); frames++) await new Promise((drawn) => requestAnimationFrame(drawn));
      return shown().map((card) => {
        const cut = card.querySelector('.card-body')!.getBoundingClientRect().bottom > card.getBoundingClientRect().bottom + 1;
        return `${card.querySelector('.card-title')!.textContent}${cut ? ' (cut)' : ''}`;
      });
    });
  const top = await shownCards();
  expect(top.length).toBeGreaterThan(0);
  expect(top.filter((title) => title.endsWith('(cut)'))).toEqual([]);
  // Also at the end of the list (again once the cards on the way grew to their real height).
  const toEnd = () => page.locator('#folder-cards').evaluate((list) => (list.scrollTop = list.scrollHeight));
  await toEnd();
  await shownCards();
  await toEnd();
  const end = await shownCards();
  expect(end).toContain('곡 29');
  expect(end.filter((title) => title.endsWith('(cut)'))).toEqual([]);
  expect(await page.locator('#folder-cards').evaluate((list) => list.scrollHeight > list.clientHeight)).toBe(true);
});

test('a folder tile looks like a folder, its first items sticking out of it; its name shows as Chrome has it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { music } = await seed(serviceWorker);
  const emoji = await serviceWorker.evaluate(async () => {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '🎵 노래' });
    for (const n of [1, 2, 3, 4]) await chrome.bookmarks.create({ parentId: folder.id, title: `S${n}`, url: `https://s${n}.example/` });
    return folder.id;
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);

  // 음악 holds a bookmark then a folder: two papers, the second a small folder.
  const musicTile = page.locator(`.folder-card[data-folder-id="${music}"]`);
  await expect(musicTile.locator('.folder-thumb .folder-flap')).toHaveCount(1);
  await expect(musicTile.locator('.folder-paper')).toHaveCount(2);
  await expect(musicTile.locator('.folder-paper').nth(0)).not.toHaveClass(/folder-paper--folder/);
  await expect(musicTile.locator('.folder-paper-initial')).toHaveText(['힙']);
  await expect(musicTile.locator('.folder-paper').nth(1)).toHaveClass(/folder-paper--folder/);
  // At most three papers; the emoji stays in the name, and there is no icon button (064: 썸네일 바꾸기,
  // then rename and delete).
  const emojiTile = page.locator(`.folder-card[data-folder-id="${emoji}"]`);
  await expect(emojiTile.locator('.folder-paper-initial')).toHaveText(['S', 'S', 'S']);
  await expect(emojiTile.locator('.folder-name')).toHaveText('🎵 노래');
  await expect(emojiTile.locator('.card-action')).toHaveCount(4);
  await expect(emojiTile.locator('.card-action').first()).toHaveClass(/card-thumb-edit/);
  await expect(emojiTile.locator('.folder-open')).toHaveAttribute('aria-label', '폴더 열기: 🎵 노래');

  // Renaming starts from the whole name, emoji included.
  await emojiTile.hover();
  await emojiTile.locator('.card-edit').click();
  await expect(page.locator('.card-rename-input')).toHaveValue('🎵 노래');
  await page.locator('.card-rename-input').fill('노래 모음');
  await page.locator('.card-rename-input').press('Enter');
  await expect.poll(() => serviceWorker.evaluate(async (id) => (await chrome.bookmarks.get(id))[0]!.title, emoji)).toBe('노래 모음');
  await expect(page.locator(`.folder-card[data-folder-id="${emoji}"] .folder-name`)).toHaveText('노래 모음');
});

test('with two bookmark bars, the account’s and this device’s, the account’s is the home and the other a folder named so (080)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await installModule(serviceWorker, 'src/gallery/folder-colors.ts', 'folderColorsModule');
  const { account, music, before, after } = await serviceWorker.evaluate(async () => {
    const { folderKey } = (globalThis as unknown as { folderColorsModule: typeof import('../../src/gallery/folder-colors') }).folderColorsModule;
    const keyOf = async (id: string) => {
      const nodes = new Map<string, chrome.bookmarks.BookmarkTreeNode>();
      const walk = (node: chrome.bookmarks.BookmarkTreeNode) => {
        nodes.set(node.id, node);
        node.children?.forEach(walk);
      };
      (await chrome.bookmarks.getTree()).forEach(walk);
      return folderKey(nodes, id)!;
    };
    // This device's 음악, pink when the gallery was last open, renamed since; the account's came meanwhile.
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    const before = await keyOf(music.id);
    await chrome.storage.sync.set({ fc: { [before]: 'pink' } });
    await chrome.storage.local.set({ folderColorIds: { [music.id]: before } });
    await chrome.bookmarks.update(music.id, { title: '노래' });
    const folder = await chrome.bookmarks.create({ parentId: '2', title: '계정' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'Synced', url: 'https://synced.example/' });
    await chrome.bookmarks.create({ parentId: folder.id, title: '음악' });
    await chrome.bookmarks.create({ parentId: '1', title: 'Here', url: 'https://here.example/' });
    return { account: folder.id, music: music.id, before, after: await keyOf(music.id) };
  });
  const page = await context.newPage();
  // A test's Chrome has one set of top-level folders: folder 계정 stands for the account's bookmark bar,
  // beside this device's, as Chrome gives them once signed in with bookmarks of both kinds (134 on).
  await page.addInitScript((account) => {
    const bookmarks = (globalThis as { chrome?: { bookmarks?: typeof chrome.bookmarks } }).chrome?.bookmarks;
    if (!bookmarks) return;
    const real = bookmarks.getTree.bind(bookmarks) as () => Promise<chrome.bookmarks.BookmarkTreeNode[]>;
    bookmarks.getTree = (async () => {
      const tree = await real();
      const [device, other] = tree[0]!.children!;
      const bar = other!.children!.find((node) => node.id === account)!;
      other!.children = other!.children!.filter((node) => node !== bar);
      const mark = (node: chrome.bookmarks.BookmarkTreeNode, syncing: boolean) => {
        node.syncing = syncing;
        node.children?.forEach((child) => mark(child, syncing));
      };
      mark(device!, false);
      mark(bar, true);
      Object.assign(device!, { folderType: 'bookmarks-bar' });
      Object.assign(bar, { folderType: 'bookmarks-bar', title: device!.title, parentId: tree[0]!.id });
      tree[0]!.children!.push(bar);
      return tree;
    }) as typeof bookmarks.getTree;
  }, account);
  await openGallery(page, extensionId);
  await expect(page.locator('#cards .card .card-title')).toHaveText(['Synced']);
  await expect(page.locator('#cards .folder-card .card-title')).toHaveText(['음악', / \(이 기기에만\)$/]);
  // The color goes with the one renamed, and stays with the account's; renamed back, both have it as one.
  const colors = async () => (await serviceWorker.evaluate(() => chrome.storage.sync.get('fc'))).fc;
  await expect.poll(colors).toEqual({ [before]: 'pink', [after]: 'pink' });
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: '음악' }), music);
  await expect.poll(colors).toEqual({ [before]: 'pink' });
  // Opened, it is a folder like the others; a new folder goes in the home.
  await page.locator('#cards .folder-card .folder-open').last().dblclick();
  await expect(page.locator('#folder-cards .card-title')).toHaveText(['음악', 'Here']);
  await page.locator('#folder-close').click();
  await page.locator('#new-folder').click();
  await page.locator('#folder-name-input').fill('새것');
  await page.keyboard.press('Enter');
  await expect(page.locator('#cards .folder-card .card-title')).toHaveText(['음악', '새것', / \(이 기기에만\)$/]);
  expect(await serviceWorker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), account)).toEqual(['Synced', '음악', '새것']);
  // Moved to this device's by 폴더로 옮기기, the toast says so too (086).
  await page.locator('#cards .card .card-link').focus();
  await page.locator('#cards .card .card-move').press('Enter');
  await page.locator('#move-list .move-option', { hasText: '(이 기기에만)' }).first().click();
  await expect(page.locator('#status')).toContainText(/ \(이 기기에만\)’ 폴더로 옮겼습니다\./);
});
