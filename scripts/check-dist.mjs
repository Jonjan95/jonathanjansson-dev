// Guards the CSP and the media budget until phase 5 brings real tests. Fails
// if any built HTML has inline code the CSP would block, a dead "#" link, a
// request to an outside font host, or an <img> without width, height or alt;
// or if a served image is over 300 KB or a clip over 1.5 MB. Phase 6: fails on
// the old placeholder email, and on an icon or preview image the head names
// that isn't in the build.
// Run after `npm run build`: `npm run check`.
import { access, readdir, readFile, stat } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

async function* allFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* allFiles(path);
    else yield path;
  }
}

const KB = 1024;
const budget = {
  ".avif": 300 * KB, ".webp": 300 * KB, ".jpg": 300 * KB, ".jpeg": 300 * KB, ".png": 300 * KB, ".gif": 300 * KB,
  ".mp4": 1536 * KB, ".webm": 1536 * KB,
};

// Every <img> needs width and height (no layout shift) and alt.
function imgProblems(html) {
  const out = [];
  for (const tag of html.match(/<img\b[^>]*>/gi) ?? []) {
    for (const attr of ["width", "height", "alt"]) {
      if (!new RegExp(`\\s${attr}\\s*=`, "i").test(tag)) out.push(`<img> without ${attr}`);
    }
  }
  return out;
}

const rules = [
  ["inline <script>", /<script(?![^>]*\bsrc=)[^>]*>/gi],
  ["inline <style>", /<style[\s>]/gi],
  ["style= attribute", /\sstyle\s*=/gi],
  ["dead href=\"#\" link", /href\s*=\s*["']#["']/gi],
  ["outside font host", /fonts\.(googleapis|gstatic)\.com/gi],
  ["placeholder email", /email@jonathanjansson\.dev/gi],
];

// Files the <head> points at: icons, and the link preview image (absolute URL).
function headFiles(html) {
  const out = [];
  for (const m of html.matchAll(/<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]*href="(\/[^"?]+)(?:\?[^"]*)?"/gi)) out.push(m[1]);
  for (const m of html.matchAll(/<meta[^>]+property="og:image"[^>]*content="https:\/\/jonathanjansson\.dev(\/[^"]+)"/gi)) out.push(m[1]);
  return out;
}

const exists = (p) => access(p).then(() => true, () => false);

let files = 0;
let media = 0;
const problems = [];
try {
  for await (const file of allFiles(dist)) {
    const ext = extname(file).toLowerCase();
    if (budget[ext]) {
      media++;
      const { size } = await stat(file);
      if (size > budget[ext]) {
        problems.push(`${relative(dist, file)}: ${Math.round(size / KB)} KB, over the ${Math.round(budget[ext] / KB)} KB budget`);
      }
    }
    if (ext !== ".html") continue;
    files++;
    const html = await readFile(file, "utf8");
    for (const [name, re] of rules) {
      const hits = html.match(re);
      if (hits) problems.push(`${relative(dist, file)}: ${hits.length} × ${name}`);
    }
    for (const p of imgProblems(html)) problems.push(`${relative(dist, file)}: ${p}`);
    for (const p of headFiles(html)) {
      if (!(await exists(join(dist, p)))) problems.push(`${relative(dist, file)}: names ${p}, which isn't in the build`);
    }
  }
} catch (err) {
  console.error(`Could not read dist/ (run npm run build first): ${err.message}`);
  process.exit(1);
}

if (files === 0) {
  console.error("No HTML in dist/. Run npm run build first.");
  process.exit(1);
}
if (problems.length) {
  console.error("Check failed:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log(`Check passed: ${files} HTML files, nothing inline; ${media} media files within budget.`);
