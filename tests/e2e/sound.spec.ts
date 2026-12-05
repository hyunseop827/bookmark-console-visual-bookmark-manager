import type { Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

/** Replaces Web Audio in the page with a recorder of the notes started and the contexts made. */
async function recordAudio(page: Page) {
  await page.addInitScript(() => {
    const record = { notes: [] as number[], contexts: 0 };
    (window as unknown as { audio: typeof record }).audio = record;
    const param = () => ({ setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
    class FakeContext {
      state = 'running';
      currentTime = 0;
      destination = {};
      constructor() {
        record.contexts += 1;
      }
      resume() {
        return Promise.resolve();
      }
      createOscillator() {
        return {
          type: '',
          frequency: { setValueAtTime: (value: number) => record.notes.push(value) },
          connect: (next: unknown) => next,
          start() {},
          stop() {},
        };
      }
      createGain() {
        return { gain: param(), connect: (next: unknown) => next };
      }
    }
    (window as unknown as { AudioContext: unknown }).AudioContext = FakeContext;
  });
}

const audio = (page: Page) => page.evaluate(() => (window as unknown as { audio: { notes: number[]; contexts: number } }).audio);

async function seed(worker: Worker) {
  await worker.evaluate(async () => {
    for (const title of ['A', 'B', 'C']) await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` });
    const folder = await chrome.bookmarks.create({ parentId: '1', title: '모음' });
    await chrome.bookmarks.create({ parentId: folder.id, title: 'X', url: 'https://x.example/' });
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

test('sound effects are off at first: nothing plays and no audio starts', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await recordAudio(page);
  await openGallery(page, extensionId);
  const button = page.locator('#sound');
  await expect(button).toHaveText('효과음');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(button).toHaveAttribute('title', '효과음 켜기');

  await page.locator('#cards .card-link').first().focus();
  await page.keyboard.press('ArrowRight');
  await page.locator('#cards .folder-open').click();
  await expect(page.locator('#folder-window')).toBeVisible();
  await page.keyboard.press('Escape');
  expect(await audio(page)).toEqual({ notes: [], contexts: 0 });
});

test('turned on, it plays for moving, opening and closing, and stays on after a reload', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await recordAudio(page);
  await openGallery(page, extensionId);
  const button = page.locator('#sound');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(button).toHaveAttribute('title', '효과음 끄기');
  // Turning on plays one, so it is heard.
  expect((await audio(page)).notes).toHaveLength(2);

  await page.locator('#cards .card-link').first().focus();
  await page.keyboard.press('ArrowRight');
  expect((await audio(page)).notes).toHaveLength(3);
  // Past the repeat gap, Home moves back (a sound); at the first tile, Home does not move: no sound.
  await page.waitForTimeout(100);
  await page.keyboard.press('Home');
  await page.keyboard.press('Home');
  expect((await audio(page)).notes).toHaveLength(4);

  await page.locator('#cards .folder-open').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#folder-window')).toBeVisible();
  expect((await audio(page)).notes).toHaveLength(7);
  await page.keyboard.press('Escape');
  await expect(page.locator('#folder-window')).toBeHidden();
  expect((await audio(page)).notes).toHaveLength(9);
  expect((await audio(page)).contexts).toBe(1);

  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(button).toHaveAttribute('aria-pressed', 'true');

  // Turned off again: silent, and kept off.
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#cards .card-link').first().focus();
  await page.keyboard.press('ArrowRight');
  expect((await audio(page)).notes).toEqual([]);
  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
});

test('a bookmark opened by its link plays the open sound', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  await context.route('https://a.example/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>A</title>' }));
  const page = await context.newPage();
  await recordAudio(page);
  await openGallery(page, extensionId);
  await page.locator('#sound').click();
  const before = (await audio(page)).notes.length;
  const opened = context.waitForEvent('page');
  await page.locator('#cards .card-link').first().click();
  await opened;
  expect((await audio(page)).notes.length - before).toBe(3);
});

test('another gallery tab turning sound effects on is followed', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const first = await context.newPage();
  await openGallery(first, extensionId);
  const second = await context.newPage();
  await openGallery(second, extensionId);
  await first.locator('#sound').click();
  await expect(second.locator('#sound')).toHaveAttribute('aria-pressed', 'true');
});
