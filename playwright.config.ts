import { defineConfig } from '@playwright/test'

/**
 * Uses the installed Microsoft Edge by default so no browser download is needed.
 * PW_CHANNEL=chromium uses Playwright's own Chromium (needs `pnpm exec playwright install chromium`).
 */
const channel = process.env.PW_CHANNEL ?? 'msedge'

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    viewport: { width: 1280, height: 800 },
    channel: channel === 'chromium' ? undefined : channel,
    locale: 'es-VE',
  },
  webServer: {
    command: 'pnpm dev --host 127.0.0.1 --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
