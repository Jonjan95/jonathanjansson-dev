// The opening of the home page: scrolling flies from the forest to the bridge.
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { opening } from "../src/data/opening";

type Page = import("@playwright/test").Page;
/** Scrolls to a point 0..1 of the crossing and waits for it to be drawn. */
const fly = async (page: Page, to: number) => {
  await page.evaluate((t) => scrollTo(0, (document.getElementById("crossing")!.offsetHeight - innerHeight) * t), to);
  await page.waitForTimeout(300);
};

test("the first view shows the forest and a scroll cue, which goes once you scroll", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#cue")).toBeInViewport();
  await expect(page.locator("#land1")).toBeVisible();
  await fly(page, 0.15);
  await expect(page.locator("#cue")).toBeHidden();
});

test("at the end the forest, the lakes and the clouds are gone and the bridge is clear", async ({ page }) => {
  await page.goto("/");
  await fly(page, 1);
  for (const id of ["sky1", "land1", "cloud1", "sky2", "land2", "cloud2", "mist", "haze", "glow"]) await expect(page.locator(`#${id}`), id).toBeHidden();
  await expect(page.locator(".hero h1")).toBeInViewport();
  await expect(page.locator(".scene").nth(2)).toBeInViewport();
});

test("the words change with the scroll; the name and the link never move", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1200); // the entrance
  const scenes = page.locator(".scene");
  const tops = () => page.evaluate(() => ["h1", ".cta-link"].map((s) => document.querySelector(`.hero ${s}`)!.getBoundingClientRect().top));
  const shows = async (first: string, second: string) => {
    await expect(scenes.nth(0)).toHaveCSS("opacity", first);
    await expect(scenes.nth(2)).toHaveCSS("opacity", second);
  };
  const { forest, bridge } = opening;
  const start = await tops();
  await expect(page.locator(".hero .cta-link")).toBeInViewport();
  for (const [at, first, second] of [
    [0, "1", "0"],
    [(forest.to - 1) / 100, "1", "0"],
    [0.5, "0", "0"],
    [(bridge.from + 1) / 100, "0", "1"],
    [1, "0", "1"],
    [0, "1", "0"],
  ] as const) {
    await fly(page, at);
    await shows(first, second);
    await expect(scenes.nth(1)).toHaveCSS("opacity", at === 0.5 ? "1" : "0");
    // Under a pixel is rounding of the scroll position, not a move.
    (await tops()).forEach((top, i) => expect(Math.abs(top - start[i]), `at ${at}`).toBeLessThan(1));
  }
});

test("screen readers get the whole story once, in order, at any point", async ({ page }) => {
  await page.goto("/");
  const { forest, bridge } = opening;
  const story = [opening.name, ...[forest, opening.lakes, bridge].flatMap((s) => [s.place, s.line, s.small]), opening.link].filter(Boolean);
  for (const p of [0, 0.5, 1]) {
    await fly(page, p);
    const tree = await page.locator(".hero").ariaSnapshot();
    let at = -1;
    for (const words of story) {
      const found = tree.indexOf(words, at + 1);
      expect(found, `"${words}" at ${p}`).toBeGreaterThan(at);
      at = found;
    }
  }
  expect(await page.locator("#crossing [aria-live], #crossing [role=status]").count()).toBe(0);
});

test("much longer words wrap: nothing overlaps or sticks out", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    for (const e of document.querySelectorAll(".scene .line, .scene .small")) e.textContent += " " + "And then a good deal more words.".repeat(2);
  });
  for (const [p, i] of [[0, 0], [0.5, 1], [1, 2]]) {
    await fly(page, p);
    const box = async (sel: string) => (await page.locator(sel).boundingBox())!;
    const name = await box(".hero h1"), line = await box(`.scene >> nth=${i} >> p:not(.place) >> nth=0`), link = await box(".hero .cta-link");
    expect(line.y).toBeGreaterThanOrEqual(name.y + name.height);
    const last = (await page.locator(".scene").nth(i).locator("p").last().boundingBox())!;
    expect(link.y).toBeGreaterThanOrEqual(last.y + last.height);
    expect(line.x + line.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    await expect(page.locator(".hero .cta-link")).toBeInViewport();
  }
});

test("no point of the crossing is empty: every step changes the picture", async ({ page }) => {
  await page.goto("/");
  const state = () => page.locator("#view").evaluate((v) => [...v.querySelectorAll<HTMLElement>("[style]")].map((e) => e.getAttribute("style")).join("|"));
  let last = "";
  for (let p = 0; p <= 1; p += 0.1) {
    await fly(page, p);
    const now = await state();
    expect(now, `at ${p.toFixed(1)}`).not.toBe(last);
    last = now;
  }
});

test("every picture the styles name is in the build", async ({ page, request }) => {
  await page.goto("/");
  const css = await page.evaluate(async () => (await Promise.all([...document.styleSheets].map((s) => fetch(s.href!).then((r) => r.text())))).join(""));
  const urls = [...new Set(css.match(/\/media\/[\w/-]+\.(avif|webp)/g))];
  expect(urls.length).toBeGreaterThan(20);
  for (const url of urls) expect((await request.get(url)).status(), url).toBe(200);
});

for (const id of ["work", "about", "contact"]) {
  test(`/#${id} and the link to it land on the section, past the crossing`, async ({ page }) => {
    const top = () => page.locator(`#${id}`).evaluate((e) => e.getBoundingClientRect().top);
    const lands = async () => {
      const limit = page.viewportSize()!.height;
      await expect.poll(top).toBeLessThan(limit * 0.9);
      expect(await top()).toBeGreaterThan(-5);
    };
    await page.goto(`/#${id}`);
    await lands();
    await page.goto("/");
    const link = page.locator(`header a[href="/#${id}"]`);
    if (!(await link.isVisible())) return; // the phone header leaves About out
    await link.click();
    await lands();
  });
}

test("the browser's Back button returns to the same place", async ({ page }) => {
  await page.goto("/");
  const y = await page.locator("#contact").evaluate((e) => Math.round(e.getBoundingClientRect().top - 200));
  await page.evaluate((to) => scrollTo(0, to), y);
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => scrollY);
  await page.goto("/no-such-page");
  await page.goBack();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before - 5);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(before + 5);
});

for (const theme of ["light", "dark"]) {
  test(`axe, ${theme}: start, middle and end of the crossing`, async ({ page }) => {
    await page.goto("/");
    await page.locator(`[data-theme-set="${theme}"]`).click();
    await page.waitForTimeout(1200);
    for (const p of [0, 0.5, 1]) {
      await fly(page, p);
      const { violations } = await new AxeBuilder({ page }).include("#crossing").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" "))}`), `at ${p}`).toEqual([]);
    }
  });
}

test("reduced motion: three still pictures with their words, no long scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const scenes = page.locator(".scene");
  for (const i of [0, 1, 2]) await expect(scenes.nth(i)).toHaveCSS("opacity", "1");
  await expect(scenes.nth(0).locator("p:not(.place)").first()).toBeInViewport();
  await expect(page.locator("#cue")).toBeHidden();
  const screens = await page.locator("#crossing").evaluate((e) => e.offsetHeight / innerHeight);
  expect(screens).toBeLessThan(3.05);
  await page.evaluate(() => scrollTo(0, innerHeight));
  await expect(scenes.nth(1).locator("p:not(.place)").first()).toBeInViewport();
  const name = (await page.locator(".hero h1").boundingBox())!, last = (await scenes.nth(2).boundingBox())!;
  expect(last.x, "the last words line up with the name").toBeCloseTo(name.x, 0);
  expect(last.x + last.width).toBeLessThanOrEqual(page.viewportSize()!.width - 15);
  expect(await page.locator("#view [style]").count(), "layers moved by the script").toBe(0);
});

test("without scripts the name, the link and both sets of words are on the page", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/");
  for (const sel of [".hero h1", ".hero .cta-link", "#work"]) await expect(page.locator(sel)).toBeVisible();
  for (const i of [0, 1, 2]) await expect(page.locator(".scene").nth(i)).toHaveCSS("opacity", "1");
  await page.context().close();
});
