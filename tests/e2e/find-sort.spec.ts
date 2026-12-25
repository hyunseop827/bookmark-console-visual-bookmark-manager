// Finding and sorting out (047): search results by how well they match and Enter to open the best,
// moving a bookmark or folder to another folder from the dock, and tags in use offered while typing.
import type { Locator, Page, Worker } from '@playwright/test';
import { chooseShow, expect, keepTabs, redrawnSince, test } from './fixtures';

async function openGallery(page: Page, extensionId: string, width = 1440) {
  await page.setViewportSize({ width, height: 1000 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const tile = (page: Page, title: string) =>
  page.locator('#cards').locator('.card, .folder-card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });

function childTitles(worker: Worker, id: string) {
  return worker.evaluate(async (id) => (await chrome.bookmarks.getChildren(id)).map((node) => node.title), id);
}

/** Tags `title`'s card from its own bar (a narrow window, where the bar shows): types `text`, then closes. */
async function tagCard(page: Page, title: string, text: string) {
  const card = tile(page, title);
  await card.hover();
  await card.locator('.card-tags-edit').click();
  const input = card.locator('.card-tags-form-input');
  await input.fill(text);
  await input.press('Enter');
  await input.press('Enter');
  await expect(input).toHaveCount(0);
}

test('search results come by how well they match, the chosen sort among equals; Enter opens the first', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    for (const [title, url] of [
      ['Old page', 'https://jazz.example/'],
      ['My jazz', 'https://b.example/'],
      ['Tagged', 'https://c.example/'],
      ['Jazz bar', 'https://d.example/'],
      ['Other', 'https://e.example/'],
    ]) await chrome.bookmarks.create({ parentId: '1', title, url });
  });
  await context.route('https://d.example/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>D</title>' }));
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  await tagCard(page, 'Tagged', 'jazz');
  await page.locator('#search').fill('jazz');
  const shown = () => page.locator('#cards .card:not([hidden]) .card-title').allTextContents();
  // Title starting with it, title holding it, a tag being it, then the site only.
  await expect.poll(shown).toEqual(['Jazz bar', 'My jazz', 'Tagged', 'Old page']);
  // Another word: the order follows.
  await page.locator('#search').fill('page');
  await expect.poll(shown).toEqual(['Old page']);
  await page.locator('#search').fill('jazz');
  await expect.poll(shown).toEqual(['Jazz bar', 'My jazz', 'Tagged', 'Old page']);

  const opened = context.waitForEvent('page');
  await page.locator('#search').press('Enter');
  expect((await opened).url()).toBe('https://d.example/');
});

test('a name changed while searching is the one looked for at the next letter, and its result stays in its place among equals (079)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const { mine, folder } = await serviceWorker.evaluate(async () => {
    const add = async (title: string, url?: string, parentId = '1') => (await chrome.bookmarks.create({ parentId, title, ...(url !== undefined && { url }) })).id;
    const mine = await add('My jazz', 'https://a.example/');
    await add('Jazz one', 'https://b.example/');
    await add('Jazz two', 'https://c.example/');
    const folder = await add('Records');
    await add('Live', undefined, folder);
    return { mine, folder };
  });
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  const shown = () => page.locator('#cards > :not([hidden]) .card-title').allTextContents();
  /** The names shown once `words` are typed. */
  const find = async (words: string) => {
    await page.locator('#search').fill(words);
    return shown();
  };
  const rename = async (tile: Locator, name: string) => {
    await tile.hover();
    await tile.locator('.card-edit').click();
    await tile.locator('.card-rename-input').fill(name);
    await page.keyboard.press('Enter');
    await expect(tile.locator('.card-title')).toHaveText(name);
  };
  // Chrome's bookmarks are read again after a change only once let go: until then the gallery goes by what it knows.
  await page.evaluate(() => {
    const getTree = chrome.bookmarks.getTree.bind(chrome.bookmarks);
    const held = new Promise<void>((letGo) => Object.assign(window, { letGo }));
    Object.assign(chrome.bookmarks, { getTree: () => held.then(() => getTree()) });
  });

  expect(await find('jazz')).toEqual(['Jazz one', 'Jazz two', 'My jazz']);
  await rename(page.locator(`#cards .card[data-id="${mine}"]`), 'Jazz zero');
  // As good a match as the others now: first, as in Chrome's order.
  expect(await find('jaz')).toEqual(['Jazz zero', 'Jazz one', 'Jazz two']);
  expect(await find('zero')).toEqual(['Jazz zero']);
  expect(await find('my')).toEqual([]);

  // So with a folder's name, which the folders inside it are found by too.
  await chooseShow(page, 'folders');
  expect(await find('records')).toEqual(['Records', 'Live']);
  await rename(page.locator(`#cards .folder-card[data-folder-id="${folder}"]`), 'Vinyl');
  expect(await find('record')).toEqual([]);
  expect(await find('vinyl')).toEqual(['Vinyl', 'Live']);

  // Renamed elsewhere: gone from these results once read again.
  await serviceWorker.evaluate((id) => chrome.bookmarks.update(id, { title: 'Tapes' }), folder);
  await page.evaluate(() => (window as unknown as { letGo: () => void }).letGo());
  await expect.poll(shown).toEqual([]);
  expect(await find('tapes')).toEqual(['Tapes', 'Live']);
});

test('letters typed while scrolled down leave the page where it is, though the results change places (079)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (let i = 0; i < 160; i++) {
      const title = [`music ${i}`, `the museum ${i}`, `my ${i}`, `page ${i}`][i % 4]!;
      await chrome.bookmarks.create({ parentId: '1', title, url: `https://p${i}.example/` });
    }
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await expect(page.locator('#cards .card')).toHaveCount(160);
  /** Where the page stands once what changed is drawn (Chrome goes along with a tile as it draws). */
  const standing = () =>
    page.evaluate(async () => {
      for (let frames = 0; frames < 3; frames++) await new Promise((drawn) => requestAnimationFrame(drawn));
      return Math.round(window.scrollY);
    });
  await page.evaluate(() => window.scrollTo(0, 700));
  expect(await standing()).toBe(700);
  await page.locator('#search').evaluate((field: HTMLInputElement) => field.focus({ preventScroll: true }));
  // "m" is in every address, "mu" in half of the titles.
  for (const [key, found] of [
    ['m', 160],
    ['u', 80],
    ['Backspace', 160],
  ] as const) {
    await page.keyboard.press(key);
    await expect(page.locator('#cards .card:not([hidden])')).toHaveCount(found);
    expect(await standing()).toBe(700);
  }
  // So with one added to the results elsewhere, above, whose height Chrome knows only once it is drawn: the
  // others, in the list's order already, do not move.
  await page.locator('#search').fill('music');
  await expect(page.locator('#cards .card:not([hidden])')).toHaveCount(40);
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', index: 0, title: 'music new', url: 'https://new.example/' }));
  await expect(page.locator('#cards .card:not([hidden])')).toHaveCount(41);
  expect(await standing()).toBe(700);
  // Only while they change: as the page is scrolled it holds on to its tiles again (those not drawn yet get their heights then).
  await expect(page.locator('#cards')).toHaveCSS('overflow-anchor', 'auto');

  /** Types "mu", then `words` once that is drawn, sooner than the page is let go. */
  const typeFast = (words: string) =>
    page.locator('#search').evaluate(async (field: HTMLInputElement, words) => {
      const type = (value: string) => {
        field.value = value;
        field.dispatchEvent(new InputEvent('input', { bubbles: true }));
      };
      type('mu');
      await new Promise((drawn) => requestAnimationFrame(() => setTimeout(drawn)));
      type(words);
    }, words);
  await typeFast('m');
  expect(await standing()).toBe(700);
  // Cleared, the page goes along with a tile on the screen, as ever.
  await typeFast('');
  expect(await standing()).toBeGreaterThan(700);
});

test('the dock moves a bookmark to a folder chosen by typing, the last ones first; the toast puts it back', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    await chrome.bookmarks.create({ parentId: '1', title: '공부' });
    for (const title of ['A', 'B']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const before = await childTitles(serviceWorker, '1');
  await tile(page, 'A').locator('.card-link').click();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  const dialog = page.locator('#move-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#move-title')).toHaveText('‘A’ 옮길 폴더');
  await expect(page.locator('#move-filter')).toBeFocused();
  // Every folder but the one it is in (the bookmark bar, 맨 위), with the folders above it from below
  // the bookmark bar (054).
  const names = () => page.locator('#move-list .move-option-name').allTextContents();
  expect(await names()).toEqual(expect.arrayContaining(['음악', '재즈', '공부']));
  expect(await names()).not.toContain('북마크바');
  expect(await names()).not.toContain('맨 위');
  await expect(page.locator('#move-list .move-option', { hasText: '재즈' }).locator('.move-option-path')).toHaveText('음악');
  await page.locator('#move-filter').fill('재');
  expect(await names()).toEqual(['재즈']);
  await page.locator('#move-filter').press('Enter');
  await expect(dialog).toBeHidden();
  await expect.poll(async () => (await serviceWorker.evaluate(() => chrome.bookmarks.search({ title: 'A' })))[0]?.parentId).not.toBe('1');
  await expect(page.locator('#status')).toContainText('‘재즈’ 폴더로 옮겼습니다.');
  await page.locator('#status').getByRole('button', { name: '되돌리기' }).click();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(before);

  // Next time 재즈 comes first; ↓ marks the next, a press takes one; Escape cancels.
  await tile(page, 'B').locator('.card-link').click();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  expect((await names())[0]).toBe('재즈');
  await page.locator('#move-filter').press('ArrowDown');
  await expect(page.locator('#move-list .move-option').nth(1)).toHaveAttribute('aria-selected', 'true');
  // Escape cancels at once, with words typed too.
  await page.locator('#move-filter').fill('공');
  await page.locator('#move-filter').press('Escape');
  await expect(dialog).toBeHidden();
  expect(await childTitles(serviceWorker, '1')).toEqual(before);
  await tile(page, 'B').locator('.card-link').focus();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  await page.locator('#move-list .move-option', { hasText: '공부' }).click();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(before.filter((title) => title !== 'B'));

  // Back to the bookmark bar: 맨 위, and the toast says so (054). By focus: the dock shows B already, and a
  // press on the chosen tile opens its page in a tab.
  await page.locator('#search').fill('b.example');
  await tile(page, 'B').locator('.card-link').focus();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  await page.locator('#move-list .move-option', { hasText: '맨 위' }).click();
  await expect.poll(() => childTitles(serviceWorker, '1')).toContain('B');
  await expect(page.locator('#status')).toContainText('‘B’을(를) 맨 위로 옮겼습니다.');
});

test('a folder is not offered itself or the folders inside it', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    const music = await chrome.bookmarks.create({ parentId: '1', title: '음악' });
    await chrome.bookmarks.create({ parentId: music.id, title: '재즈' });
    await chrome.bookmarks.create({ parentId: '1', title: '공부' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, '음악').locator('.folder-open').click();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  const names = await page.locator('#move-list .move-option-name').allTextContents();
  expect(names).toContain('공부');
  expect(names).not.toContain('음악');
  expect(names).not.toContain('재즈');
  await page.keyboard.press('Escape');
});

test('a window opened again before Chrome tells that it closed answers for itself (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (const title of ['A', 'B']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
    await chrome.bookmarks.create({ parentId: '1', title: '공부' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const before = await childTitles(serviceWorker, '1');
  /** Closes the window `id` as Escape does and presses 독's `action` for the tile picked next, within one frame. */
  const again = (id: string, action: string, next: string) =>
    page.evaluate(
      ({ id, action, next }) => {
        (document.getElementById(id) as HTMLDialogElement).close();
        [...document.querySelectorAll<HTMLElement>('#cards .card')].find((card) => card.querySelector('.card-title')?.textContent === next)!.querySelector<HTMLElement>('.card-link')!.focus();
        [...document.querySelectorAll<HTMLElement>('#dock .dock-action')].find((button) => button.textContent!.includes(action))!.click();
      },
      { id, action, next },
    );
  const settled = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))));

  await tile(page, 'A').locator('.card-link').focus();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  await expect(page.locator('#move-dialog')).toBeVisible();
  await again('move-dialog', '폴더로 옮기기', 'B');
  await settled();
  await expect(page.locator('#move-title')).toHaveText('‘B’ 옮길 폴더');
  await page.keyboard.type('공부');
  await page.keyboard.press('Enter');
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(before.filter((title) => title !== 'B'));
  await page.locator('#status').getByRole('button', { name: '되돌리기' }).click();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(before);
  // Back on the page too, not only in Chrome.
  await expect(tile(page, 'B')).toBeVisible();

  // So the question before deleting: only the one asked about goes.
  await tile(page, 'A').locator('.card-link').focus();
  await page.keyboard.press('Delete');
  await expect(page.locator('#confirm')).toBeVisible();
  await again('confirm', '지우기', 'B');
  await settled();
  await expect(page.locator('#confirm-message')).toContainText('B');
  await page.locator('#confirm .confirm-delete').click();
  await expect(page.locator('#confirm')).toBeHidden();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(before.filter((title) => title !== 'B'));
});

/**
 * Opens the window of 폴더로 옮기기 for `title` from 독, does `choose`, and only then has Chrome tell the gallery
 * its bookmarks, as they are after `change` (086).
 */
async function toldLate(page: Page, worker: Worker, title: string, choose: () => Promise<void>, change: () => Promise<unknown>) {
  await redrawnSince(page, worker);
  await page.evaluate(() => {
    const read = chrome.bookmarks.getTree;
    localStorage.removeItem('gallery.recentFolders');
    chrome.bookmarks.getTree = (() =>
      new Promise((told) => {
        (globalThis as unknown as { tell: () => Promise<void> }).tell = () => read().then(told);
        chrome.bookmarks.getTree = read;
      })) as typeof chrome.bookmarks.getTree;
  });
  await tile(page, title).locator('.card-link').focus();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).press('Enter');
  await choose();
  await change();
  await page.evaluate(() => (globalThis as unknown as { tell: () => Promise<void> }).tell());
}

test('폴더로 옮기기 pressed right after a change shows the folders as they are by then (086)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (const title of ['공부', '음악']) await chrome.bookmarks.create({ parentId: '1', title });
    await chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, 'A').locator('.card-link').focus();
  const names = () => page.locator('#move-list .move-option-name').allTextContents();

  // Moved into 공부: not the folder it is in now, but the one it was in. Taken as they come in, the button pressed
  // again before that move is on its way, the window closed, and once more: the folders are read after the move.
  // All of it in the page, as the gallery drawn again before A is back has no tile to press the button for.
  const first = await page.evaluate(async () => {
    const idOf = async (title: string) => (await chrome.bookmarks.search({ title }))[0]!.id;
    const press = () => document.querySelector<HTMLElement>('#dock .dock-action[data-action="move"]')!.click();
    const dialog = document.getElementById('move-dialog') as HTMLDialogElement;
    const list = document.getElementById('move-list')!;
    const shown = () => [...list.querySelectorAll('.move-option-name')].map((name) => name.textContent);
    await chrome.bookmarks.move(await idOf('A'), { parentId: await idOf('공부') });
    press();
    await new Promise<void>((done) => {
      new MutationObserver(() => shown()[0] === '맨 위' && done()).observe(list, { childList: true });
      setTimeout(done, 5_000);
    });
    const names = shown();
    list.querySelector<HTMLElement>('.move-option')!.click();
    press();
    for (let turn = 0; turn < 20 && !dialog.open; turn++) await null;
    dialog.close();
    press();
    return names;
  });
  expect(first).toEqual(['맨 위', '음악', '기타 북마크']);
  await expect(page.locator('#status')).toContainText('‘A’을(를) 맨 위로 옮겼습니다.');
  await expect.poll(names).toEqual(['공부', '음악', '기타 북마크']);
  expect(await childTitles(serviceWorker, '1')).toEqual(['공부', '음악', 'A']);
  await page.keyboard.press('Escape');

  // A folder made just now is offered, one renamed by its new name, as is what is moved; the toast says so.
  await redrawnSince(page, serviceWorker);
  await tile(page, 'A').locator('.card-link').focus();
  await page.evaluate(async () => {
    const idOf = async (title: string) => (await chrome.bookmarks.search({ title }))[0]!.id;
    await chrome.bookmarks.create({ parentId: await idOf('공부'), title: '새 폴더' });
    await chrome.bookmarks.update(await idOf('음악'), { title: '노래' });
    await chrome.bookmarks.update(await idOf('A'), { title: 'AA' });
    document.querySelector<HTMLElement>('#dock .dock-action[data-action="move"]')!.click();
  });
  await expect.poll(names).toEqual(['공부', '새 폴더', '노래', '기타 북마크']);
  await expect(page.locator('#move-title')).toHaveText('‘AA’ 옮길 폴더');
  await page.locator('#move-list .move-option', { hasText: '새 폴더' }).click();
  await expect(page.locator('#status')).toContainText('‘AA’을(를) ‘새 폴더’ 폴더로 옮겼습니다.');
  await page.locator('#status').getByRole('button', { name: '되돌리기' }).click();
  await expect.poll(() => childTitles(serviceWorker, '1')).toEqual(['공부', '노래', 'AA']);
});

test('the window of 폴더로 옮기기 opens at once and gets what is typed next, whether or not Chrome tells its folders (086)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    for (const title of ['공부', '음악']) await chrome.bookmarks.create({ parentId: '1', title });
    for (const title of ['A', 'B']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const names = page.locator('#move-list .move-option-name');
  const filter = page.locator('#move-filter');
  // Not told (yet): the folders are the gallery's. N is a shortcut's key on the page (새 폴더). The toast has
  // the names as they are by then.
  await page.evaluate(() => void (chrome.bookmarks.getTree = (() => new Promise(() => {})) as typeof chrome.bookmarks.getTree));
  await tile(page, 'A').locator('.card-link').focus();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).press('Enter');
  await page.keyboard.type('n');
  await expect(filter).toHaveValue('n');
  await serviceWorker.evaluate(async () => {
    for (const [title, now] of [['음악', '노래'], ['A', 'AA']]) await chrome.bookmarks.update((await chrome.bookmarks.search({ title }))[0]!.id, { title: now! });
  });
  await filter.fill('음');
  await page.keyboard.press('Enter');
  await expect(page.locator('#status')).toContainText('‘AA’을(를) ‘노래’ 폴더로 옮겼습니다.');
  expect(await childTitles(serviceWorker, '1')).toEqual(['공부', '노래', 'B']);

  // It cannot be told: the gallery's folders stay, and nothing goes wrong. Enter held down on the button opens
  // the window and takes no folder.
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await page.evaluate(() => {
    addEventListener('unhandledrejection', ({ reason }) => ((globalThis as { unhandled?: string }).unhandled = String(reason)));
    chrome.bookmarks.getTree = (() => Promise.reject(new Error('No bookmarks'))) as typeof chrome.bookmarks.getTree;
  });
  await tile(page, 'B').locator('.card-link').focus();
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).focus();
  for (let times = 0; times < 4; times++) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(page.locator('#move-dialog')).toBeVisible();
  await expect(names).toHaveText(['노래', '공부', '기타 북마크']);
  expect(await childTitles(serviceWorker, '1')).toEqual(['공부', '노래', 'B']);
  expect(await page.evaluate(() => (globalThis as { unhandled?: string }).unhandled)).toBeUndefined();
});

test('folders told late come in, but not under one being chosen: that is the one taken (086)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (const title of ['공부', '노래']) await chrome.bookmarks.create({ parentId: '1', title });
    await chrome.bookmarks.create({ parentId: '1', title: 'B', url: 'https://b.example/' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const names = page.locator('#move-list .move-option-name');
  /** With `made` first in the bar by the time they are told. */
  const toldAfter = (choose: () => Promise<void>, made: string) =>
    toldLate(page, serviceWorker, 'B', choose, () => serviceWorker.evaluate((title) => chrome.bookmarks.create({ parentId: '1', index: 0, title }), made));
  /** B went to `folder`, and is put back. */
  const taken = async (folder: string) => {
    await expect(page.locator('#status')).toContainText(`‘B’을(를) ‘${folder}’ 폴더로 옮겼습니다.`);
    await page.locator('#status').getByRole('button', { name: '되돌리기' }).click();
    await expect.poll(() => childTitles(serviceWorker, '1')).toContain('B');
  };

  // Nothing found yet by what is typed: it comes in.
  await toldAfter(() => page.keyboard.type('가요'), '가요');
  await expect(names).toHaveText(['가요']);
  await page.keyboard.press('Escape');

  // One marked by ↑↓, the first again too: the folders stay until the next letter.
  await toldAfter(async () => {
    for (const key of ['ArrowDown', 'ArrowUp']) await page.keyboard.press(key);
  }, '동요');
  await expect(names).toHaveText(['가요', '공부', '노래', '기타 북마크']);
  await page.keyboard.type('요');
  await expect(names).toHaveText(['동요', '가요']);
  await page.keyboard.press('Escape');

  // A Korean syllable left open is ended by Enter, which says its letters again: no next letter.
  const session = await context.newCDPSession(page);
  await toldAfter(async () => {
    await session.send('Input.imeSetComposition', { text: '요', selectionStart: 1, selectionEnd: 1 });
    await expect(names).toHaveText(['동요', '가요']);
  }, '민요');
  await session.send('Input.insertText', { text: '요' });
  await page.keyboard.press('Enter');
  await taken('동요');

  // Pressed, and let go once they came: by the mouse, and by a finger, whose click lands on what is there by then.
  const row = page.locator('#move-list .move-option', { hasText: '공부' });
  await toldAfter(async () => {
    await row.hover();
    await page.mouse.down();
  }, '농요');
  await page.mouse.up();
  await taken('공부');
  await toldAfter(async () => {
    const { x, y } = (await row.boundingBox())!;
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x + 20, y: y + 4 }] });
  }, '판소리');
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await taken('공부');
});

test('nothing told late moves the window of 폴더로 옮기기 under a press: it takes what was pressed (086)', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    for (const title of ['공부', '노래']) await chrome.bookmarks.create({ parentId: '1', title });
    await chrome.bookmarks.create({ parentId: '1', title: 'B', url: 'https://b.example/' });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId);
  const session = await context.newCDPSession(page);
  const names = page.locator('#move-list .move-option-name');
  const row = page.locator('#move-list .move-option', { hasText: '공부' });
  const touch = async (target: Locator, { x, y }: { x: number; y: number }) => {
    const box = (await target.boundingBox())!;
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + x, y: box.y + y }] });
  };
  const letGo = () => session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  /** With `title` named `now`, and `made` folders 새것 first in the bar, by the time they are told. */
  const toldAfter = (title: string, press: () => Promise<void>, now: string, made = 0) =>
    toldLate(page, serviceWorker, title, press, () =>
      serviceWorker.evaluate(async ({ title, now, made }) => {
        await chrome.bookmarks.update((await chrome.bookmarks.search({ title }))[0]!.id, { title: now });
        for (let n = 0; n < made; n++) await chrome.bookmarks.create({ parentId: '1', index: 0, title: '새것' });
      }, { title, now, made }));

  // 취소 by a finger, nothing found yet by what is typed: found, they would make the window taller there.
  await toldAfter('B', async () => {
    await page.keyboard.type('새');
    await touch(page.locator('#move-dialog .confirm-cancel'), { x: 20, y: 18 });
  }, 'B', 4);
  await letGo();
  await expect(page.locator('#move-dialog')).toBeHidden();
  expect(await page.locator('#move-dialog').evaluate((dialog: HTMLDialogElement) => dialog.returnValue)).toBe('cancel');

  // A folder by a finger, what is moved named in several lines by then.
  const long = '크롬 웹스토어에 확장 프로그램을 처음 올리는 사람을 위한 안내, 등록비와 개인정보 처리방침과 심사 기간까지';
  await toldAfter('B', () => touch(row, { x: 20, y: 4 }), long);
  await letGo();
  await expect(page.locator('#status')).toContainText(`‘${long}’을(를) ‘공부’ 폴더로 옮겼습니다.`);
  await page.locator('#status').getByRole('button', { name: '되돌리기' }).click();
  await expect.poll(() => childTitles(serviceWorker, '1')).toContain(long);

  // Just above the window, let go before: the title and the folders come in with the next letter.
  await toldAfter(long, async () => {
    const box = (await page.locator('#move-dialog').boundingBox())!;
    await page.mouse.click(box.x + 40, box.y - 4);
  }, 'B', 1);
  await expect(names).toHaveText(['새것', '새것', '새것', '새것', '공부', '노래', '기타 북마크']);
  await expect(page.locator('#move-title')).toHaveText(`‘${long}’ 옮길 폴더`);
  await page.locator('#move-filter').focus();
  await page.keyboard.type('새');
  await expect(names).toHaveText(['새것', '새것', '새것', '새것', '새것']);
  await expect(page.locator('#move-title')).toHaveText('‘B’ 옮길 폴더');
  await page.keyboard.press('Escape');

  // Beside the window, by a double press on 독's button: they come in at once, as nothing of it comes there.
  const button = (await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).boundingBox())!;
  await toldAfter('B', () => page.mouse.click(button.x + 8, button.y + 8), 'BB', 1);
  await expect(names).toHaveText(['새것', '새것', '새것', '새것', '새것', '새것', '공부', '노래', '기타 북마크']);
  await expect(page.locator('#move-title')).toHaveText('‘BB’ 옮길 폴더');
});

test('폴더로 옮기기 pressed as a name is typed on the tile asks by the new name (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(() => chrome.bookmarks.create({ parentId: '1', title: 'A', url: 'https://a.example/' }));
  const page = await context.newPage();
  await openGallery(page, extensionId);
  await tile(page, 'A').locator('.card-link').click();
  await page.keyboard.press('F2');
  await page.locator('.card-rename-input').fill('새 이름');
  await page.locator('#dock .dock-action', { hasText: '폴더로 옮기기' }).click();
  await expect(page.locator('#move-title')).toHaveText('‘새 이름’ 옮길 폴더');
});

test('the tag field offers tags in use, most used first, narrowed by what is typed; Tab, ↓ Enter or a press adds one', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await serviceWorker.evaluate(async () => {
    for (const title of ['A', 'B', 'C', 'D', 'E']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  await tagCard(page, 'A', '힙합 재즈');
  await tagCard(page, 'B', '힙합');
  const card = tile(page, 'C');
  await card.hover();
  await card.locator('.card-tags-edit').click();
  const input = card.locator('.card-tags-form-input');
  const offered = () => card.locator('.card-tags-suggestion').allTextContents();
  await expect.poll(offered).toEqual(['#힙합', '#재즈']);
  // A warning bubble still sits above the box, over the suggestions under it.
  await input.fill(`${'x'.repeat(26)} `);
  const bubble = card.locator('.card-tags-bubble');
  await expect(bubble).toBeVisible();
  const bubbleBox = (await bubble.boundingBox())!;
  const fieldBox = (await card.locator('.card-tags-form-field').boundingBox())!;
  expect(bubbleBox.y + bubbleBox.height).toBeLessThanOrEqual(fieldBox.y);
  await input.fill('재');
  await expect.poll(offered).toEqual(['#재즈']);
  await input.press('Tab');
  await expect(card.locator('.card-tags-form-chip > span')).toHaveText(['#재즈']);
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect.poll(offered).toEqual(['#힙합']);
  await input.press('ArrowDown');
  await expect(card.locator('.card-tags-suggestion').first()).toHaveAttribute('aria-selected', 'true');
  await input.press('Enter');
  await expect(card.locator('.card-tags-form-chip > span')).toHaveText(['#재즈', '#힙합']);
  await expect(card.locator('.card-tags-suggestions')).toBeHidden();
  await input.press('Enter');
  await expect(card.locator('.card-tag')).toHaveText(['#재즈', '#힙합']);

  // After a tag typed and added with Enter, the empty field offers again; case does not matter, nor "#".
  const third = tile(page, 'D');
  await third.hover();
  await third.locator('.card-tags-edit').click();
  const field = third.locator('.card-tags-form-input');
  await field.fill('새것');
  await field.press('Enter');
  await expect(field).toHaveValue('');
  await expect.poll(() => third.locator('.card-tags-suggestion').allTextContents()).toEqual(['#힙합', '#재즈']);
  await field.fill('#재');
  await expect.poll(() => third.locator('.card-tags-suggestion').allTextContents()).toEqual(['#재즈']);
  await field.fill('');
  await field.press('Escape');

  // A press on one adds it, and the editor stays open.
  const other = tile(page, 'D');
  await other.hover();
  await other.locator('.card-tags-edit').click();
  await other.locator('.card-tags-suggestion', { hasText: '#재즈' }).click();
  await expect(other.locator('.card-tags-form-chip > span')).toHaveText(['#새것', '#재즈']);
  await expect(other.locator('.card-tags-form-input')).toBeFocused();
  await other.locator('.card-tags-form-input').press('Escape');

  // Tags differing only in case are one tag: offered once, counted together, and not to a card that
  // has it. lofi + Lofi + LOFI is 3 uses, as many as 재즈 and 힙합 (then by name: Latin first), while
  // each spelling alone is 1.
  await tagCard(page, 'A', 'lofi');
  await tagCard(page, 'B', 'Lofi');
  await tagCard(page, 'D', 'LOFI');
  const counted = tile(page, 'E');
  await counted.hover();
  await counted.locator('.card-tags-edit').click();
  await expect
    .poll(async () => (await counted.locator('.card-tags-suggestion').allTextContents()).map((text) => text.toLowerCase()))
    .toEqual(['#lofi', '#재즈', '#힙합', '#새것']);
  await counted.locator('.card-tags-form-input').press('Escape');
  for (const [title, expected] of [
    ['E', 1],
    ['A', 0],
  ] as const) {
    const target = tile(page, title);
    await target.hover();
    await target.locator('.card-tags-edit').click();
    await expect
      .poll(async () => (await target.locator('.card-tags-suggestion').allTextContents()).filter((text) => text.toLowerCase() === '#lofi').length)
      .toBe(expected);
    await target.locator('.card-tags-form-input').press('Escape');
  }
});

const shownTitles = (page: Page) => page.locator('#cards .card:not([hidden]) .card-title').allTextContents();

test('모두 열기 opens what a search found, in the order shown, behind the gallery; bookmarklets stay out (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (const [title, url] of [
      ['My jazz', 'about:blank#mine'],
      ['Jazz bar', 'about:blank#bar'],
      ['Jazz script', 'javascript:alert(1)'],
      ['Other', 'about:blank#other'],
    ]) await chrome.bookmarks.create({ parentId: '1', title, url });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  const all = page.locator('#open-all');
  const watch = page.locator('#watch-all');
  // Not over the bookmarks as they are, nor for folders or 중복, nor for a script alone.
  await expect(all).toBeHidden();
  await page.locator('#search').fill('jazz');
  await expect.poll(() => shownTitles(page)).toEqual(['Jazz bar', 'Jazz script', 'My jazz']);
  await expect(all).toBeVisible();
  await expect(watch).toBeHidden();
  await chooseShow(page, 'folders');
  await expect(all).toBeHidden();
  await chooseShow(page, 'all');
  await page.locator('#search').fill('script');
  await expect(all).toBeHidden();
  await page.locator('#search').fill('jazz');

  // Pressed twice, once.
  await all.dblclick();
  await expect(page.locator('#status')).toContainText('새 탭 2개를 열었습니다.');
  const opened = () => context.pages().map((tab) => tab.url()).filter((url) => url.startsWith('about:blank#'));
  await expect.poll(opened).toEqual(['about:blank#bar', 'about:blank#mine']);
  // The gallery is still the tab in front.
  expect(await page.evaluate(() => document.visibilityState)).toBe('visible');
});

test('모두 열기 asks first from 15 on; an open tag has it too (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (let i = 1; i <= 15; i++) await chrome.bookmarks.create({ parentId: '1', title: `Page ${i}`, url: `https://page${i}.example/` });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  await tagCard(page, 'Page 3', 'music');
  const tabs = await keepTabs(page);
  await page.locator('#search').fill('page');
  await page.locator('#open-all').click();
  const confirm = page.locator('#confirm');
  await expect(confirm).toContainText('북마크 15개를 새 탭으로 한꺼번에 열까요?');
  // Nothing is deleted: its button is not in the warning color, and is again for the next question.
  await expect(confirm.locator('button[value="delete"]')).toHaveClass('confirm-create');
  await page.keyboard.press('Escape');
  await expect(confirm).toBeHidden();
  await expect(confirm.locator('button[value="delete"]')).toHaveClass('confirm-delete');
  expect(await tabs()).toEqual([]);
  await page.locator('#open-all').click();
  await confirm.getByRole('button', { name: '열기', exact: true }).click();
  await expect(page.locator('#status')).toContainText('새 탭 15개를 열었습니다.');
  expect(await tabs()).toEqual(Array.from({ length: 15 }, (_, i) => ({ url: `https://page${i + 1}.example/`, active: false })));

  // 태그: only once a tag is open, and its bookmarks only.
  await page.locator('#search').fill('');
  await chooseShow(page, 'tags');
  await expect(page.locator('#open-all')).toBeHidden();
  await page.locator('.tag-tile').click();
  await page.locator('#open-all').click();
  await expect(page.locator('#status')).toContainText('새 탭 1개를 열었습니다.');
  expect((await tabs()).slice(15)).toEqual([{ url: 'https://page3.example/', active: false }]);
});

test('유튜브로 이어 보기 opens the videos shown as one list, each once, in their order (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (const [title, url] of [
      ['Live one', 'https://www.youtube.com/watch?v=aaaaaaaaaaa'],
      ['Live two', 'https://youtu.be/bbbbbbbbbbb?si=x'],
      ['Live one again', 'https://m.youtube.com/watch?v=aaaaaaaaaaa&t=10'],
      ['Live page', 'https://a.example/'],
      ['Solo', 'https://youtu.be/ccccccccccc'],
    ]) await chrome.bookmarks.create({ parentId: '1', title, url });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  const tabs = await keepTabs(page);
  const watch = page.locator('#watch-all');
  await page.locator('#search').fill('solo');
  await expect(page.locator('#open-all')).toBeVisible();
  await expect(watch).toBeHidden();
  await page.locator('#search').fill('live');
  await watch.click();
  // In front, the videos being what is wanted now.
  await expect.poll(tabs).toEqual([{ url: 'https://www.youtube.com/watch_videos?video_ids=aaaaaaaaaaa,bbbbbbbbbbb' }]);
});

test('each button counts its own presses, and one after other bookmarks came is a new one, once the tabs before are open (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (const title of ['Live 1', 'Live 2', 'Solo 1', 'Solo 2', 'Solo 3']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://youtu.be/${title.replace(' ', '').padStart(11, 'a')}` });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  const tabs = await keepTabs(page);
  const opened = async () => (await tabs()).length;
  const search = page.locator('#search');
  const press = (...ids: string[]) => page.evaluate((ids) => ids.forEach((id) => document.getElementById(id)!.click()), ids);
  await search.fill('live');
  await press('watch-all', 'open-all', 'watch-all', 'open-all');
  await expect(page.locator('#status')).toContainText('새 탭 2개를 열었습니다.');
  expect(await opened()).toBe(3);

  // The tabs open slowly, until let go: other bookmarks are found meanwhile.
  await page.evaluate(() => {
    const create = chrome.tabs.create;
    const waiting = new Promise<void>((resolve) => ((globalThis as unknown as { letGo: () => void }).letGo = resolve));
    chrome.tabs.create = (async (properties: chrome.tabs.CreateProperties) => {
      await waiting;
      return create(properties);
    }) as typeof chrome.tabs.create;
  });
  await search.fill('solo');
  await press('open-all');
  await search.fill('live');
  await press('open-all');
  expect(await opened()).toBe(3);
  await page.evaluate(() => (globalThis as unknown as { letGo: () => void }).letGo());
  await expect(page.locator('#status')).toContainText('새 탭 3개를 열었습니다.');
  expect(await opened()).toBe(6);
  await press('open-all');
  await expect.poll(opened).toBe(8);
});

test('a held key opens the tabs once; of more than 50 videos it says how many play, until the gallery is seen again (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (let i = 1; i <= 51; i++) await chrome.bookmarks.create({ parentId: '1', title: `Live ${i}`, url: `https://youtu.be/${String(i).padStart(11, 'a')}` });
  });
  const page = await context.newPage();
  await page.clock.install();
  await openGallery(page, extensionId, 1000);
  const tabs = await keepTabs(page);
  await page.locator('#search').fill('live');
  await page.locator('#watch-all').focus();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.down('Enter');
    await page.clock.runFor(50);
  }
  await page.keyboard.up('Enter');
  expect(await tabs()).toHaveLength(1);
  // YouTube's tab in front (here only as far as the page is told).
  const seen = (hidden: boolean) =>
    page.evaluate((hidden) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  const status = page.locator('#status');
  const said = '영상 51개 가운데 앞의 50개를 이어 봅니다. 유튜브가 한 번에 50개까지 받습니다.';
  await expect(status).toHaveText(said);
  await seen(true);
  await page.clock.runFor(60_000);
  await expect(status).toHaveText(said);
  await seen(false);
  await page.clock.runFor(3_000);
  await expect(status).toHaveText(said);
  await page.clock.runFor(3_100);
  await expect(status).toBeHidden();
  // Let go and pressed again, they open again.
  await page.locator('#watch-all').press('Enter');
  await expect.poll(async () => (await tabs()).length).toBe(2);
});

test('a Korean syllable on its way leaves the results until it finds something, is done, or typing rests (080)', async ({ context, extensionId, serviceWorker }) => {
  await serviceWorker.evaluate(async () => {
    for (const [title, url] of [
      ['음악', 'https://music.example/'],
      ['음식', 'https://food.example/'],
      ['책', 'https://book.example/'],
    ]) await chrome.bookmarks.create({ parentId: '1', title, url });
  });
  const page = await context.newPage();
  await openGallery(page, extensionId, 1000);
  const heading = page.locator('.section-title');
  const search = page.locator('#search');
  await search.focus();
  const session = await context.newCDPSession(page);
  const compose = (text: string) => session.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length });
  // Every count of tiles shown from here, to see that none was drawn in between.
  await page.evaluate(() => {
    const seen: number[] = ((globalThis as unknown as { seen: number[] }).seen = []);
    new MutationObserver(() => seen.push(document.querySelectorAll('#cards .card:not([hidden])').length)).observe(document.getElementById('cards')!, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['hidden'],
    });
  });
  // The first letter finds nothing: the gallery stays as it is.
  await compose('ㅇ');
  await expect(search).toHaveValue('ㅇ');
  await expect(heading).toContainText('전체 북마크');
  await compose('음');
  await expect(heading).toContainText('‘음’');
  expect(await shownTitles(page)).toEqual(['음악', '음식']);
  await session.send('Input.insertText', { text: '음' });
  await compose('ㅇ');
  await expect(search).toHaveValue('음ㅇ');
  expect(await shownTitles(page)).toEqual(['음악', '음식']);
  await compose('악');
  await expect.poll(() => shownTitles(page)).toEqual(['음악']);
  expect(await page.evaluate(() => (globalThis as unknown as { seen: number[] }).seen.includes(0))).toBe(false);

  // Left open on a syllable that finds nothing: said once typing rests, not while it goes on.
  await compose('앋');
  await expect(search).toHaveValue('음앋');
  expect(await shownTitles(page)).toEqual(['음악']);
  await expect(page.locator('#no-results')).toHaveText('‘음앋’에 맞는 북마크가 없습니다.');
  // Done with one that finds nothing: at once.
  await compose('악');
  await expect.poll(() => shownTitles(page)).toEqual(['음악']);
  await compose('앋');
  await session.send('Input.insertText', { text: '앋' });
  await expect(page.locator('#no-results')).toBeVisible({ timeout: 300 });
});
