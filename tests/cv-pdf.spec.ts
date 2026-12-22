import { test, expect } from "@playwright/test";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { cv, groups, skills } from "../src/data/cv";
import { site } from "../src/data/site";

// Parse the actual download independently of PDFKit. Keep the tests tied to the
// shared CV so adding a new role doesn't require maintaining a second copy.
test("CV has two readable A4 pages in the intended order, with working link targets", async ({ request }) => {
  const response = await request.get(site.links.cv!);
  expect(response.ok()).toBeTruthy();
  const task = getDocument({ data: new Uint8Array(await response.body()) });
  try {
    const pdf = await task.promise;
    expect(pdf.numPages).toBe(2);
    const pages: string[] = [];
    const urls: string[] = [];
    for (const n of [1, 2]) {
      const page = await pdf.getPage(n);
      const viewport = page.getViewport({ scale: 1 });
      expect(Math.round(viewport.width)).toBe(595);
      expect(Math.round(viewport.height)).toBe(842);
      const { items } = await page.getTextContent();
      const parts: string[] = [];
      for (const item of items) {
        if (!("str" in item) || !item.str.trim()) continue;
        const [, , , , x, y] = item.transform;
        expect(x, item.str).toBeGreaterThanOrEqual(35);
        expect(x + item.width, item.str).toBeLessThanOrEqual(viewport.width - 35);
        expect(y, item.str).toBeGreaterThan(30);
        expect(y, item.str).toBeLessThan(viewport.height - 25);
        parts.push(item.str);
      }
      const text = parts.join(" ").normalize().replace(/\s+/g, " ").trim();
      expect(text).not.toContain("�");
      expect(text).toMatch(new RegExp(n + " / 2$"));
      pages.push(text);
      for (const annotation of await page.getAnnotations()) {
        if (annotation.subtype === "Link") urls.push(annotation.url);
      }
    }

    const order = (text: string, fields: string[]) => {
      let start = 0;
      for (const field of fields.filter(Boolean)) {
        const pos = text.indexOf(field.normalize(), start);
        expect(pos, "Missing or out of order: " + field).toBeGreaterThanOrEqual(start);
        start = pos + field.length;
      }
    };
    const entries = (group: typeof groups[number]) => group.rows.length ? [
      group.title, ...group.rows.flatMap(row => group === groups[1]
        ? [row.title, row.date ?? "", row.subtitle, row.text]
        : [row.title, row.subtitle, row.date ?? "", row.text])
    ] : [];
    order(pages[0], [
      site.name, cv.role, cv.location, ...cv.contacts.map(c => c.label),
      ...(cv.availability ? [cv.availability.title, cv.availability.dates, cv.availability.text] : []),
      cv.profile, ...groups.slice(0, 3).flatMap(entries)
    ]);
    order(pages[1], [
      cv.skillsTitle, ...skills.flat(), ...groups.slice(3).flatMap(entries),
      cv.languagesTitle, cv.languages
    ]);
    expect(pages[1]).not.toContain(site.name);
    for (const { href } of cv.contacts) {
      expect(urls).toContain(new URL(href).href);
      if (href.startsWith("https:")) {
        expect(pages[0]).toContain(href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""));
      }
    }
    for (const row of groups.flatMap(group => group.rows)) {
      if (row.link) expect(urls).toContain(new URL(row.link, site.url).href);
    }
  } finally {
    await task.destroy();
  }
});
