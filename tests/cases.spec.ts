import { test, expect, CASES, CASE_MEDIA } from "./fixtures";

test("no case study picture or clip loads before a case is opened", async ({ page }) => {
  const media: string[] = [];
  page.on("request", (r) => CASE_MEDIA.test(new URL(r.url()).pathname) && media.push(r.url()));
  await page.goto("/");
  await page.mouse.wheel(0, 4000);
  await page.waitForTimeout(800);
  expect(media).toEqual([]);
});

test("Jumps gallery cycles through the clip and screenshots and restores focus after zoom", async ({ page }) => {
  await page.goto("/#jumps");
  const gallery = page.locator("#jumps .gallery");
  const next = gallery.getByRole("button", { name: "Next slide" });
  const video = gallery.locator("video");
  const playing = () => video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0);
  await video.scrollIntoViewIfNeeded();
  await expect.poll(playing).toBe(true);
  await expect(video).toHaveJSProperty("controls", false);
  await next.click();
  await expect.poll(playing).toBe(false);
  await expect(gallery.locator("img:visible")).toHaveAttribute("src", /jumps-overview/);
  await expect(gallery.getByText("Enlarge")).toHaveCount(0);
  const picture = gallery.getByRole("button", { name: /The Jumps window in game/ });
  const dialog = page.getByRole("dialog");
  for (const open of [() => gallery.locator("img:visible").click(), () => page.keyboard.press("Enter")]) {
    await open();
    await expect(dialog.locator("img")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(picture).toBeFocused();
  }
  await next.click();
  await expect(gallery.locator("img:visible")).toHaveAttribute("alt", /leaderboard/);
  await next.click();
  await video.scrollIntoViewIfNeeded();
  await expect.poll(playing).toBe(true);
  await expect(video).toHaveJSProperty("controls", false);
});

for (const [id, shot] of [["jobagent", "jobagent-ads"], ["onday", "onday-food"]]) test(`the open ${id} screenshot follows the theme toggle`, async ({ page }) => {
  await page.goto(`/#${id}`);
  const image = page.locator(`#${id} .shot img:visible`);
  for (const theme of ["dark", "light"]) {
    await page.locator(`[data-theme-set="${theme}"]`).click();
    await expect(image).toHaveCount(1);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.currentSrc))
      .toContain(theme === "dark" ? `${shot}-dark.` : `${shot}.`);
    await image.evaluate((img: HTMLImageElement) => img.decode());
  }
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

    for (const img of await card.locator(".case img:visible").all()) {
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

  await page.goto("/#onday");
  await expect(page).toHaveTitle("Onday · Jonathan Jansson");
});

test("every {group.key} number in the cases is filled in", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => { for (const d of document.querySelectorAll("details")) d.open = true; });
  expect(await page.locator("main").innerText()).not.toMatch(/\{[a-z]+\.[a-zA-Z0-9]+\}/);
});

test("opening a case keeps every card face where it was", async ({ page }) => {
  await page.goto("/");
  const faces = () => page.locator("details.card > summary").evaluateAll((s) =>
    s.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY)]; }));
  const before = await faces();
  await page.locator("#jobagent > summary").click();
  await expect(page.locator("#jobagent")).toHaveAttribute("open", "");
  // Faces before the open one never move; the ones after may only move down (phone: below the case).
  const after = await faces();
  expect(after.slice(0, 2)).toEqual(before.slice(0, 2));
  expect(after[2][1]).toBeGreaterThanOrEqual(before[2][1]);
  if ((page.viewportSize()?.width ?? 0) > 860) expect(after[2]).toEqual(before[2]);
});
