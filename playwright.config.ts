import { defineConfig, devices } from "@playwright/test";

process.loadEnvFile(".env.local");
const baseURL = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1, // one shared database, so tests run one at a time
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: { baseURL, screenshot: "only-on-failure" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "laptop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: process.env.BASE_URL ? undefined : { command: "npm run start", url: baseURL, reuseExistingServer: true },
});
