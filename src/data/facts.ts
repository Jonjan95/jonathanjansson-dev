// Every number the site shows about a project, in one place. The Jumps
// numbers are read from GitHub when the site is built (scripts/github-facts.mjs);
// the rest are checked by hand and carry their source. A case file can use them
// in its frontmatter as {jumps.release}; CaseStudy.astro fills them in.
import { loadGithubFacts } from "../../scripts/github-facts.mjs";

const github = await loadGithubFacts();

export const facts = {
  jumps: {
    /** Latest GitHub release of Jonjan95/Jumps, without the v. Fetched at build. */
    release: github.jumpsRelease,
    /** Scenarios in the Jumps tools/check.sh loop, main branch. Fetched at build. */
    scenarios: github.jumpsScenarios,
    /** Jumps e7bc3b7, tools/scenario_duelcrowd.lua, local run on 2026-12-20. */
    crowdPlayers: 11,
    maxLagInRun: 1,
  },
  aitest: {
    /** Source: AI-Powered-Test-Engineer backend `./mvnw test`, 58 run, 0 failed on 2026-12-07 (a6c485a). */
    backendTests: 58,
  },
  /** True when GitHub couldn't be reached and the cached numbers were used. */
  fromCache: github.fromCache,
} as const;

/** Replaces {jumps.release}-style tokens with the number. An unknown token is an error naming `where`. */
export function fillFacts(text: string, where: string): string {
  return text.replace(/\{([a-z]+)\.([a-zA-Z0-9]+)\}/g, (token, group: string, key: string) => {
    const value = (facts as unknown as Record<string, Record<string, unknown>>)[group]?.[key];
    if (typeof value !== "string" && typeof value !== "number") {
      throw new Error(`${where}: unknown number ${token} (see src/data/facts.ts)`);
    }
    return String(value);
  });
}
