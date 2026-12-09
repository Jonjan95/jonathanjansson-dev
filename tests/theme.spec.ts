import { test, expect } from "./fixtures";

test("Fog/Night toggle switches data-theme and keeps the atmosphere stills", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".atmosphere-img[data-theme-img='light']")).toHaveAttribute(
    "src",
    "/media/oresund-bridge-fog-still.jpg",
  );
  await expect(page.locator(".atmosphere-img[data-theme-img='dark']")).toHaveAttribute(
    "src",
    "/media/oresund-bridge-night-still.jpg",
  );

  const toggle = page.locator("#theme-toggle");
  await expect(toggle).toBeVisible();

  // Force a known starting theme so the click assertion is stable.
  await page.evaluate(() => {
    localStorage.setItem("jj-theme", "light");
    document.documentElement.dataset.theme = "light";
  });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("#theme-color")).toHaveAttribute("content", "#0b131e");
  expect(await page.evaluate(() => localStorage.getItem("jj-theme"))).toBe("dark");

  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("#theme-color")).toHaveAttribute("content", "#d7e0ea");
});

test("the header home control is the JJ mark, not a duplicate full name", async ({ page }) => {
  await page.goto("/");
  const home = page.locator("header a.me");
  await expect(home).toHaveAttribute("aria-label", /^JJ,/);
  await expect(home).toHaveText("JJ");
  await expect(page.locator(".hero h1")).toHaveText(/Jonathan Jansson/);
});
