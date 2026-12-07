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

test("the email is the site's own alias, never the old placeholder", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#addr")).toHaveText("hello@jonathanjansson.dev");
  expect(await page.content()).not.toContain("email@jonathanjansson.dev");
});

test("the CV link serves a PDF", async ({ page, request }) => {
  await page.goto("/");
  const links = page.getByRole("link", { name: /^CV/ });
  test.skip((await links.count()) === 0, "No CV on the site yet");
  for (const href of new Set(await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")!)))) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
    expect(res.headers()["content-type"], href).toContain("application/pdf");
  }
});
