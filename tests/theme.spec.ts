import { test, expect } from "./fixtures";

test("Light/Dark buttons change the lighting on the same bridge", async ({ page }) => {
  // Force a known starting theme so the click assertion is stable.
  await page.addInitScript(() => localStorage.setItem("jj-theme", "light"));
  await page.goto("/");
  const html = page.locator("html");
  const sea = () => page.locator(".sea i").evaluate((e) => getComputedStyle(e, "::before").backgroundImage);
  const water = () => page.evaluate(() => getComputedStyle(document.body).backgroundImage);
  await expect(html).toHaveAttribute("data-theme", "light");
  const photo = await sea();
  expect(photo).toMatch(/oresund-(1200|2200)\.avif/);
  expect(await water()).toContain("/media/oresund-water.webp");

  await page.locator('[data-theme-set="dark"]').click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("#theme-color")).toHaveAttribute("content", "#0b131e");
  expect(await page.evaluate(() => localStorage.getItem("jj-theme"))).toBe("dark");
  expect(await sea()).toContain(photo);
  expect(await page.locator(".sea i").evaluate(e => getComputedStyle(e, "::after").backgroundImage)).toContain("oresund-lights.svg");
  expect(await water()).toContain("/media/oresund-water.webp");

  await page.locator('[data-theme-set="light"]').click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator("#theme-color")).toHaveAttribute("content", "#cfe3f3");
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
  await expect(sea).toHaveCount(1);
  const end = await page.locator("#crossing").evaluate((e) => e.getBoundingClientRect().bottom + scrollY);
  await page.evaluate((y) => scrollTo(0, y), end + 50);
  await expect.poll(() => sea.evaluate((e) => e.getBoundingClientRect().bottom), { message: "picture scrolled off the top" }).toBeLessThanOrEqual(0);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundImage);
  expect(bg, "water behind the rest of the page").toMatch(/oresund-water.webp/);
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
