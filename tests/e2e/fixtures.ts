// Launches Chromium with dist/ loaded as an unpacked extension.
import { chromium, test as base, type BrowserContext, type Worker } from '@playwright/test';
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const extensionPath = path.join(root, 'dist');

/**
 * Bundles a source module and installs its exports in the service worker as `globalThis[name]`,
 * so tests can call the real code. The toolbar button itself cannot be clicked from Playwright.
 */
export async function installModule(worker: Worker, entry: string, name: string): Promise<void> {
  const result = await build({
    entryPoints: [path.join(root, entry)],
    bundle: true,
    format: 'iife',
    globalName: name,
    target: 'chrome114',
    write: false,
  });
  const code = result.outputFiles[0]?.text;
  if (!code) throw new Error(`could not bundle ${entry}`);
  await worker.evaluate(`${code}\nglobalThis.${name} = ${name};`);
}

export const test = base.extend<{ context: BrowserContext; serviceWorker: Worker; extensionId: string }>({
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
    });
    await use(context);
    await context.close();
  },
  serviceWorker: async ({ context }, use) => {
    await use(context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker')));
  },
  extensionId: async ({ serviceWorker }, use) => {
    await use(new URL(serviceWorker.url()).host);
  },
});

export const expect = test.expect;
