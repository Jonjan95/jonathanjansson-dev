// Renders the link preview image and the icons with Playwright's Chromium,
// in the site's own fonts and colours. The output is committed under public/,
// so builds don't need this script. Run it after changing the mark, the hero
// text or the daylight chrome: `npm run icons`. When the mark changes, also raise
// iconVersion in src/layouts/Base.astro, or browsers keep showing the old icon.
//   public/og.png               1200×630 link preview
//   public/apple-touch-icon.png 180×180, square corners (the phone rounds them)
//   public/favicon.ico          32×32 (a PNG inside an ICO)
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "../src/data/site.ts";

const root = process.cwd();
const out = (f) => join(root, "public", f);
const font = async (pkg, file) =>
  `data:font/woff2;base64,${(await readFile(join(root, "node_modules/@fontsource-variable", pkg, "files", file))).toString("base64")}`;
const mark = await readFile(out("favicon.svg"), "utf8");
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const fonts = `
@font-face{font-family:Geist;src:url(${await font("geist", "geist-latin-wght-normal.woff2")}) format("woff2");font-weight:100 900}
@font-face{font-family:"Geist Mono";src:url(${await font("geist-mono", "geist-mono-latin-wght-normal.woff2")}) format("woff2");font-weight:100 900}`;

const og = `<!doctype html><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#e4eaf1;color:#162033;font-family:Geist;-webkit-font-smoothing:antialiased;
 background-image:radial-gradient(700px 420px at 82% -10%,#c7d5e688,transparent 70%),radial-gradient(600px 400px at 0% 110%,#d0dae6aa,transparent 70%);
 padding:64px 72px;display:flex;flex-direction:column}
.role{font-size:28px;font-weight:500;color:#4a5668;letter-spacing:-.01em;margin-top:28px}
h1{font-size:84px;font-weight:600;letter-spacing:-.045em;line-height:1.02;max-width:14ch}
.lede{margin-top:22px;font-size:26px;color:#4a5668;max-width:28ch;line-height:1.35}
.foot{margin-top:auto;display:flex;align-items:center;gap:20px}
.foot svg{width:64px;height:64px}
.foot b{font-size:30px;font-weight:600;letter-spacing:-.02em;display:block}
.foot span{font:22px "Geist Mono";color:#6a7588}
</style>
<h1>${esc(site.name)}</h1>
<p class="role">Systems developer student · Malmö</p>
<p class="lede">Most of what I build started as something I needed myself.</p>
<div class="foot">${mark}<div><b>${esc(site.name)}</b><span>${esc(new URL(site.url).host)}</span></div></div>`;

const icon = (size, svg) => `<!doctype html><style>*{margin:0}body{width:${size}px;height:${size}px;overflow:hidden}svg{width:${size}px;height:${size}px;display:block}</style>${svg}`;
const square = mark.replace(/ rx="[^"]+"/, "");

/** An ICO file with a single PNG image inside (supported by every current browser). */
function ico(png, size) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); // reserved
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(1, 4); // one image
  head.writeUInt8(size, 6);
  head.writeUInt8(size, 7);
  head.writeUInt8(0, 8); // no palette
  head.writeUInt8(0, 9);
  head.writeUInt16LE(1, 10); // colour planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(22, 18); // image data offset
  return Buffer.concat([head, png]);
}

const browser = await chromium.launch();
try {
  const shot = async (html, w, h) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ type: "png", omitBackground: true });
    await page.close();
    return png;
  };
  await writeFile(out("og.png"), await shot(og, 1200, 630));
  await writeFile(out("apple-touch-icon.png"), await shot(icon(180, square), 180, 180));
  await writeFile(out("favicon.ico"), ico(await shot(icon(32, mark), 32, 32), 32));
  console.log("Wrote public/og.png, public/apple-touch-icon.png, public/favicon.ico");
} finally {
  await browser.close();
}
