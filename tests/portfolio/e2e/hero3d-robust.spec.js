// The 3D hero stays cheap when idle and hands back to the SVG hero when it must.
const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

async function settled(page) {
  await page.goto("/");
  await page.waitForFunction(() => window.__hero3d && window.__hero3d.settled(), null, { timeout: 8000 });
}

test("an idle hero does not keep rendering", async ({ page }) => {
  await page.addInitScript(() => {
    window.__frames = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((t) => { window.__frames++; cb(t); });
  });
  await settled(page);
  await page.waitForTimeout(600);
  await page.evaluate(() => (window.__frames = 0));
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => window.__frames)).toBeLessThanOrEqual(2);
});

test("losing the graphics context falls back to the SVG hero", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await settled(page);
  await page.evaluate(() => document.querySelector(".hero__canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext());
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "svg", { timeout: 2000 });
  await expect(page.locator(".hero__canvas")).toHaveCount(0);
  await expect(page.locator(".hero-scene .blk").first()).toBeVisible();
  await expect(page.locator(".hero__view")).toBeHidden();
  // Labels are back on the SVG blocks: each dot is inside its own block's click target.
  for (const href of ["#work", "#experience", "about.html", "#contact"]) {
    const box = await page.locator(`a.blk-link[href="${href}"] .blk-link__dot`).boundingBox();
    const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("a")?.getAttribute("href"), [box.x + box.width / 2, box.y + box.height / 2]);
    expect(hit).toBe(href);
  }
  expect(errors).toEqual([]);
});

test("shrinking the window below the 3D size falls back to the SVG list layout", async ({ page }) => {
  await settled(page);
  await page.setViewportSize({ width: 800, height: 800 });
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "svg", { timeout: 2000 });
  await expect(page.locator(".hero__canvas")).toHaveCount(0);
  await expect(page.locator("#heroList")).toBeVisible();
});
