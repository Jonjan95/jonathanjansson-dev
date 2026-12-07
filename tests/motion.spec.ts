import { test, expect } from "./fixtures";

test.use({ reducedMotion: "reduce" });

test("with reduced motion nothing animates and the clip stays on its poster", async ({ page }) => {
  await page.goto("/");
  await page.locator("#jumps > summary").click();
  const video = page.locator("#jumps video[data-clip]");
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute("poster", /.+/);
  await page.waitForTimeout(700);
  const running = await page.evaluate(() =>
    document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect?.getComputedTiming().duration) > 1).length);
  expect(running, "running animations").toBe(0);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused), "clip paused").toBe(true);
});
