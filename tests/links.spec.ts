import { test, expect } from "./fixtures";

test("every #link on the home page points at something that exists", async ({ page }) => {
  await page.goto("/");
  const targets = await page.$$eval("a[href^='#'], a[href^='/#']", (as) => as.map((a) => a.getAttribute("href")!.replace(/^\/?#/, "")));
  expect(targets.length).toBeGreaterThan(0);
  for (const id of targets) await expect(page.locator(`[id="${id}"]`), `#${id}`).toHaveCount(1);
});

test("no empty, # or javascript: links, and every outside link is https", async ({ page }) => {
  for (const path of ["/", "/no-such-page"]) {
    await page.goto(path);
    const hrefs = await page.$$eval("a", (as) => as.map((a) => a.getAttribute("href")));
    for (const href of hrefs) {
      expect(href, `a link on ${path}`).toBeTruthy();
      expect(href).not.toBe("#");
      expect(href).not.toMatch(/^javascript:/i);
      if (/^[a-z]+:/i.test(href!)) expect(href, `outside link on ${path}`).toMatch(/^(https:\/\/|mailto:)/i);
    }
  }
});

test("every link to a page on this site answers 200", async ({ page, request }) => {
  await page.goto("/");
  const paths = await page.$$eval("a[href^='/']", (as) => [...new Set(as.map((a) => a.getAttribute("href")!.split("#")[0] || "/"))]);
  for (const p of paths) expect((await request.get(p)).status(), p).toBe(200);
});
