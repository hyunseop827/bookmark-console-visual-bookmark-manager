import { expect, test } from './fixtures';

test('extension loads and serves the gallery page', async ({ context, extensionId }) => {
  expect(extensionId).toMatch(/^[a-p]{32}$/);

  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  await expect(page).toHaveTitle('북마크 갤러리');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('북마크 갤러리');
});
