import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';

// End-to-end tests run the real API (SQLite, fresh demo data on every run)
// and the production build of the web app. `npm run e2e` starts both.
const backend = path.resolve(__dirname, '../backend');
const python =
  process.env.E2E_PYTHON ?? (process.env.CI ? 'python' : '.venv/bin/python');
const db = path.join(backend, 'e2e.sqlite3');

export default defineConfig({
  testDir: './e2e',
  // The specs share one demo world, so they run in order in one worker.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      // PW_CHANNEL=chrome uses the installed Chrome instead of a download.
      use: { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL },
    },
  ],
  webServer: [
    {
      command: `rm -f "${db}" && ${python} manage.py migrate -v0 && ${python} manage.py seed_demo && ${python} -m uvicorn config.asgi:application --port 8000 --log-level warning`,
      cwd: backend,
      url: 'http://localhost:8000/health',
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        DJANGO_SETTINGS_MODULE: 'config.settings.dev',
        DATABASE_URL: `sqlite:///${db}`,
        AUTH_THROTTLE_RATE: '1000/min',
        GIFTCARD_THROTTLE_RATE: '1000/min',
        STRIPE_SECRET_KEY: '',
        FCM_CREDENTIALS: '',
        CLOUDINARY_URL: '',
      },
    },
    {
      command: process.env.E2E_DEV
        ? 'npm run dev'
        : 'npm run build && npm run start',
      url: 'http://localhost:3000/en',
      reuseExistingServer: false,
      timeout: 300_000,
    },
  ],
});
