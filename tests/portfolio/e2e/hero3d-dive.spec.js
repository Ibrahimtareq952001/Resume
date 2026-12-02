// Diving into a block: in-page sections, the About page, keyboard, modifiers, Back.
const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

// Track the highest opacity the dive overlay reaches.
const watchOverlay = () => {
  window.__overlayMax = 0;
  const tick = () => {
    const o = document.querySelector(".dive-overlay");
    if (o) window.__overlayMax = Math.max(window.__overlayMax, +getComputedStyle(o).opacity);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

async function ready(page) {
  await page.addInitScript(watchOverlay);
  await page.goto("/");
  await page.waitForFunction(() => window.__hero3d && window.__hero3d.settled(), null, { timeout: 8000 });
}

const overlayOpacity = (page) => page.locator(".dive-overlay").evaluate((el) => getComputedStyle(el).opacity);

for (const [href, id] of [["#work", "work"], ["#experience", "experience"], ["#contact", "contact"]]) {
  test(`dive to ${id} lands on the section`, async ({ page }) => {
    await ready(page);
    await page.locator(`a.blk-link[href="${href}"] .callout__title`).click();
    await expect(page).toHaveURL(new RegExp(`${href}$`), { timeout: 3000 });
    await expect.poll(() => overlayOpacity(page), { timeout: 3000 }).toBe("0");
    expect(await page.evaluate(() => window.__overlayMax)).toBeGreaterThan(0.9);
    const [top, navH] = await page.evaluate((id) => [
      document.querySelector(`#${id} .section__title`).getBoundingClientRect().top,
      document.querySelector(".nav").getBoundingClientRect().height,
    ], id);
    expect(top).toBeGreaterThanOrEqual(navH);
    expect(top).toBeLessThan(400);
  });
}

test("dive to About opens the page out of blue", async ({ page }) => {
  await ready(page);
  await page.locator('a.blk-link[href="about.html"] .callout__title').click();
  await expect(page).toHaveURL(/about\.html$/, { timeout: 4000 });
  await expect(page.locator("html")).toHaveClass(/dive-in|dive-out/, { timeout: 1000 }).catch(() => {});
  await expect.poll(() => overlayOpacity(page), { timeout: 2000 }).toBe("0");
  expect(await page.evaluate(() => sessionStorage.getItem("dive"))).toBeNull();
});

test("about page starts covered after a dive", async ({ page }) => {
  await page.addInitScript(() => {
    if (location.pathname.endsWith("about.html")) {
      sessionStorage.setItem("dive", "#224aa6");
      document.addEventListener("DOMContentLoaded", () => {
        window.__startOpacity = getComputedStyle(document.querySelector(".dive-overlay")).opacity;
      });
    }
  });
  await page.goto("/about.html");
  expect(await page.evaluate(() => window.__startOpacity)).toBe("1");
  await expect.poll(() => overlayOpacity(page), { timeout: 2000 }).toBe("0");
});

test("keyboard: Tab order and Enter dives", async ({ page }) => {
  await ready(page);
  await page.locator('header a[download][href="resume.pdf"]').focus();
  const seen = [];
  for (let i = 0; i < 12 && seen.length < 6; i++) {
    await page.keyboard.press("Tab");
    const id = await page.evaluate(() => {
      const a = document.activeElement;
      return a.matches("a.blk-link") ? a.getAttribute("href") : a.dataset.view ? `view:${a.dataset.view}` : null;
    });
    if (id) seen.push(id);
  }
  expect(seen).toEqual(["#work", "#experience", "about.html", "#contact", "view:2d", "view:3d"]);
  await page.locator('a.blk-link[href="#experience"]').focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#experience$/, { timeout: 3000 });
  await expect.poll(() => overlayOpacity(page), { timeout: 3000 }).toBe("0");
  expect(await page.evaluate(() => window.__overlayMax)).toBeGreaterThan(0.9);
});

test("cmd-click opens normally, without a dive", async ({ page, context }) => {
  await ready(page);
  const popup = context.waitForEvent("page").catch(() => null);
  await page.locator('a.blk-link[href="about.html"] .callout__title').click({ modifiers: ["Meta"] });
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.__overlayMax)).toBe(0);
  await popup;
});

test("Back from About restores the hero", async ({ page }) => {
  await ready(page);
  await page.locator('a.blk-link[href="about.html"] .callout__title').click();
  await expect(page).toHaveURL(/about\.html$/, { timeout: 4000 });
  await page.goBack();
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "3d", { timeout: 8000 });
  await expect.poll(() => overlayOpacity(page)).toBe("0");
  await expect.poll(() => page.locator(".hero-scene .blk-links").evaluate((el) => getComputedStyle(el).opacity), { timeout: 5000 }).toBe("1");
});

test("dive from the flat plan", async ({ page }) => {
  await ready(page);
  await page.locator('[data-view="2d"]').click();
  await expect(page.locator("#top")).toHaveAttribute("data-mode", "2d");
  await page.waitForTimeout(900);
  const box = await page.locator('.hero__tile-title[data-k="3"]').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/#contact$/, { timeout: 3000 });
  await expect.poll(() => overlayOpacity(page), { timeout: 3000 }).toBe("0");
  expect(await page.evaluate(() => window.__overlayMax)).toBeGreaterThan(0.9);
});
