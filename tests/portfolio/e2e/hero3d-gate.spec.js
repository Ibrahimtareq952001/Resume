// Who gets the 3D hero, and that every failure leaves the SVG hero in place.
const { test, expect } = require("@playwright/test");

const recordGate = () =>
  document.addEventListener("DOMContentLoaded", () => {
    window.__pendingAtReady = document.documentElement.classList.contains("hero-3d-pending");
  });

test("desktop with a mouse is eligible", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(recordGate);
  await page.goto("/");
  expect(await page.evaluate(() => window.__hero3dEligible)).toBe(true);
  expect(await page.evaluate(() => window.__pendingAtReady)).toBe(true);
});

test("reduced motion is not eligible", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.evaluate(() => window.__hero3dEligible)).toBe(false);
  await expect(page.locator(".hero__canvas")).toHaveCount(0);
});

for (const [w, h] of [[375, 800], [1280, 700]]) {
  test(`${w}×${h} is not eligible`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    expect(await page.evaluate(() => window.__hero3dEligible)).toBe(false);
  });
}

test("touch devices are not eligible", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 1024 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto("/");
  expect(await page.evaluate(() => window.__hero3dEligible)).toBe(false);
  await context.close();
});

test("?hero=svg forces the SVG hero", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/?hero=svg");
  expect(await page.evaluate(() => window.__hero3dEligible)).toBe(false);
});

test("missing three.js keeps the SVG hero", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.route("**/vendor/three.module.min.js", (r) => r.abort());
  await page.goto("/");
  await page.waitForTimeout(2000);
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "svg");
  await expect(page.locator("html")).not.toHaveClass(/hero-3d-pending/);
  await expect(page.locator(".hero-scene .blk").first()).toBeVisible();
  expect(errors).toEqual([]);
});
