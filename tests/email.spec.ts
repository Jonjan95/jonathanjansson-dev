import { test, expect } from "./fixtures";

test("Copy puts the email address on the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const address = (await page.locator("#addr").textContent())!.trim();
  expect(address).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
  await page.locator("#copy").click();
  await expect(page.locator("#copy")).toHaveText(/Copied/);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
});
