import { defineConfig } from '@playwright/test';

/** On GitHub (.github/workflows/check.yml): a slower machine, shared, with nobody watching. */
const onGitHub = process.env.CI !== undefined;

export default defineConfig({
  testDir: 'tests/e2e',
  // Every test launches its own browser with the extension loaded, so run them one at a time.
  workers: 1,
  reporter: 'list',
  ...(onGitHub && {
    forbidOnly: true,
    // A test that passes the second time is listed as flaky, not failed.
    retries: 1,
    timeout: 90_000,
    expect: { timeout: 15_000 },
    // Kept with the run when a test fails, with Playwright's own description of the page.
    use: { screenshot: 'only-on-failure' as const },
  }),
});
