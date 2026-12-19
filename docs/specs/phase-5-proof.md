# Phase 5: Proof: tests and the footer line

Status: Done
Plan reference: "jonathanjansson.dev Release Plan" artifact, phase 5 "Proof: tests and the footer line" (called "spec 4" there).
Builds on: [phase 2](phase-2-astro-foundation.md) (site, CSP, Cloudflare Pages), [phase 3](phase-3-media.md)
(`npm run check`), [phase 4](phase-4-case-studies.md) (case files, numbers with a `source`).

## Goal

A tester's site that proves itself. Every push runs a browser test suite, an accessibility scan and
performance budgets, and only a green run reaches Cloudflare. The footer says how many checks passed for the
build you're looking at, with a link to that run, and the numbers on the page (Jumps release, scenario count)
come from GitHub when the site is built, not from my memory.

## Scope

**In scope**
- A Playwright suite: links, keyboard, focus, no sideways scroll at 320 px, reduced motion, case study round
  trip, copy email, 404.
- An accessibility scan with axe, on the home page and on every opened case study.
- Lighthouse budgets (scores and sizes).
- One GitHub Actions workflow on every push and pull request: build, `npm run check`, tests, axe, Lighthouse;
  deploy to Cloudflare Pages only when all of it passes.
- The footer's "N checks passed" line, written from that run.
- One file for every number on the page (`src/data/facts.ts`): Jumps release and scenario count fetched from
  GitHub at build; the other numbers written by hand with their source, as in phase 4.
- The hero's "55 backend tests" corrected to 58 by that file (phase 4 fixed the card but missed the hero).
- A plain 404 page, so the 404 test has something to find. Phase 6 gives it its final copy.

**Out of scope** (later phases)
- Link preview images, favicon set, titles and descriptions, sitemap, robots.txt, the 404 page's final
  copy: phase 6.
- Turning on branch protection for `main`: phase 6, together with go-live. This phase makes the check
  exist; requiring it is your call when we launch.
- Test counts of other repos fetched at build (AI Test's 58, JobAgent's 523): JobAgent is private and AI
  Test's count needs a test run. They stay hand-checked with a source.
- Testing in Firefox and Safari: see open question 3.

## Design

### How a build reaches Cloudflare (proposal)

Today Cloudflare Pages builds every push itself, so it can't know whether the tests passed. Proposed:
GitHub Actions does the build, runs every check against the built files, and deploys only on green. The
footer's count then comes from the same run that produced the page.

```
push / pull request
  └─ GitHub Actions "Site"
       1 npm ci, astro build          (numbers fetched from GitHub)
       2 npm run check                (nothing inline, media budgets)
       3 Playwright + axe             (against the built site)
       4 Lighthouse budgets
       5 rebuild with the footer line (N = checks that passed in 2-4, link to this run)
       6 wrangler pages deploy        (branch → its preview URL, main → live)
```

Steps 1 to 4 failing means nothing is deployed: the preview (or the live site) stays as it was. Preview URLs
keep their current form. This needs two things only you can do: a Cloudflare API token (Pages: Edit) and the
account id as GitHub secrets, and switching off Cloudflare's own Git builds. See open question 1.

### Files

| File | New or changed | Purpose |
| --- | --- | --- |
| `.github/workflows/site.yml` | New | The workflow above. |
| `playwright.config.ts` | New | Serves `dist/` with `astro preview`, runs the suite in Chromium at desktop and phone size. |
| `tests/*.spec.ts` | New | The suite, one file per area (see below). |
| `lighthouserc.json` | New | Lighthouse budgets. |
| `src/data/facts.ts` | New | Every number on the page, each with its source. Fetches the GitHub ones at build. |
| `src/data/facts.cache.json` | New | Last fetched GitHub numbers, used only when GitHub can't be reached; the build says so. |
| `src/components/Footer.astro` | Changed | "N checks passed · date" with a link to the run, when the build has a count. |
| `src/pages/index.astro`, `src/content/cases/jumps.mdx`, `src/data/projects.ts` | Changed | Read numbers from `facts.ts`. |
| `src/components/CaseStudy.astro` | Changed | Fills `{jumps.release}`-style tokens in the facts panel; an unknown token fails the build. |
| `src/pages/404.astro` | New | Plain 404 page in the site's layout. |
| `package.json` | Changed | `npm test`; dev dependencies `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`, `wrangler`. Build and test only: nothing is added to the page. |
| `README.md` | Changed | Running the tests, where numbers come from, how deploys work. |

### The suite

| File | Checks |
| --- | --- |
| `links.spec.ts` | Every `#` link points at an element that exists; no empty or `#` hrefs; every outside link is `https`. |
| `keyboard.spec.ts` | Tab reaches the nav, every card, the email and copy buttons in a sensible order; Enter opens a card; focus is always visible. |
| `cases.spec.ts` | For each of the three cases: opens by click and by `/#id`, shows four sections and the facts panel, Close shuts it and puts focus back on the card. Pictures don't load before opening. |
| `layout.spec.ts` | No sideways scroll at 320 px and 390 px, with every case open. |
| `motion.spec.ts` | With reduced motion: no running animations, the clip stays on its poster. |
| `email.spec.ts` | Copy puts the address on the clipboard and the button says "Copied". |
| `notfound.spec.ts` | An unknown path answers 404 with the 404 page. |
| `a11y.spec.ts` | axe finds no violations on the home page and on each opened case. |

Lighthouse budgets, phone profile (proposal): Performance ≥ 90, Accessibility 100, Best practices ≥ 95; at most
20 KB of JavaScript and 600 KB in total for the first load with every card closed (raised from 400 KB on
2026-12-17, to keep the photos on the home page sharp).

The check measures a phone. Larger screens get larger photos on purpose and may go over 600 KB. Measured on
2026-12-17, scrolled past the opening, in KB:

| Screen | Light | Dark |
|---|---|---|
| Phone, 390 px at 3x | 537 | 388 |
| Upright tablet, 820 px at 2x | 609 | 420 |
| 1920 px at 1x | 691 | 423 |
| 1440 px at 2x | 929 | 606 |
| 2560 px at 2x | 969 | 623 |

### What N counts

N is the number of checks that passed in that run: each Playwright test (axe included), each Lighthouse
assertion, and `npm run check`. A run with a single failure deploys nothing, so the footer can only ever show a
run where everything passed. Locally, and in any build without a count, the footer keeps today's line without
a number.

### Numbers from GitHub

`facts.ts` reads at build time, from public endpoints with no token needed:

- Jumps release: `GET /repos/Jonjan95/Jumps/releases/latest`, the tag without its `v` (today 1.8.17).
- Jumps scenarios: the `for s in ...` list in `tools/check.sh` on the Jumps `main` branch (today 50). The tag
  v1.8.17 doesn't contain `tools/` yet, so it's read from `main`.

If GitHub doesn't answer, the build uses `facts.cache.json`, prints a warning, and the workflow fails the
deploy, so a guessed number never goes live. Locally, a build without internet still works from the cache.

## Acceptance criteria

- [x] **AC1** `npm test` runs the whole suite locally against the built site and passes. *Test:* the suite.
- [x] **AC2** Each spec file in the table fails when its feature breaks. *Test:* break one thing per file
  on a scratch branch (a dead `#` link, a hidden focus outline, a wide picture, an animation, the copy button,
  the 404 page, a contrast error), see the right test fail, revert.
- [x] **AC3** The workflow runs on every push and pull request; a failing check means no deploy, and the
  preview stays as it was. *Test:* push a commit that breaks a test to a scratch branch; the run is red and
  its preview doesn't change.
- [x] **AC4** A green run deploys: a branch to its preview URL, `main` to the live site (checked only at
  launch). *Check:* this branch's preview after a green run.
- [x] **AC5** The footer shows "N checks passed" with N equal to the run's passed checks and a link to that
  run. *Check:* compare the footer with the run's summary.
- [x] **AC6** The Jumps release and scenario count on the page come from GitHub at build. *Test:* point the
  release fetch at a made-up value in a unit test; with GitHub unreachable, the build uses the cache, warns,
  and the workflow doesn't deploy.
- [x] **AC7** Every number on the page comes from `facts.ts`: no number is typed in the hero, cards or case
  files any more, and the hero says 58. *Check:* search the source for the numbers.
- [x] **AC8** Nothing on the page changes size or behaviour: the same JavaScript files as today, `npm run
  check` passes, the CSP is unchanged. *Test:* compare the built JS with today's.

Always:
- [x] No personal data from the private tools in any committed file or test fixture.
- [x] Nothing pushed to `main`; commits without Claude attribution.

## Done-check

1. `npm run build && npm run check && npm test` passes locally.
2. Open this branch's run in GitHub Actions: every step green, then a deploy.
3. On your phone, open the preview: the footer says how many checks passed; tap it and you land on that run.
4. Push a deliberately broken commit to a scratch branch: the run is red and nothing deploys.

## Open questions

Each with a proposed default, so you can just say yes.

- [x] **1. Deploys through GitHub Actions.** Default: yes, as in the design. You create a Cloudflare API token
  (Pages: Edit), add it and the account id as GitHub secrets, and switch off Cloudflare's Git builds; I write
  the exact steps. Alternative: keep Cloudflare's builds, and the footer shows the result of the latest
  finished run on that branch instead of the run that built the page.
- [x] **2. Footer wording.** Default: "Built and tested by Jonathan Jansson · 42 checks passed on 9 Dec 2026",
  the count linking to the run. Alternative: only the count, no date.
- [x] **3. Browsers.** Default: Chromium at desktop and phone size, to keep runs short (about 2 minutes).
  Alternative: add WebKit (Safari's engine) too, which doubles the run time.
- [x] **4. Lighthouse thresholds.** Default: as in the design (90 / 100 / 95, 20 KB JS, 400 KB first load; now 600 KB).
  Alternative: stricter Performance ≥ 95.

## Decisions

| Date | Decision |
| --- | --- |
| 2026-12-07 | Spec drafted. |
| 2026-12-07 | Approved with all four default answers. |
| 2026-12-07 | Suite: 50 checks per run in Playwright (22 tests at desktop and phone size, 6 unit tests), plus 5 Lighthouse budgets and `npm run check`: 56 in all. First CI run green (run 47929146753). |
| 2026-12-07 | axe found real contrast failures: the dim grey `#6c7380` was 4.2:1 on the background. Raised to `#7d8492` (5.0:1 or more on every background). |
| 2026-12-07 | Lighthouse can't audit a page that answers 404, so only the home page is audited; the 404 page is covered by its Playwright and axe tests. Home page: 100 in every category, 3.7 KB JS, 99 KB first load. |
| 2026-12-07 | `astro preview` doesn't apply `_headers`, so the tests serve `dist/` with `scripts/serve-dist.mjs`, which does; every browser test fails on a console error, so a CSP violation fails the suite. |
| 2026-12-07 | CI fetches the numbers once (`npm run facts:cache`) and both builds read them (`FACTS_SOURCE=cache`), so the tested and the deployed build can't differ. Wrangler runs via `npx` in CI rather than as a dependency. |
| 2026-12-07 | Numbers moved to `facts.ts`: release, scenario count and test counts. Design constants in the text (30-second duels, 255 bytes, 07:00, threshold 60) stay in the case files with their source in a comment. |
| 2026-12-07 | AC2: nine deliberate breaks, one per spec file, each failed its own test and was reverted. AC3: a scratch branch with a dead link went red at the tests and stopped before the deploy (run 47931005863); branch deleted. Its preview staying unchanged holds once Cloudflare's own builds are paused. |
| 2026-12-07 | Secrets set (a token limited to Cloudflare Pages: Edit on this account) and Cloudflare's own Git builds turned off for main and previews. AC4 and AC5: run 47933856472 green and deployed; the preview footer reads "56 checks passed on 7 Dec 2026", linked to that run. `main` deploys the same way at launch. |
