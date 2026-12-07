// Guards the CSP until phase 5 brings real tests. Fails if any built HTML has
// inline code the CSP would block, a dead "#" link, or a request to an
// outside font host. Run after `npm run build`: `npm run check`.
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}

const rules = [
  ["inline <script>", /<script(?![^>]*\bsrc=)[^>]*>/gi],
  ["inline <style>", /<style[\s>]/gi],
  ["style= attribute", /\sstyle\s*=/gi],
  ["dead href=\"#\" link", /href\s*=\s*["']#["']/gi],
  ["outside font host", /fonts\.(googleapis|gstatic)\.com/gi],
];

let files = 0;
const problems = [];
try {
  for await (const file of htmlFiles(dist)) {
    files++;
    const html = await readFile(file, "utf8");
    for (const [name, re] of rules) {
      const hits = html.match(re);
      if (hits) problems.push(`${relative(dist, file)}: ${hits.length} × ${name}`);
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
  console.error("CSP check failed:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log(`CSP check passed: ${files} HTML files, nothing inline.`);
