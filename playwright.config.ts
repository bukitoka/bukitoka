import { defineConfig } from "@playwright/test"
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
  },
  // Playwright’s own build, so no installed browser is needed:
  // bunx playwright install --only-shell chromium
  projects: [{ name: "chromium" }],
  webServer: {
    command: "bun run start --port 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: !process.env.CI,
  },
})
