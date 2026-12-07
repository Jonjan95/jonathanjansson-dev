// Unit tests for the numbers fetched from GitHub at build (no browser).
import { test, expect } from "@playwright/test";
import { countScenarios, fetchGithubFacts, loadGithubFacts } from "../scripts/github-facts.mjs";

const CHECK_SH = "for s in scenario scenario_alpha scenario_beta; do\n  echo $s\ndone";
const fake = (tag: string, checkSh = CHECK_SH) => async (url: string) =>
  url.includes("/releases/latest")
    ? new Response(JSON.stringify({ tag_name: tag }), { status: 200 })
    : new Response(checkSh, { status: 200 });
const down = async () => { throw new Error("network down"); };
const cache = { jumpsRelease: "1.0.0", jumpsScenarios: 7, fetchedAt: "2026-01-01" };

test("reads the release and the scenario count from GitHub", async () => {
  expect(await fetchGithubFacts(fake("v9.8.7") as typeof fetch)).toEqual({ jumpsRelease: "9.8.7", jumpsScenarios: 3 });
});

test("counts only scenario names in the check.sh loop", () => {
  expect(countScenarios("for s in scenario_a notascenario scenario_b; do")).toBe(2);
  expect(() => countScenarios("echo nothing here")).toThrow(/no `for s in/);
});

test("an unexpected release tag is an error, not a number on the page", async () => {
  await expect(fetchGithubFacts(fake("nightly") as typeof fetch)).rejects.toThrow(/unexpected tag/);
});

test("strict (CI): GitHub unreachable fails the build", async () => {
  await expect(loadGithubFacts({ fetchFn: down as typeof fetch, strict: true, cache, source: "github" })).rejects.toThrow(/Could not read/);
});

test("not strict (local): GitHub unreachable uses the cache and says so", async () => {
  expect(await loadGithubFacts({ fetchFn: down as typeof fetch, strict: false, cache, source: "github" }))
    .toEqual({ jumpsRelease: "1.0.0", jumpsScenarios: 7, fromCache: true });
});

test("CI mode: both builds read the numbers fetched once at the start of the run", async () => {
  expect(await loadGithubFacts({ fetchFn: down as typeof fetch, cache, source: "cache" }))
    .toEqual({ jumpsRelease: "1.0.0", jumpsScenarios: 7, fromCache: false });
});
