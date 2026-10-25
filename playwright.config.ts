import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  // Every test launches its own browser with the extension loaded, so run them one at a time.
  workers: 1,
  reporter: 'list',
});
