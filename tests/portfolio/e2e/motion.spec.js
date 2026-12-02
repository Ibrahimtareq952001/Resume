const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

async function showWork(page) {
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    document.querySelector("#work .carousel").scrollIntoView();
  });
}

test("active slide diagram plays, others do not", async ({ page }) => {
  await page.goto("/");
  await showWork(page);
  await expect(page.locator(".slide.is-active .flow")).toHaveClass(/is-playing/);
  await expect(page.locator(".slide:not(.is-active) .flow.is-playing")).toHaveCount(0);
  await page.locator("[data-carousel-next]").click();
  await expect(page.locator(".slide").nth(1).locator(".flow")).toHaveClass(/is-playing/);
  await expect(page.locator(".slide").nth(0).locator(".flow")).not.toHaveClass(/is-playing/);
});

test("reduced motion shows the final state", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await showWork(page);
  const rect = page.locator(".slide.is-active .flow__node rect").first();
  const offset = await rect.evaluate((el) => getComputedStyle(el).strokeDashoffset);
  expect(["0", "0px"]).toContain(offset);
  await expect(page.locator(".slide.is-active .flow__dot")).toBeHidden();
  const opacities = await page.$$eval(".reveal", (els) => els.map((e) => getComputedStyle(e).opacity));
  expect(opacities.length).toBeGreaterThan(0);
  expect(new Set(opacities)).toEqual(new Set(["1"]));
});

test("sections reveal once scrolled into view", async ({ page }) => {
  await page.goto("/");
  const contact = page.locator("#contact .reveal").first();
  await expect(contact).not.toHaveClass(/is-in/);
  await contact.scrollIntoViewIfNeeded();
  await expect(contact).toHaveClass(/is-in/);
});

test("diagram orientation follows the viewport", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".slide.is-active .flow")).toHaveAttribute("data-orientation", "horizontal");
  await page.setViewportSize({ width: 375, height: 800 });
  await expect.poll(() => page.locator(".slide.is-active .flow").getAttribute("data-orientation")).toBe("vertical");
  await expect(page.locator(".slide.is-active .flow")).toHaveClass(/is-playing/);
});

test("diagram uses the ink colour in dark theme", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.goto("/");
  const [svgColor, ink] = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--ink)";
    document.body.append(probe);
    return [getComputedStyle(document.querySelector(".slide .flow__svg")).color, getComputedStyle(probe).color];
  });
  expect(svgColor).toBe(ink);
  expect(ink).not.toBe("rgb(0, 64, 161)");
});

test("experience shows the Daleelak diagram, played when seen", async ({ page }) => {
  await page.goto("/");
  const fig = page.locator("#experience .flow");
  await expect(fig.locator("svg.flow__svg")).toHaveCount(1);
  await expect(fig.locator("ol.sr-only")).toContainText("Hash chain");
  await fig.scrollIntoViewIfNeeded();
  await expect(fig).toHaveClass(/is-playing/);
});
