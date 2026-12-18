import { defineConfig } from "@playwright/test";

// Visual/responsive regression only. Build client/dist first. The browser
// serves that bundle from a synthetic origin and intercepts every API request;
// no live web server, PostgreSQL, production credentials or data are involved.
export default defineConfig({
  testDir: "./ui-checks",
  outputDir: "./test-results/ui-refresh",
  workers: 1,
  reporter: "list",
  use: { baseURL: "http://cpms-ui.test", trace: "retain-on-failure" },
});
