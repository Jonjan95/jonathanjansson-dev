import AxeBuilder from "@axe-core/playwright";
import { test, expect, CASES } from "./fixtures";

// Waits for time-based entrance animations to end first: mid-fade text would count as low contrast.
async function scan(page: import("@playwright/test").Page) {
  // Infinite / scroll-driven ones (the cards' rise) never finish, so they are skipped.
  await page.waitForFunction(() => document.getAnimations().every((a) => {
    const t = a.effect?.getComputedTiming();
    return a.playState !== "running" || typeof t?.duration !== "number" || t.endTime === Infinity;
  }));
  return new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
}
const summary = (v: Awaited<ReturnType<typeof scan>>["violations"]) => v.map((x) => `${x.id}: ${x.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);

test("axe: no violations on the home page", async ({ page }) => {
  await page.goto("/");
  expect(summary((await scan(page)).violations)).toEqual([]);
});

test("CV disclosures and PDF download work in both themes", async ({ page }) => {
  await page.goto("/cv/");
  const rows = page.locator("main details");
  const opened = page.locator("main details[open]");
  await expect(opened).toHaveCount(2);
  const link = page.getByRole("link", { name: "Download PDF" });
  const download = page.waitForEvent("download");
  await link.click();
  expect((await download).suggestedFilename()).toBe("jonathan-jansson-cv.pdf");
  await page.locator("summary").first().press("Enter");
  await expect(opened).toHaveCount(1);
  await page.getByRole("button", { name: "Expand all" }).click();
  await expect(opened).toHaveCount(await rows.count());
  for (const name of ["Light", "Dark"]) {
    await page.getByRole("button", { name }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(summary((await scan(page)).violations)).toEqual([]);
  }
  await page.getByRole("button", { name: "Collapse all" }).click();
  await expect(opened).toHaveCount(0);
});

test("axe: no violations on the 404 page", async ({ page }) => {
  await page.goto("/no-such-page");
  expect(summary((await scan(page)).violations)).toEqual([]);
});

for (const id of CASES) {
  test(`axe: no violations with the ${id} case open`, async ({ page }) => {
    await page.goto(`/#${id}`);
    await expect(page.locator(`#${id}`)).toHaveAttribute("open", "");
    expect(summary((await scan(page)).violations)).toEqual([]);
  });
}
