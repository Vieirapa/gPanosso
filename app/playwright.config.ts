import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.e2e.spec.ts",
  use: { baseURL: "http://127.0.0.1:3101" },
  webServer: {
    command: "npm run dev -- --port 3101",
    url: "http://127.0.0.1:3101/login",
    reuseExistingServer: false,
  },
});
