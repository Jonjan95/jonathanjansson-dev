import { test, expect } from "./fixtures";

const SITE = "https://jonathanjansson.dev";

/** Width and height from a PNG's header. */
function pngSize(png: Buffer) {
  expect(png.subarray(1, 4).toString("ascii"), "a PNG").toBe("PNG");
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

/** The same address on whatever server the test runs against. */
const local = (url: string) => url.replace(SITE, "");

test("the home page has a title, a description, a canonical URL and a link preview", async ({ page, request }) => {
  await page.goto("/");
  const meta = (sel: string) => page.locator(sel).getAttribute("content");

  await expect(page).toHaveTitle(/^Jonathan Jansson · .+/);
  expect((await meta('meta[name="description"]'))!.length).toBeGreaterThan(50);
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(`${SITE}/`);
  expect(await meta('meta[property="og:title"]')).toBe(await page.title());
  expect(await meta('meta[property="og:description"]')).toBe(await meta('meta[name="description"]'));
  expect(await meta('meta[property="og:url"]')).toBe(`${SITE}/`);
  expect(await meta('meta[name="twitter:card"]')).toBe("summary_large_image");

  const image = (await meta('meta[property="og:image"]'))!;
  expect(image).toMatch(new RegExp(`^${SITE}/`));
  const res = await request.get(local(image));
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
  expect(pngSize(await res.body())).toEqual({ width: 1200, height: 630 });
});

test("every icon the page links to loads", async ({ page, request }) => {
  await page.goto("/");
  const icons = await page.$$eval('link[rel="icon"], link[rel="apple-touch-icon"]', (ls) =>
    ls.map((l) => ({ rel: l.getAttribute("rel")!, href: l.getAttribute("href")! })),
  );
  expect(icons.map((i) => i.href.replace(/\?v=\d+$/, "")).sort()).toEqual(["/apple-touch-icon.png", "/favicon.ico", "/favicon.svg"]);
  for (const { href } of icons) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
    expect((await res.body()).length, href).toBeGreaterThan(100);
  }
  expect(pngSize(await (await request.get("/apple-touch-icon.png")).body())).toEqual({ width: 180, height: 180 });
});

test("the sitemap lists the home page only, and robots.txt points to it", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])).toEqual([`${SITE}/`]);

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/^User-agent: \*$/m);
  expect(robots).not.toMatch(/^Disallow: \/$/m);
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
});

test("the 404 page is kept out of search and has no canonical URL", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
});

test("the home page is not kept out of search", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});
