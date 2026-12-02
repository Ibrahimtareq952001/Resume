// Browser tests for the static portfolio site. Serves ../../portfolio as-is.
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4173" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "python3 -m http.server 4173 --directory ../../portfolio",
    url: "http://localhost:4173",
    reuseExistingServer: true,
  },
});
