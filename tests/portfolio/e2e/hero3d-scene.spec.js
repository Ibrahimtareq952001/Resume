// The 3D scene in its settled state: it replaces the SVG blocks, labels sit on
// their blocks, and the block you see is the block you click.
const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

const HREFS = ["#work", "#experience", "about.html", "#contact"];

async function open3d(page) {
  await page.goto("/");
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "3d", { timeout: 8000 });
  await page.waitForFunction(() => window.__hero3d && window.__hero3d.settled());
}

async function dotCentre(page, href) {
  const box = await page.locator(`a.blk-link[href="${href}"] .blk-link__dot`).boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
}

test("3D scene replaces the SVG blocks", async ({ page }) => {
  await open3d(page);
  await expect(page.locator("canvas.hero__canvas")).toBeVisible();
  await expect(page.locator(".hero-scene > g[aria-hidden='true']")).toBeHidden();
  await expect(page.locator("a.blk-link")).toHaveCount(4);
});

test("labels sit on their blocks", async ({ page }) => {
  await open3d(page);
  for (const [k, href] of HREFS.entries()) {
    const [x, y] = await dotCentre(page, href);
    expect(await page.evaluate(([x, y]) => window.__hero3d.pick(x, y), [x, y]), href).toBe(k);
  }
});

test("clicks reach the block you see", async ({ page }) => {
  for (const href of HREFS) {
    await open3d(page);
    const [x, y] = await dotCentre(page, href);
    await page.mouse.click(x, y - 12); // on the top face, off the label's dot: the canvas handles it
    await expect(page).toHaveURL(new RegExp(href.replace(".", "\\.") + "$"));
  }
});

test("hovering a block lights its callout", async ({ page }) => {
  await open3d(page);
  const [x, y] = await dotCentre(page, "#experience");
  await page.mouse.move(x, y - 12);
  const line = page.locator('a.blk-link[href="#experience"] .callout__line');
  await expect.poll(() => line.evaluate((el) => getComputedStyle(el).stroke)).toBe("rgb(255, 255, 255)");
});

test("decorative blocks are not links", async ({ page }) => {
  await open3d(page);
  // The tall rack at the back is decorative: its top is well above the About dot and left of it.
  const [x, y] = await dotCentre(page, "about.html");
  const k = await page.evaluate(([x, y]) => window.__hero3d.pick(x - 90, y - 70), [x, y]);
  expect(k).toBeNull();
});

test("canvas is hidden from assistive tech", async ({ page }) => {
  await open3d(page);
  await expect(page.locator("canvas.hero__canvas")).toHaveAttribute("aria-hidden", "true");
});
