import { test, expect, CASES } from "./fixtures";

/** Tabs through the page and returns, per stop, a short name and whether a focus ring is visible. */
async function tabStops(page: import("@playwright/test").Page, max: number) {
  const stops: { name: string; visible: boolean }[] = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none");
      const name = el.id || el.closest("[id]")?.id || "";
      return { name: `${el.tagName.toLowerCase()}#${name}:${(el.textContent ?? "").trim().slice(0, 24)}`, visible: !!ring };
    });
    if (!stop) break;
    stops.push(stop);
  }
  return stops;
}

test("Tab reaches the nav, every case study card and the contact links, with a visible focus ring", async ({ page }) => {
  await page.goto("/");
  const stops = await tabStops(page, 60);
  const names = stops.map((s) => s.name);
  const at = (part: string) => names.findIndex((n) => n.includes(part));
  expect(at("Work"), names.join("\n")).toBeGreaterThanOrEqual(0);
  const cards = CASES.map((id) => at(`summary#${id}`));
  for (const [i, pos] of cards.entries()) expect(pos, `card ${CASES[i]}`).toBeGreaterThan(at("Work"));
  expect(cards, "cards in page order").toEqual([...cards].sort((a, b) => a - b));
  expect(names.findLastIndex((n) => n.includes("GitHub")), "a contact link after the cards").toBeGreaterThan(cards[2]);
  for (const s of stops) expect(s.visible, `focus ring on ${s.name}`).toBe(true);
});

test("Enter opens a focused case study card", async ({ page }) => {
  await page.goto("/");
  const summary = page.locator("#aitest > summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#aitest")).toHaveAttribute("open", "");
});
