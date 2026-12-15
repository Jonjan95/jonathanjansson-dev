import { test, expect } from "./fixtures";

test("Light/Dark buttons switches data-theme, the bridge picture and its water", async ({ page }) => {
  // Force a known starting theme so the click assertion is stable.
  await page.addInitScript(() => localStorage.setItem("jj-theme", "light"));
  await page.goto("/");
  const html = page.locator("html");
  const sea = () => page.locator(".sea").evaluate((e) => getComputedStyle(e).backgroundImage);
  const water = () => page.evaluate(() => getComputedStyle(document.body).backgroundImage);
  await expect(html).toHaveAttribute("data-theme", "light");
  expect(await sea()).toContain("/media/oresund-fog.webp");
  expect(await water()).toContain("/media/oresund-fog-water.webp");

  await page.locator('[data-theme-set="dark"]').click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("#theme-color")).toHaveAttribute("content", "#0b131e");
  expect(await page.evaluate(() => localStorage.getItem("jj-theme"))).toBe("dark");
  expect(await sea()).toContain("/media/oresund-night.webp");
  expect(await water()).toContain("/media/oresund-night-water.webp");

  await page.locator('[data-theme-set="light"]').click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator("#theme-color")).toHaveAttribute("content", "#d7e0ea");
});

test("the theme is set before the page paints, from the saved choice", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("jj-theme", "dark"));
  // Without the bundled module scripts only the blocking public/theme-init.js can set it.
  await page.route(/\/_astro\/.+\.js$/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
  await expect(page.locator('[data-theme-set="dark"]')).toHaveAttribute("aria-pressed", "true");
});

test("the bridge scrolls away with the page and the water carries on behind it", async ({ page }) => {
  await page.goto("/");
  const sea = page.locator(".sea");
  expect(await sea.evaluate((e) => getComputedStyle(e).position)).toBe("absolute");
  const height = await sea.evaluate((e) => e.getBoundingClientRect().height);
  expect(height, "the picture fills at least the first screen").toBeGreaterThanOrEqual(page.viewportSize()!.height);
  await page.evaluate((y) => scrollTo(0, y), height + 200);
  expect(await sea.evaluate((e) => e.getBoundingClientRect().bottom), "picture scrolled off the top").toBeLessThanOrEqual(0);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundImage);
  expect(bg, "water behind the rest of the page").toMatch(/oresund-(fog|night)-water.webp/);
});

test("the cards have no pointer light", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".card").first();
  await card.hover();
  for (const pseudo of ["::before", "::after"]) {
    expect(await card.evaluate((e, p) => getComputedStyle(e, p).content, pseudo), `card${pseudo}`).toBe("none");
  }
});

test("the header home control is the JJ mark, not a duplicate full name", async ({ page }) => {
  await page.goto("/");
  const home = page.locator("header a.me");
  await expect(home).toHaveAttribute("aria-label", /^JJ,/);
  await expect(home).toHaveText("JJ");
  await expect(page.locator(".hero h1")).toHaveText(/Jonathan Jansson/);
});
