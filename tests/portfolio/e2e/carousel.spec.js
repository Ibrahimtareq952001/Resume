const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

const counter = (page) => page.locator("[data-carousel-counter]");
const slides = (page) => page.locator(".carousel .slide");

async function openWork(page) {
  await page.goto("/");
  await page.locator("#work").scrollIntoViewIfNeeded();
  await expect(counter(page)).toHaveText("01 / 06");
}

test("renders six slides with diagrams", async ({ page }) => {
  await openWork(page);
  await expect(slides(page)).toHaveCount(6);
  await expect(page.locator(".carousel .slide svg.flow__svg")).toHaveCount(6);
  await expect(slides(page).first()).toHaveAttribute("aria-label", "1 of 6: Cloud Deploy");
});

test("starts at the first slide", async ({ page }) => {
  await openWork(page);
  await expect(page.locator("[data-carousel-prev]")).toBeDisabled();
  await expect(slides(page).nth(0)).toHaveClass(/is-active/);
});

test("next button advances", async ({ page }) => {
  await openWork(page);
  await page.locator("[data-carousel-next]").click();
  await expect(counter(page)).toHaveText("02 / 06");
  await expect(slides(page).nth(1)).toHaveClass(/is-active/);
});

test("arrow keys move when focus is in the carousel", async ({ page }) => {
  await openWork(page);
  await page.locator(".carousel__track").focus();
  await page.keyboard.press("ArrowRight");
  await expect(counter(page)).toHaveText("02 / 06");
  await page.keyboard.press("ArrowRight");
  await expect(counter(page)).toHaveText("03 / 06");
  await page.keyboard.press("ArrowLeft");
  await expect(counter(page)).toHaveText("02 / 06");
});

test("arrow keys do nothing when focus is outside", async ({ page }) => {
  await openWork(page);
  await page.locator("body").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(400);
  await expect(counter(page)).toHaveText("01 / 06");
});

test("stops at the end", async ({ page }) => {
  await openWork(page);
  const next = page.locator("[data-carousel-next]");
  for (let i = 2; i <= 6; i++) {
    await next.click();
    await expect(counter(page)).toHaveText(`0${i} / 06`);
  }
  await expect(next).toBeDisabled();
  await page.locator(".carousel__track").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(400);
  await expect(counter(page)).toHaveText("06 / 06");
});

test("clicking a neighbour centres it", async ({ page }) => {
  await openWork(page);
  await slides(page).nth(1).locator(".slide__frame").click({ position: { x: 20, y: 20 } });
  await expect(counter(page)).toHaveText("02 / 06");
});

test("only the active caption is shown, all are in the DOM", async ({ page }) => {
  await openWork(page);
  await expect(page.locator(".slide__caption")).toHaveCount(6);
  // Inactive captions are faded out (not hidden) so screen readers still reach them.
  await expect
    .poll(() => page.$$eval(".slide__caption", (els) => els.map((e) => getComputedStyle(e).opacity)))
    .toEqual(["1", "0", "0", "0", "0", "0"]);
  const html = await page.content();
  const descriptions = await page.evaluate(() => PROJECTS.map((p) => p.description));
  for (const d of descriptions) expect(html).toContain(d.slice(0, 40).replace(/&/g, "&amp;"));
});

test("private project shows the not-public note", async ({ page }) => {
  await openWork(page);
  const rtm = page.locator('.slide[aria-label$="Reverse Time Migration solver"] .slide__caption');
  await expect(rtm).toContainText("Course project, source not public");
});

test("no horizontal overflow at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await openWork(page);
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
  await expect(page.locator(".slide.is-active .flow")).toHaveAttribute("data-orientation", "vertical");
});

test("one slide nearly fills the track on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await openWork(page);
  const [slideW, trackW] = await page.evaluate(() => [
    document.querySelector(".slide.is-active").getBoundingClientRect().width,
    document.querySelector(".carousel__track").getBoundingClientRect().width,
  ]);
  expect(slideW).toBeGreaterThanOrEqual(0.85 * trackW);
});
