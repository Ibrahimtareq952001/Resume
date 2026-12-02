// Regression tests for the final-review findings.
const { test, expect } = require("@playwright/test");

test("experience diagram plays after a resize that happened before it was seen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.setViewportSize({ width: 375, height: 800 });
  await page.waitForTimeout(400);
  const fig = page.locator("#experience .flow");
  await fig.scrollIntoViewIfNeeded();
  await expect(fig).toHaveClass(/is-playing/);
});

test("inactive slides' descriptions and links reach screen readers", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const snap = await page.locator(".slide").nth(1).ariaSnapshot();
  expect(snap).toContain("Ten weather stations stream readings");
  expect(snap).toMatch(/link "Source/);
});

test("arrow keys keep working after focusing a caption link", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.locator(".slide.is-active .slide__links a").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-carousel-counter]")).toHaveText("02 / 06");
  expect(await page.evaluate(() => !!document.activeElement.closest(".carousel"))).toBe(true);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-carousel-counter]")).toHaveText("03 / 06");
});

for (const width of [768, 1024, 1280]) {
  test(`diagram text stays legible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(300);
    const smallest = await page.evaluate(() =>
      [...document.querySelectorAll(".flow__svg")].map((svg) => {
        // Layout width, so the deliberate 94% shrink of dimmed neighbours doesn't count.
        const scale = svg.clientWidth / svg.viewBox.baseVal.width;
        return Math.min(...[...svg.querySelectorAll("text")].map((t) => parseFloat(getComputedStyle(t).fontSize) * scale));
      })
    );
    for (const px of smallest) expect(px).toBeGreaterThanOrEqual(10.5);
  });
}

test("a swipe right after tapping Next settles on the slide in view", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.locator("[data-carousel-next]").click();
  await expect(page.locator("[data-carousel-counter]")).toHaveText("02 / 06");
  await page.waitForTimeout(400); // the button's scroll has finished, its 900ms window has not
  // The visitor swipes back to the first project.
  await page.evaluate(() => {
    const track = document.querySelector(".carousel__track");
    track.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    track.scrollTo({ left: 0, behavior: "auto" });
  });
  await page.waitForTimeout(300); // well inside the old 900ms window
  await expect(page.locator("[data-carousel-counter]")).toHaveText("01 / 06");
  await expect(page.locator(".slide").first()).toHaveClass(/is-active/);
});
