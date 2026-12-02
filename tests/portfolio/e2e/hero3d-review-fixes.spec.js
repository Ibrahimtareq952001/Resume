// Regression tests for the 3D hero review findings.
const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

async function settled(page) {
  await page.goto("/");
  await page.waitForFunction(() => window.__hero3d && window.__hero3d.settled(), null, { timeout: 8000 });
}

test("after a keyboard dive, focus is inside the section", async ({ page }) => {
  await settled(page);
  await page.locator('a.blk-link[href="#work"]').focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#work$/, { timeout: 3000 });
  await expect.poll(() => page.evaluate(() => !!document.activeElement.closest("#work")), { timeout: 3000 }).toBe(true);
});

test("after falling back to SVG, a back/forward restore keeps the SVG hero", async ({ page }) => {
  await settled(page);
  await page.setViewportSize({ width: 800, height: 800 });
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "svg", { timeout: 2000 });
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await page.waitForTimeout(200);
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "svg");
  await expect(page.locator(".hero-scene .blk").first()).toBeVisible();
});

test("labels stay on their blocks when the text above the scene changes height", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1200 }); // hero is exactly one screen tall here
  await settled(page);
  const heroH = await page.locator("#top").evaluate((el) => el.offsetHeight);
  await page.evaluate(() => {
    document.getElementById("heroHeadline").textContent += " Also a longer line that wraps onto another row.";
  });
  await page.waitForTimeout(400);
  expect(await page.locator("#top").evaluate((el) => el.offsetHeight)).toBe(heroH);
  for (const [k, href] of ["#work", "#experience", "about.html", "#contact"].entries()) {
    const box = await page.locator(`a.blk-link[href="${href}"] .blk-link__dot`).boundingBox();
    expect(await page.evaluate(([x, y]) => window.__hero3d.pick(x, y), [box.x + box.width / 2, box.y + box.height / 2]), href).toBe(k);
  }
});

test("in the flat view, the hidden labels do not take clicks", async ({ page }) => {
  await settled(page);
  await page.locator('[data-view="2d"]').click();
  await page.waitForTimeout(1000);
  const box = await page.locator('a.blk-link[href="#work"] .callout__title').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(1200);
  expect(page.url()).not.toMatch(/#work$/);
});

test("keyboard focus is visible on labels in 3D and on tiles in the flat view", async ({ page }) => {
  await settled(page);
  await page.locator('header a[download][href="resume.pdf"]').focus();
  await page.keyboard.press("Tab"); // → Work label
  const title = page.locator('a.blk-link[href="#work"] .callout__title');
  await expect.poll(() => title.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe("underline");
  await page.locator('[data-view="2d"]').click();
  await page.waitForTimeout(1000);
  await page.locator('header a[download][href="resume.pdf"]').focus();
  await page.keyboard.press("Tab");
  const tile = page.locator('.hero__tile-title[data-k="0"]');
  await expect.poll(() => tile.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
});
