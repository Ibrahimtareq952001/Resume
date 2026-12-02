const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

test("home loads without console errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("hero shows name, headline and role in the first screen", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Ibrahim Tareq");
  for (const text of ["Software engineer who builds the systems underneath.", "Co-founder & founding engineer @ Daleelak"]) {
    const el = page.getByText(text, { exact: true });
    await expect(el).toBeVisible();
    const box = await el.boundingBox();
    expect(box.y + box.height).toBeLessThan(800);
  }
  const h1 = await page.locator("h1").boundingBox();
  expect(h1.y + h1.height).toBeLessThan(800);
});

test("nav links", async ({ page }) => {
  await page.goto("/");
  const nav = page.locator("#navLinks");
  await expect(nav.getByRole("link", { name: "Work" })).toHaveAttribute("href", "#work");
  await expect(nav.getByRole("link", { name: "Experience" })).toHaveAttribute("href", "#experience");
  await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("href", "about.html");
  await expect(nav.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "#contact");
  await expect(page.locator('header a[download][href="resume.pdf"]')).toBeVisible();
});

test("the old 'What I'm working on' panel is gone", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#now-title")).toHaveCount(0);
});

test("theme toggle flips and persists", async ({ page }) => {
  await page.goto("/");
  const before = await page.locator("html").getAttribute("data-theme");
  await page.locator("#themeToggle").click();
  const after = await page.locator("html").getAttribute("data-theme");
  expect(after).not.toBe(before);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", after);
});

test("uses Manrope", async ({ page }) => {
  await page.goto("/");
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family).toContain("Manrope");
});

test("résumé download keeps an accessible name on phones", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const url of ["/", "/about.html"]) {
    await page.goto(url);
    await expect(page.getByRole("link", { name: /résumé/i }).first()).toBeVisible();
  }
});
