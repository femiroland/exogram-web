import { defineConfig, devices } from '@playwright/test'
import { config } from 'dotenv'
import { resolve, dirname } from 'node:path'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
config({ path: resolve(__dirname, 'tests/.env') })

// Read CF Access token (written by globalSetup)
let cfToken = ''
try {
  cfToken = readFileSync(resolve(__dirname, 'tests/.cf-token'), 'utf-8').trim()
} catch { /* token will be written by globalSetup on first run */ }
const reporters: [string, Record<string, unknown>][] = [
  ['html', { open: process.env.PW_NO_REPORT ? 'never' : 'on-failure' }]
]

if (process.env.PW_JUINT_ENABLED === '1') {
  reporters.push(['junit', { outputFile: 'test-results/junit.xml' }])
}

export default defineConfig({
  testMatch: /.*\.spec\.[jt]s/,
  testIgnore: ['**/dist/**', '**/build/**'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: reporters,
  globalSetup: './tests/cf-access-setup.ts',

  use: {
    locale: process.env.PLAYWRIGHT_LOCALE ?? 'en',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },

  projects: [
    {
      name: 'e2e-whitelabel-manual',
      testDir: './tests/e2e/e2e-whitelabel-manual',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PLAYWRIGHT_WL_BASE_URL
      }
    },
    {
      name: 'e2e-sms-manual',
      testDir: './tests/e2e/e2e-sms-manual',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PLAYWRIGHT_SMS_BASE_URL,
        extraHTTPHeaders: {
          ...(cfToken ? { 'Cookie': `CF_Authorization=${cfToken}` } : {})
        }
      }
    }
  ]
})
