const { test, expect } = require("@playwright/test");

test("phone shows the section list and hides the callouts", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await expect(page.locator("#heroList a")).toHaveCount(4);
  for (const a of await page.locator("#heroList a").all()) await expect(a).toBeVisible();
  await expect(page.locator(".hero-scene .callout").first()).toBeHidden();
  await expect(page.locator(".hero-scene .callout__line").first()).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("desktop keeps callouts and hides the list", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/?hero=svg");
  await expect(page.locator(".hero-scene .callout").first()).toBeVisible();
  await expect(page.locator("#heroList")).toBeHidden();
});

test("blocks rise in on load", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/?hero=svg");
  const names = await page.$$eval(".hero-scene .blk", (els) => els.map((e) => getComputedStyle(e).animationName));
  expect(names.length).toBeGreaterThan(0);
  for (const n of names) expect(n).not.toBe("none");
});

test("reduced motion keeps the hero still", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const styles = await page.$$eval(".hero-scene .blk, .hero-scene .callout__line", (els) =>
    els.map((e) => [getComputedStyle(e).animationName, getComputedStyle(e).opacity])
  );
  for (const [name, opacity] of styles) {
    expect(name).toBe("none");
    expect(opacity).toBe("1");
  }
});

test("phone: facts follow the headline without a gap", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const gap = await page.evaluate(
    () => document.querySelector("#heroFacts").getBoundingClientRect().top - document.querySelector("#heroHeadline").getBoundingClientRect().bottom
  );
  expect(gap).toBeLessThan(60);
});

test("nav gets a backdrop once you scroll inside the hero", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect(page.locator(".nav")).toHaveClass(/is-over-hero/);
  await expect
    .poll(() => page.locator(".nav").evaluate((el) => getComputedStyle(el).backgroundColor))
    .not.toBe("rgba(0, 0, 0, 0)");
});

test("callout labels are never smaller than 13px when shown", async ({ page }) => {
  for (const width of [768, 900, 960, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?hero=svg");
    const px = await page.evaluate(() => {
      const t = document.querySelector(".hero-scene .callout__text");
      if (getComputedStyle(t.closest(".callout")).display === "none") return null; // list layout instead
      const svg = t.ownerSVGElement;
      return (parseFloat(getComputedStyle(t).fontSize) * svg.getBoundingClientRect().width) / svg.viewBox.baseVal.width;
    });
    if (px !== null) expect(px, `at ${width}px`).toBeGreaterThanOrEqual(13);
  }
});
