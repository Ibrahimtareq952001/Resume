// Saves full-page screenshots of both pages at three widths in both themes,
// for a human look before deploying. Output: test-results/screens/.
const { test } = require("@playwright/test");
const path = require("node:path");

const OUT = path.join(__dirname, "..", "test-results", "screens");

for (const pageName of ["index", "about"]) {
  for (const width of [375, 768, 1280]) {
    for (const theme of ["light", "dark"]) {
      test(`screenshot ${pageName} ${width} ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: "reduce" }); // final state, nothing mid-animation
        await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
        await page.goto(`/${pageName}.html`);
        await page.waitForLoadState("networkidle");
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: path.join(OUT, `${pageName}-${width}-${theme}.png`), fullPage: true });
      });
    }
  }
}
