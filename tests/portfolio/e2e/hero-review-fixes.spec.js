// Regression tests for the hero review findings.
const { test, expect } = require("@playwright/test");

for (const [w, h] of [[1280, 800], [1440, 900]]) {
  test(`clicking each block's dot opens its own section at ${w}×${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const href of ["#work", "#experience", "about.html", "#contact"]) {
      await page.goto("/?hero=svg");
      const box = await page.locator(`a.blk-link[href="${href}"] .blk-link__dot`).boundingBox();
      // The dot itself, and a point on the same top face just above it.
      for (const dy of [0, -12]) {
        const target = await page.evaluate(
          ([x, y]) => document.elementFromPoint(x, y)?.closest("a")?.getAttribute("href"),
          [box.x + box.width / 2, box.y + box.height / 2 + dy]
        );
        expect(target, `${href} dy=${dy}`).toBe(href);
      }
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page).toHaveURL(new RegExp(href.replace(".", "\\.") + "$"));
    }
  });
}

test("mobile menu over the hero keeps a visible focus ring in light theme", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.addInitScript(() => localStorage.setItem("theme", "light"));
  await page.goto("/");
  await page.locator("#navMenu").click();
  // Real keyboard moves, so the link is :focus-visible.
  await page.locator("#navLinks a").first().focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  const [outline, panel, isVisible] = await page.evaluate(() => {
    const a = document.activeElement;
    return [getComputedStyle(a).outlineColor, getComputedStyle(document.querySelector("#navLinks")).backgroundColor, a.matches(":focus-visible")];
  });
  expect(isVisible).toBe(true);
  expect(outline).not.toBe(panel);
  expect(outline).not.toBe("rgb(255, 255, 255)");
});

for (const [w, h] of [[1366, 768], [1280, 720], [1280, 800], [1440, 900]]) {
  test(`hero bottom row fits the first screen at ${w}×${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    for (const sel of ["#heroNow", ".hero__actions .btn--light"]) {
      const box = await page.locator(sel).boundingBox();
      expect(box.y + box.height, sel).toBeLessThanOrEqual(h);
    }
  });
}

test("callout labels stay at least 13px wherever they are shown (scaled by the real fit)", async ({ page }) => {
  for (const [w, h] of [[960, 600], [1024, 700], [1280, 720], [1366, 768], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/?hero=svg");
    const px = await page.evaluate(() => {
      const t = document.querySelector(".hero-scene .callout__text");
      if (getComputedStyle(t.closest(".callout")).display === "none") return null;
      const svg = t.ownerSVGElement;
      const r = svg.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      return parseFloat(getComputedStyle(t).fontSize) * Math.min(r.width / vb.width, r.height / vb.height);
    });
    if (px !== null) expect(px, `${w}×${h}`).toBeGreaterThanOrEqual(13);
  }
});

test("light theme: hero fades through blue, no hard line under it", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "light"));
  await page.goto("/");
  const [fade, border] = await page.evaluate(() => [
    getComputedStyle(document.querySelector("#top"), "::after").backgroundImage,
    getComputedStyle(document.querySelector("#top + .section")).borderTopWidth,
  ]);
  expect(fade).toContain("oklab");
  expect(border).toBe("0px");
});
