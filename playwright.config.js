import { defineConfig } from '@playwright/test';

// Layout checks in a real browser. Run `npm run build` first.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.js',
  timeout: 120_000,
  fullyParallel: true,
  use: {
    baseURL: 'http://localhost:4180',
    reducedMotion: 'reduce',
    trace: 'off',
  },
  webServer: {
    command: 'npx vite preview --port 4180 --strictPort',
    url: 'http://localhost:4180',
    reuseExistingServer: !process.env.CI,
  },
});
