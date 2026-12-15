import { defineConfig } from '@playwright/test';

/**
 * End-to-end tests against the real backend, run locally with `npm run e2e`.
 * The backend must already run on API_URL (default http://localhost:8080) with
 * the dev profile, which loads the demo accounts. Not part of CI yet.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4200',
    // Uses the Edge installed on the machine: no browser download needed.
    channel: 'msedge',
    locale: 'fr-FR',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm start',
    url: 'http://localhost:4200',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
