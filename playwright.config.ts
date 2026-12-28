import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  workers: 2,
  use: { baseURL: 'http://localhost:4173', ...devices['Desktop Chrome'] },
  webServer: {
    command: 'npm run dev -- --host localhost --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
