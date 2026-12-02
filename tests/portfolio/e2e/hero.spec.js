const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 1280, height: 800 } });

const HERO_TOP = [0x12, 0x3a, 0x8f]; // lightest gradient stop

function contrast(rgb, bg = HERO_TOP) {
  const lum = (c) => {
    const [r, g, b] = c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [a, b] = [lum(rgb), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}
const parseRgb = (s) => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);

test("hero is dark", async ({ page }) => {
  await page.goto("/");
  const bg = await page.locator("#top").evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(bg).toContain("linear-gradient");
});

test("four block links in reading order", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.locator("a.blk-link").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toEqual(["#work", "#experience", "about.html", "#contact"]);
});

test("blocks are focusable in order", async ({ page }) => {
  await page.goto("/");
  await page.locator('header a[download][href="resume.pdf"]').focus();
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => document.activeElement.matches("a.blk-link"))) break;
  }
  const seen = [await page.evaluate(() => document.activeElement.getAttribute("href"))];
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press("Tab");
    seen.push(await page.evaluate(() => document.activeElement.getAttribute("href")));
  }
  expect(seen).toEqual(["#work", "#experience", "about.html", "#contact"]);
});

test("Work block lands on the Work section below the nav", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?hero=svg");
  await page.locator('a.blk-link[href="#work"] .blk-link__dot').click({ force: true });
  await expect(page).toHaveURL(/#work$/);
  await page.waitForTimeout(300);
  const [titleTop, navH] = await page.evaluate(() => [
    document.querySelector("#work .section__title").getBoundingClientRect().top,
    document.querySelector(".nav").getBoundingClientRect().height,
  ]);
  expect(titleTop).toBeGreaterThanOrEqual(navH);
});

for (const theme of ["light", "dark"]) {
  test(`nav readable over hero in ${theme} theme`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    await page.goto("/");
    await expect(page.locator(".nav")).toHaveClass(/is-over-hero/);
    const color = await page.locator(".nav__links a").first().evaluate((el) => getComputedStyle(el).color);
    expect(contrast(parseRgb(color))).toBeGreaterThanOrEqual(4.5);
    await page.evaluate(() => window.scrollTo(0, 1400));
    await expect(page.locator(".nav")).not.toHaveClass(/is-over-hero/);
  });
}

test("currently line", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#heroNow")).toContainText("Daleelak");
});

test("hero text is readable on the gradient", async ({ page }) => {
  await page.goto("/");
  for (const sel of ["#heroHeadline", "#heroFacts li:nth-child(2)", "#heroNow", ".callout__text"]) {
    const color = await page.locator(sel).first().evaluate((el) => getComputedStyle(el).color || getComputedStyle(el).fill);
    const fill = await page.locator(sel).first().evaluate((el) => getComputedStyle(el).fill);
    const used = sel.startsWith(".callout") ? fill : color;
    expect(contrast(parseRgb(used)), sel).toBeGreaterThanOrEqual(4.5);
  }
});
