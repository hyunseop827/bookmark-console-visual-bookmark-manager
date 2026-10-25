// Runs the metadata store against Chrome's real storage.sync (limits included).
import { expect, installModule, test } from './fixtures';

declare const storeModule: typeof import('../../src/storage/metadata-store');
declare const urlKeyModule: typeof import('../../src/storage/url-key');

test('saves within the real sync limits and reaches other extension contexts live', async ({
  context,
  extensionId,
  serviceWorker,
}) => {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/gallery/index.html`);
  for (const target of [page, serviceWorker]) {
    await installModule(target, 'src/storage/metadata-store.ts', 'storeModule');
    await installModule(target, 'src/storage/url-key.ts', 'urlKeyModule');
  }

  // A store in the service worker watches for changes made in the page.
  await serviceWorker.evaluate(async () => {
    const store = await storeModule.MetadataStore.open();
    (globalThis as unknown as { workerStore: typeof store }).workerStore = store;
  });

  const result = await page.evaluate(async () => {
    const store = await storeModule.MetadataStore.open();
    const errors: unknown[] = [];
    store.onError((error) => errors.push(error));
    const names = ['힙합', 'lofi', '재즈', '공부', '운동', '요리', '여행', 'k-pop', '뉴스', '개발'];
    for (let i = 0; i < 3000; i += 1) {
      const key = await urlKeyModule.urlKey(`https://site${i}.example/page`);
      store.setTags(key, [names[i % 10]!, names[(i * 3) % 10]!]);
    }
    store.setTags(await urlKeyModule.urlKey('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), ['힙합', '명곡']);
    await store.flush();
    const all = await chrome.storage.sync.get(null);
    const perItem = await Promise.all(Object.keys(all).map((key) => chrome.storage.sync.getBytesInUse(key)));
    return { errors, usage: await store.usage(), keys: Object.keys(all).length, maxItemBytes: Math.max(...perItem) };
  });

  expect(result.errors).toEqual([]);
  expect(result.usage.bytes).toBeLessThan(result.usage.quota);
  expect(result.maxItemBytes).toBeLessThanOrEqual(8192);
  expect(result.keys).toBeGreaterThan(2);

  // The worker's store picked up the page's save through storage.onChanged.
  await expect
    .poll(() =>
      serviceWorker.evaluate(async () => {
        const store = (globalThis as unknown as { workerStore: { getTags(key: string): string[] } }).workerStore;
        return store.getTags(await urlKeyModule.urlKey('https://youtu.be/dQw4w9WgXcQ'));
      }),
    )
    .toEqual(['힙합', '명곡']);

  // A fresh store (as after a browser restart) reads everything back.
  const reread = await serviceWorker.evaluate(async () => {
    const store = await storeModule.MetadataStore.open();
    return store.getTags(await urlKeyModule.urlKey('https://site2999.example/page'));
  });
  expect(reread).toEqual(['개발', 'k-pop']); // names[2999 % 10], names[(2999 * 3) % 10]
});
