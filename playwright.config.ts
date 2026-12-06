import { defineConfig, devices } from "@playwright/test";

/**
 * Real end-to-end tests for the portfolio.
 * Local:  npm run test:e2e          (builds nothing, starts `next start` on :3000 if no BASE_URL)
 * CI:     BASE_URL=https://… npm run test:e2e   (tests the live deployment)
 */
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [
    ["list"],
    ["json", { outputFile: "test-results/results.json" }],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npm run start", url: BASE_URL, reuseExistingServer: true, timeout: 120_000 },
});
