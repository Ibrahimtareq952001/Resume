const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

test("about loads without console errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/about.html");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("statement and story", async ({ page }) => {
  await page.goto("/about.html");
  const statement = await page.evaluate(() => ABOUT.statement);
  await expect(page.locator("#aboutStatement")).toHaveText(statement);
  await expect(page.locator("#aboutStory p")).toHaveCount(5);
  await expect(page.locator("#aboutStory p").first()).toHaveText(/^It started with Linux\./);
});

test("medium link opens the ransomware lab in a new tab", async ({ page }) => {
  await page.goto("/about.html");
  const link = page.locator('#aboutStory a[href*="bluesky-ransomware-blue-team-lab"]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute("target", "_blank");
});

test("timeline runs from 2017 to now", async ({ page }) => {
  await page.goto("/about.html");
  const items = page.locator("#aboutTimeline li");
  await expect(items).toHaveCount(10);
  await expect(items.first().locator("time")).toHaveText("2017");
  await expect(items.last().locator("time")).toHaveText("Now");
});

test("languages and interests", async ({ page }) => {
  await page.goto("/about.html");
  const text = await page.locator("main").innerText();
  for (const t of ["Arabic", "Native", "English", "LeetCode"]) expect(text).toContain(t);
});

test("absolute canonical and share image", async ({ page }) => {
  await page.goto("/about.html");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://ibrahimtareq952001.github.io/about.html");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\//);
});

test("about honours a saved dark theme before paint", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark");
    document.addEventListener("DOMContentLoaded", () => {
      window.__themeAtDomReady = document.documentElement.dataset.theme;
    });
  });
  await page.goto("/about.html");
  expect(await page.evaluate(() => window.__themeAtDomReady)).toBe("dark");
});

test("About nav Work link lands on the carousel", async ({ page }) => {
  await page.goto("/about.html");
  await page.locator("#navLinks").getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/index\.html#work$/);
  await expect(page.locator("#work")).toBeInViewport();
  await expect(page.locator("[data-carousel-counter]")).toHaveText("01 / 06");
});

test("home nav About link opens the about page", async ({ page }) => {
  await page.goto("/");
  await page.locator("#navLinks").getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/about\.html$/);
  await expect(page.locator("#aboutStatement")).toBeVisible();
});

test("no forbidden content on the about page", async ({ page }) => {
  await page.goto("/about.html");
  const text = (await page.locator("body").innerText()).toLowerCase();
  for (const w of ["military", "grade", "nmap", "metasploit"]) expect(text).not.toContain(w);
});
