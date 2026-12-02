// Unfold on load, the 2D/3D toggle, and the slow-download rule.
const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

// Record every data-mode the hero goes through.
const recordModes = () => {
  window.__modes = [];
  new MutationObserver(() => {
    const m = document.getElementById("top")?.dataset.mode;
    if (m && window.__modes[window.__modes.length - 1] !== m) window.__modes.push(m);
  }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-mode"] });
};

const labelsOpacity = (page) => page.locator(".hero-scene .blk-links").evaluate((el) => getComputedStyle(el).opacity);

// Serve three.js straight from disk so the fast (unfold) path is taken however busy the machine is.
const fastThree = (page) =>
  page.route("**/vendor/three.module.min.js", (r) =>
    r.fulfill({ path: require("path").join(__dirname, "../../../portfolio/vendor/three.module.min.js"), contentType: "text/javascript" })
  );

test("unfolds from the flat plan into 3D, then shows the labels", async ({ page }) => {
  await page.addInitScript(recordModes);
  await fastThree(page);
  await page.goto("/");
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "3d", { timeout: 6000 });
  await expect.poll(() => labelsOpacity(page), { timeout: 5000 }).toBe("1");
  expect(await page.evaluate(() => window.__modes)).toEqual(["2d", "3d"]);
});

test("flat plan shows the section names on the tiles", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "3d", { timeout: 6000 });
  await page.locator('[data-view="2d"]').click();
  await expect(page.locator(".hero__tile-title")).toHaveCount(4);
  await expect(page.locator(".hero__tile-title").first()).toBeVisible();
});

test("toggle to 2D and back", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "3d", { timeout: 6000 });
  await expect.poll(() => labelsOpacity(page), { timeout: 5000 }).toBe("1");
  const flat = page.locator('[data-view="2d"]');
  const deep = page.locator('[data-view="3d"]');
  await expect(page.locator(".hero__view")).toBeVisible();
  await flat.click();
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "2d");
  await expect(flat).toHaveAttribute("aria-pressed", "true");
  await expect(deep).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => labelsOpacity(page)).toBe("0");
  await expect(page.locator("a.blk-link")).toHaveCount(4);
  await deep.click();
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "3d");
  await expect(deep).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => labelsOpacity(page), { timeout: 3000 }).toBe("1");
  await expect(page.locator(".hero__tile-title").first()).toBeHidden();
});

test("late three.js crossfades without unfolding", async ({ page }) => {
  await page.addInitScript(recordModes);
  await page.route("**/vendor/three.module.min.js", async (route) => {
    await new Promise((r) => setTimeout(r, 5000));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await page.waitForTimeout(2200); // past the 1.5 s deadline, well before three.js arrives
  await expect(page.locator("html")).not.toHaveClass(/hero-3d-pending/);
  await expect(page.locator(".hero-scene .blk").first()).toBeVisible();
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "3d", { timeout: 10000 });
  expect(await page.evaluate(() => window.__modes)).toEqual(["3d"]);
  await expect.poll(() => labelsOpacity(page)).toBe("1");
});

test("the toggle stays hidden when the 3D hero is not active", async ({ page }) => {
  await page.goto("/?hero=svg");
  await expect(page.locator(".hero__view")).toBeHidden();
});
