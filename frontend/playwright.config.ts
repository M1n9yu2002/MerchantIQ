import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  timeout: 30000,
  use: {
    baseURL: process.env.PREVIEW_URL || "http://127.0.0.1:5173",
    trace: "retain-on-failure",
  },
  reporter: "list",
  outputDir: "../data/browser-results",
});
