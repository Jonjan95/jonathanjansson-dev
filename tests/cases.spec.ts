import { test, expect, CASES, CASE_MEDIA } from "./fixtures";

test("no case study picture or clip loads before a case is opened", async ({ page }) => {
  const media: string[] = [];
  page.on("request", (r) => CASE_MEDIA.test(new URL(r.url()).pathname) && media.push(r.url()));
  await page.goto("/");
  await page.mouse.wheel(0, 4000);
  await page.waitForTimeout(800);
  expect(media).toEqual([]);
});

for (const id of CASES) {
  test(`${id}: opens by click, reads as a case study, and Close goes back to the card`, async ({ page }) => {
    await page.goto("/");
    const card = page.locator(`#${id}`);
    await card.locator("summary").click();
    await expect(card).toHaveAttribute("open", "");
    await expect(page).toHaveURL(new RegExp(`#${id}$`));

    const body = card.locator(".case .body");
    await expect(body.locator("h4")).toHaveText(["The problem", "What I built", "How I proved it", "How it ships"]);
    await expect(card.locator(".rail dt").first()).toBeVisible();

    for (const img of await card.locator(".case img").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { message: "picture loaded" }).toBe(true);
    }

    const close = card.locator("[data-close]");
    await close.scrollIntoViewIfNeeded();
    await close.click();
    await expect(card).not.toHaveAttribute("open", "");
    await expect(card.locator("summary")).toBeFocused();
    await expect(page).not.toHaveURL(/#/);
  });

  test(`${id}: a /#${id} link opens it`, async ({ page }) => {
    await page.goto(`/#${id}`);
    await expect(page.locator(`#${id}`)).toHaveAttribute("open", "");
  });
}

test("the tab title names the open case, and goes back when it closes", async ({ page }) => {
  await page.goto("/");
  const home = await page.title();
  await page.locator("#jumps summary").click();
  await expect(page).toHaveTitle("Jumps · Jonathan Jansson");
  await page.locator("#jobagent summary").click();
  await expect(page).toHaveTitle("JobAgent · Jonathan Jansson");
  await page.locator("#jobagent summary").click();
  await expect(page).toHaveTitle(home);

  await page.goto("/#aitest");
  await expect(page).toHaveTitle("AI-Powered Test Engineer · Jonathan Jansson");
});
