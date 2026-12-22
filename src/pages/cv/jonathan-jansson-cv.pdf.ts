import { createRequire } from "node:module";
import PDFDocument from "pdfkit";
import { cv, groups, skills, type Row } from "../../data/cv";
import { site } from "../../data/site";

const resolve = createRequire(import.meta.url).resolve;
const green = "#305D55", ink = "#192D2A", body = "#303635", muted = "#505E5C";
const left = 43;

// Astro writes this endpoint as a static file. Only the build and dev server need PDFKit.
export async function GET() {
  const doc = new PDFDocument({ size: "A4", margin: 0, autoFirstPage: false,
    info: { Title: site.name + " | " + cv.role, Author: site.name } });
  const chunks: Buffer[] = [];
  const finished = new Promise<Buffer>((accept, reject) => {
    doc.on("data", chunk => chunks.push(chunk));
    doc.on("end", () => accept(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  for (const [key, family, weight, style] of [
    ["regular", "source-sans-3", 400, "normal"],
    ["bold", "source-sans-3", 600, "normal"],
    ["serif", "source-serif-4", 400, "normal"],
    ["italic", "source-serif-4", 400, "italic"],
  ] as const) {
    doc.registerFont(key, resolve(`@fontsource/${family}/files/${family}-latin-${weight}-${style}.woff`));
  }

  for (const page of [1, 2]) {
    doc.addPage();
    const right = doc.page.width - left;
    const width = right - left;
    // Measure the actual lines first. Reduce whitespace before reducing type size.
    function layout(gap: number, size: number, draw = false) {
      let y = page === 1 ? 34 : 35;
      function line(s: string, z = size, font = "regular", color = body, x = left,
                    w = right - x, link?: string, align: "left" | "right" = "left") {
        doc.font(font).fontSize(z);
        const opts = { width: w, align, link };
        const height = doc.heightOfString(s, opts);
        if (draw) doc.fillColor(color).text(s, x, y, opts);
        return height;
      }
      function pair(title: string, note: string, link?: string) {
        const noteWidth = Math.min(width * .48, doc.font("regular").fontSize(10.5).widthOfString(note) + 4);
        const h = line(title, size + 1, "bold", link ? green : ink, left, width - noteWidth - 10, link);
        y += Math.max(h, line(note, 10.5, "regular", muted, right - noteWidth, noteWidth, undefined, "right"));
      }
      function section(title: string) {
        y += gap * 1.65;
        y += line(title, 16, "italic", green) + gap * .55;
      }
      function entry(row: Row, education: boolean) {
        const url = row.link && new URL(row.link, site.url).href;
        pair(row.link || education ? row.title : row.title + "  ·  " + row.subtitle,
          row.link ? row.subtitle : row.date ?? "", url);
        if (education) y += line(row.subtitle);
        if (row.text) {
          y += 2;
          y += line(row.text);
        }
      }
      if (page === 1) {
        y += line(site.name, 33, "serif", ink);
        y += line(cv.role + "   /   " + cv.location, 13, "italic", green) + 7;
        let x = left;
        for (const { label, href } of cv.contacts) {
          const length = doc.font("bold").fontSize(10.5).widthOfString(label);
          if (x + length > right) {
            x = left;
            y += 16;
          }
          line(label, 10.5, "bold", green, x, right - x, href);
          x += length + 15;
        }
        y += 16 + gap;
        if (cv.availability) {
          const { title, dates, text } = cv.availability;
          const height = 22 + Math.max(
            doc.font("bold").fontSize(12).heightOfString(title, { width: 290 }),
            doc.fontSize(11).heightOfString(dates, { width: width - 323 })
          ) + doc.font("regular").fontSize(11).heightOfString(text, { width: width - 26 });
          if (draw) doc.rect(left, y, width, height).fill("#EDF4F1");
          y += 9;
          y += Math.max(line(title, 12, "bold", ink, left + 13, 290),
            line(dates, 11, "bold", green, left + 310, width - 323, undefined, "right")) + 3;
          y += line(text, 11, "regular", body, left + 13, width - 26) + 10 + gap;
        }
        y += line(cv.profile, size + .4, "regular", body, left, width - 38);
      } else {
        section(cv.skillsTitle);
        for (const [label, items] of skills) {
          y += Math.max(line(label, size, "bold", ink, left, 92),
            line(items, size, "regular", body, left + 98)) + gap * .25;
        }
      }
      for (const group of page === 1 ? groups.slice(0, 3) : groups.slice(3)) {
        if (!group.rows.length) continue;
        section(group.title);
        group.rows.forEach((row, i) => {
          if (i) y += gap;
          entry(row, group === groups[1]);
        });
      }
      if (page === 2) {
        section(cv.languagesTitle);
        y += line(cv.languages);
      }
      if (draw) {
        y = 784;
        doc.rect(left, y, width, .6).fill("#B6C5CE");
        y += 9;
        line(page + "  /  2", 9.5, "bold", muted, left, width, undefined, "right");
      }
      return y;
    }
    let size = 11.5;
    while (size > 10 && layout(6, size) > 763) size -= .25;
    if (layout(6, size) > 763) throw new Error(`CV page ${page} exceeds A4. Shorten the entries in src/data/cv.ts.`);
    const minimum = layout(6, size);
    const gap = Math.min(24, 6 + (763 - minimum) / (layout(7, size) - minimum));
    layout(gap, size, true);
  }
  doc.end();
  return new Response(new Uint8Array(await finished), { headers: { "Content-Type": "application/pdf" } });
}
