// Serves the built site (dist/) the way Cloudflare Pages does, closely enough
// for the tests: the headers from dist/_headers (CSP included), directory
// index.html, and 404.html with status 404 for anything else.
// Usage: node scripts/serve-dist.mjs [port]   (default 4329)
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";

const root = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const port = Number(process.argv[2] ?? 4329);

const rules = [];
let current = null;
for (const line of (await readFile(join(root, "_headers"), "utf8")).split(/\r?\n/)) {
  if (!line.trim() || line.trim().startsWith("#")) continue;
  if (!/^\s/.test(line)) {
    current = { re: new RegExp(`^${line.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`), headers: [] };
    rules.push(current);
  } else if (current) {
    const i = line.indexOf(":");
    current.headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]);
  }
}

const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".avif": "image/avif", ".mp4": "video/mp4", ".webm": "video/webm", ".txt": "text/plain",
  ".pdf": "application/pdf", ".ico": "image/x-icon", ".xml": "application/xml",
};

async function file(path) {
  const f = normalize(join(root, path));
  if (!f.startsWith(normalize(root))) return null;
  try {
    const s = await stat(f);
    return s.isDirectory() ? file(join(path, "index.html")) : f;
  } catch {
    return null;
  }
}

http.createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const found = await file(path);
  const f = found ?? join(root, "404.html");
  res.statusCode = found ? 200 : 404;
  res.setHeader("Content-Type", types[extname(f)] ?? "application/octet-stream");
  for (const rule of rules) if (rule.re.test(path)) for (const [k, v] of rule.headers) res.setHeader(k, v);
  res.end(await readFile(f));
}).listen(port, () => console.log(`Serving dist/ on http://localhost:${port}`));
