// Numbers the site reads from GitHub when it is built. Public endpoints, no
// token needed (GITHUB_TOKEN is used when set, for a higher rate limit).
// Used by src/data/facts.ts, by `npm run facts:cache` and by tests/facts.spec.ts.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";
// From the project folder: when Astro bundles this file, import.meta.url points into dist/.
const CACHE = join(process.cwd(), "src/data/facts.cache.json");

/** The scenario names in the `for s in ...;` loop of the Jumps tools/check.sh. */
export function countScenarios(checkSh) {
  const loop = /for s in ([^;]+);/.exec(checkSh);
  if (!loop) throw new Error("tools/check.sh: no `for s in ...;` loop found");
  return loop[1].trim().split(/\s+/).filter((s) => s.startsWith("scenario")).length;
}

async function get(fetchFn, url, as) {
  const headers = { "User-Agent": "jonathanjansson-dev-build" };
  if (as === "json") headers.Accept = "application/vnd.github+json";
  if (process.env.GITHUB_TOKEN && url.startsWith(API)) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetchFn(url, { headers, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return as === "json" ? res.json() : res.text();
}

/** Fetches the numbers. Throws when GitHub can't be reached or answers something unexpected. */
export async function fetchGithubFacts(fetchFn = fetch) {
  const release = await get(fetchFn, `${API}/repos/Jonjan95/Jumps/releases/latest`, "json");
  const tag = String(release.tag_name ?? "");
  if (!/^v?\d+\.\d+\.\d+$/.test(tag)) throw new Error(`Jumps latest release: unexpected tag "${tag}"`);
  const checkSh = await get(fetchFn, `${RAW}/Jonjan95/Jumps/main/tools/check.sh`, "text");
  const scenarios = countScenarios(checkSh);
  if (scenarios < 1) throw new Error("Jumps tools/check.sh: no scenarios");
  return { jumpsRelease: tag.replace(/^v/, ""), jumpsScenarios: scenarios };
}

/**
 * The numbers for a build. With `strict` (FACTS_STRICT=1) a failed fetch fails
 * the build, so a guessed number never goes live. Without it, the last fetched
 * numbers in facts.cache.json are used and a warning printed. CI instead runs
 * `npm run facts:cache` first (which fails when GitHub can't be reached) and
 * builds with FACTS_SOURCE=cache.
 */
export async function loadGithubFacts({ fetchFn = fetch, strict = process.env.FACTS_STRICT === "1", cache, source = process.env.FACTS_SOURCE } = {}) {
  // CI fetches once (`npm run facts:cache`) and builds twice from that file, so
  // the tested build and the deployed one show the same numbers.
  if (source === "cache") {
    const cached = cache ?? JSON.parse(await readFile(CACHE, "utf8"));
    return { jumpsRelease: cached.jumpsRelease, jumpsScenarios: cached.jumpsScenarios, fromCache: false };
  }
  try {
    return { ...(await fetchGithubFacts(fetchFn)), fromCache: false };
  } catch (err) {
    if (strict) throw new Error(`Could not read the site's numbers from GitHub: ${err.message}`);
    const cached = cache ?? JSON.parse(await readFile(CACHE, "utf8"));
    console.warn(`[facts] GitHub not reachable (${err.message}); using src/data/facts.cache.json from ${cached.fetchedAt}`);
    return { jumpsRelease: cached.jumpsRelease, jumpsScenarios: cached.jumpsScenarios, fromCache: true };
  }
}

/** Refreshes facts.cache.json from GitHub (`npm run facts:cache`). */
export async function writeCache(fetchFn = fetch) {
  const data = { ...(await fetchGithubFacts(fetchFn)), fetchedAt: new Date().toISOString().slice(0, 10) };
  await writeFile(CACHE, `${JSON.stringify(data, null, 2)}\n`);
  return data;
}
