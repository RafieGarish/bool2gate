import { existsSync } from "node:fs";
import { chromium, defineConfig } from "@playwright/test";

const channel = process.env.PLAYWRIGHT_CHANNEL ?? (process.platform === "win32" && !existsSync(chromium.executablePath()) ? "msedge" : undefined);
const baseURL = "http://127.0.0.1:3117";

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL, browserName: "chromium", channel, colorScheme: "light", trace: "retain-on-failure" },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3117",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
