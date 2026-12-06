import { chromium, defineConfig, devices } from '@playwright/test'
import 'dotenv/config'
import { existsSync } from 'fs'

/**
 * E2E-Tests gegen den Entwicklungsserver (npm run dev), den Playwright selbst startet.
 * Die Tests legen ihre Daten über Payloads Local API in derselben Datenbank an (DATABASE_URL aus .env)
 * und räumen sie danach wieder weg. Voraussetzung: docker compose up -d postgres
 *
 * Browser: der von Playwright mitgelieferte Chromium (npx playwright install chromium). Ist er nicht
 * installiert, nimmt Playwright ein vorhandenes Google Chrome, dann klappt `npm test` ohne Download.
 * Anderer Browser: PLAYWRIGHT_CHANNEL=msedge (oder chrome, chromium).
 */
const channel = process.env.PLAYWRIGHT_CHANNEL || (existsSync(chromium.executablePath()) ? undefined : 'chrome')

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Ein Worker: Alle Tests teilen sich die Datenbank, die auch der Server liest
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    // Indexierbar wie in der Lighthouse-Messung, damit der Test den Unterschied zwischen laufender
    // (index) und beendeter Aktion (noindex) prüfen kann. Ein schon laufender Dev-Server wird
    // wiederverwendet; dann muss er ebenfalls mit SITE_INDEXABLE=true laufen (campaign.e2e prüft das).
    env: { SITE_INDEXABLE: 'true' },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
