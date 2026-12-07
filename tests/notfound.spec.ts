import { test, expect } from "./fixtures";

test("an unknown address answers 404 with the 404 page and a way back", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText(/doesn.t exist/);
  await page.getByRole("link", { name: /Back to the start/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#work")).toBeVisible();
});
