// Browser tests against the built site (run `npm run build` first; `npm test`
// does). scripts/serve-dist.mjs serves dist/ with the real security headers,
// so a CSP violation shows up as a failing test.
// BASE_URL=https://jonathanjansson.dev runs the browser tests against a deployed
// site instead (no local server): `npx playwright test --project=desktop --project=phone`.
import { defineConfig, devices } from "@playwright/test";

const PORT = 4329;
const BASE_URL = process.env.BASE_URL;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["json", { outputFile: "test-results/results.json" }]] : "list",
  use: { baseURL: BASE_URL ?? `http://localhost:${PORT}`, trace: "retain-on-failure" },
  webServer: BASE_URL
    ? undefined
    : { command: `node scripts/serve-dist.mjs ${PORT}`, url: `http://localhost:${PORT}/`, reuseExistingServer: !process.env.CI },
  projects: [
    { name: "unit", testMatch: /(facts|cv-pdf)\.spec\.ts/ },
    { name: "desktop", testIgnore: /(facts|cv-pdf)\.spec\.ts/, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "phone", testIgnore: /(facts|cv-pdf)\.spec\.ts/, use: { ...devices["Pixel 7"] } },
  ],
});
