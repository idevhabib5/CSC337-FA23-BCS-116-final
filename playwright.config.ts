import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 90000,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3370",
    channel: "chrome",
    viewport: { width: 1440, height: 950 },
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3370",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
