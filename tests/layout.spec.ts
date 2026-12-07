import { test, expect, CASES } from "./fixtures";

for (const width of [320, 390]) {
  test(`no sideways scroll at ${width} px, closed or with any case open`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await overflow(), "all cards closed").toBeLessThanOrEqual(0);
    for (const id of CASES) {
      await page.locator(`#${id} > summary`).click();
      await expect(page.locator(`#${id}`)).toHaveAttribute("open", "");
      expect(await overflow(), `${id} open`).toBeLessThanOrEqual(0);
      const wide = await page.locator(`#${id} .case img, #${id} .case video`).evaluateAll((els) =>
        els.filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1).length);
      expect(wide, `${id}: pictures wider than the screen`).toBe(0);
    }
  });
}
