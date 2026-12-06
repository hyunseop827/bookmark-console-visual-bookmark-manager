import type { Page, Worker } from '@playwright/test';
import { expect, test } from './fixtures';

async function seed(worker: Worker) {
  return worker.evaluate(async () => {
    const ids: string[] = [];
    for (const title of ['A', 'B', 'C', 'D']) {
      ids.push((await chrome.bookmarks.create({ parentId: '1', title, url: `https://${title.toLowerCase()}.example/` })).id);
    }
    return ids;
  });
}

async function openGallery(page: Page, extensionId: string) {
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
}

const cardWidth = (page: Page) => page.locator('#cards .card').first().evaluate((card) => card.getBoundingClientRect().width);

test('the view menu sizes the tiles or lists them in rows, remembered on this PC', async ({ context, extensionId, serviceWorker }) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });
  await openGallery(page, extensionId);
  const menu = page.locator('#view');
  await expect(menu.locator('option')).toHaveText(['작은 타일', '보통 타일', '큰 타일', '목록']);
  await expect(menu).toHaveValue('medium');
  const medium = await cardWidth(page);

  await menu.selectOption('small');
  const small = await cardWidth(page);
  await menu.selectOption('large');
  const large = await cardWidth(page);
  expect(small).toBeLessThan(medium);
  expect(large).toBeGreaterThan(medium);

  // The list: one row per bookmark, as wide as the list, the picture beside the name.
  await menu.selectOption('list');
  const list = await page.locator('#cards').evaluate((cards) => {
    const width = cards.getBoundingClientRect().width;
    return [...cards.querySelectorAll('.card')].map((card) => {
      const rect = card.getBoundingClientRect();
      const thumb = card.querySelector('.card-thumb')!.getBoundingClientRect();
      const title = card.querySelector('.card-title')!.getBoundingClientRect();
      return { wide: rect.width > width * 0.9, besides: title.left > thumb.right, top: Math.round(rect.top) };
    });
  });
  expect(list.every((row) => row.wide && row.besides)).toBe(true);
  expect(new Set(list.map((row) => row.top)).size).toBe(4);

  await page.reload();
  await expect(page.locator('body[data-ready="true"]')).toBeVisible();
  await expect(menu).toHaveValue('list');
  await expect(page.locator('body')).toHaveAttribute('data-view', 'list');
});

test('in the list, a tile dragged over the lower half of a row goes after it, over the upper half before it', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });
  await openGallery(page, extensionId);
  await page.locator('#view').selectOption('list');
  const titles = () => serviceWorker.evaluate(async () => (await chrome.bookmarks.getChildren('1')).map((node) => node.title));
  const row = (title: string) => page.locator('#cards .card').filter({ has: page.locator('.card-title', { hasText: new RegExp(`^${title}$`) }) });

  const drag = async (source: string, target: string, fraction: number) => {
    const from = (await row(source).boundingBox())!;
    await page.mouse.move(from.x + 60, from.y + from.height / 2);
    await page.mouse.down();
    const to = (await row(target).boundingBox())!;
    // Near the left end of the row (its picture), so left or right halves would not decide.
    await page.mouse.move(to.x + 60, to.y + to.height * fraction, { steps: 20 });
    await page.mouse.move(to.x + 61, to.y + to.height * fraction + 1);
    const slot = (await row(source).boundingBox())!;
    await page.mouse.move(slot.x + 60, slot.y + slot.height / 2, { steps: 5 });
    await page.mouse.move(slot.x + 61, slot.y + slot.height / 2 + 1);
    await page.mouse.up();
  };
  await drag('A', 'C', 0.8);
  await expect.poll(titles).toEqual(['B', 'C', 'A', 'D']);
  await drag('D', 'B', 0.2);
  await expect.poll(titles).toEqual(['D', 'B', 'C', 'A']);
});

test('a narrow window narrows every tile size alike, and in the list the buttons leave the tags uncovered', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  await seed(serviceWorker);
  const page = await context.newPage();
  await page.setViewportSize({ width: 600, height: 800 });
  await openGallery(page, extensionId);
  const minimum = () => page.locator('#cards').evaluate((cards) => getComputedStyle(cards).getPropertyValue('--tile-size').trim());
  for (const view of ['small', 'medium', 'large']) {
    await page.locator('#view').selectOption(view);
    expect(await minimum()).toBe('160px');
  }

  // Wide, but without the dock, so the rows keep their buttons.
  await page.setViewportSize({ width: 1000, height: 900 });
  await page.locator('#view').selectOption('list');
  const first = page.locator('#cards .card').first();
  await first.hover();
  await first.locator('.card-tags-edit').click();
  await page.keyboard.type('하나 둘 셋 넷 다섯 ');
  await page.keyboard.press('Enter');
  await first.hover();
  const [tags, buttons] = await Promise.all([
    first.locator('.card-tags').boundingBox(),
    first.locator('.card-actions').boundingBox(),
  ]);
  expect(tags!.x + tags!.width).toBeLessThanOrEqual(buttons!.x);

  // In a narrow window too, each row stays as wide as the list: many tags are cut, nothing scrolls sideways.
  await first.locator('.card-tags-edit').click();
  await page.keyboard.type('여섯 일곱 여덟 아홉 ');
  await page.keyboard.press('Enter');
  for (const width of [600, 400]) {
    await page.setViewportSize({ width, height: 800 });
    const sizes = await page.locator('#cards').evaluate((cards) => ({
      list: cards.clientWidth,
      rows: [...cards.querySelectorAll('.card')].map((card) => card.getBoundingClientRect().width),
      page: document.documentElement.scrollWidth,
    }));
    expect(Math.max(...sizes.rows)).toBeLessThanOrEqual(sizes.list);
    expect(sizes.page).toBeLessThanOrEqual(width);
  }
});
