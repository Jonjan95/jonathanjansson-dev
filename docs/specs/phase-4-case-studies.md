# Phase 4: Case studies

Status: Done
Plan reference: "jonathanjansson.dev Release Plan" artifact, phase 4 "Case studies" (called "spec 3" there).
Builds on: [phase 2](phase-2-astro-foundation.md) (case studies drop open inside their card) and
[phase 3](phase-3-media.md) (`CaseShot`, `Clip`, pictures only inside an opened case).

## Goal

All three featured projects open into a case study that reads well on a phone: Jumps, AI-Powered Test
Engineer and JobAgent. Each follows the same shape (problem, what I built, how I proved it, how it
ships, a facts panel), its text lives in its own file that is easy to edit, and every number in it has
a source in the project's repo.

## Scope

**In scope**
- One case-study template, used by all three.
- Case text as MDX files (Markdown that can also place a screenshot or clip), one per project.
- Jumps moved from `JumpsCase.astro` into the template, and its facts checked against the Jumps repo.
- New case studies for AI-Powered Test Engineer and JobAgent, with their own screenshots.
- The card lines on the home page ("55 backend tests", "Unit and E2E tests in every phase",
  "50 / 50 scenarios") checked against the repos, and changed if they don't hold.
- Privacy: JobAgent text and pictures use made-up data only.

**Out of scope** (later phases)
- Release numbers and test counts pulled from GitHub at build time, Playwright tests of the case
  round trip, the "N checks passed" footer: phase 5. This phase writes checked numbers by hand.
- Link preview images per case, page titles for `/#id` links: phase 6.
- The hero stats, stack labels, timeline and "How I work" copy: Jonathan's copy round (phase 1).
- Case studies for Riffle, IdleGame or the addons: after launch.
- Separate pages per case: decided in phase 2, cases stay inside their cards.

## Design

### Case files

| File | New or changed | Purpose |
| --- | --- | --- |
| `src/content.config.ts` | New | Declares the `cases` collection and checks each file's frontmatter at build. |
| `src/content/cases/jumps.mdx` | New | The Jumps case, moved from `JumpsCase.astro`. |
| `src/content/cases/aitest.mdx` | New | AI-Powered Test Engineer. |
| `src/content/cases/jobagent.mdx` | New | JobAgent, made-up data only. |
| `src/components/CaseStudy.astro` | New | The template: lede, optional lead media, body with sections, facts panel, Close button. |
| `src/components/case/Term.astro`, `Flow.astro` | New | The terminal block and the numbered "how it ships" steps from Jumps, usable in any case file. |
| `src/components/ProjectCard.astro` | Changed | Finds the case by project id; a project has a case when its file exists. |
| `src/components/cases/JumpsCase.astro` | Removed | Replaced by `jumps.mdx`. |
| `src/data/projects.ts` | Changed | `hasCase` removed (the file decides); card lines corrected if needed. |
| `astro.config.mjs`, `package.json` | Changed | `@astrojs/mdx` added (official, build-time only, ships no JavaScript). |
| `src/assets/work/aitest-*.png`, `jobagent-*.png` | New | Screenshots for the two new cases. |
| `README.md` | Changed | "Write a case study" section. |

Frontmatter, checked at build (a missing field fails the build):

```yaml
lede: One sentence on what it is and why it matters.
media: { clip: jumps-duel, label: "..." }   # optional lead picture or clip
facts:                                       # the facts panel
  - { label: Role, value: "Solo: idea, code, tests, releases" }
  - { label: Proof, value: "50 scenarios ...", source: "JumpCounter tools/ scenario count, commit 6aebfcf" }
links:
  - { label: GitHub, href: "https://github.com/Jonjan95/Jumps" }
```

Each fact with a number carries a `source` (repo, file or command, commit). The source is not shown on the
page; it is there so the number can be checked again, and phase 5 can automate it.

The body is plain Markdown with `##` sections: The problem, What I built, How I proved it, How it ships.
Pictures and clips go in with `<CaseShot>` and `<Clip>`. Headings render as the case's own `h4`
style, so the card's `h3` stays the top level.

### The three cases

- **Jumps:** the current text, with the origin you corrected, checked against the Jumps repo: number of
  scenarios, number of challenges (the screenshot says 108), the 250-byte message limit, the latest release.
  Pictures and clip as now.
- **AI-Powered Test Engineer:** problem (writing test cases and Playwright code by hand from user stories),
  what I built (Spring Boot API, PostgreSQL with Flyway, Next.js workflow, a mock AI provider by default
  and OpenAI optional), how I proved it (JUnit, Mockito, MockMvc, Testcontainers, Playwright E2E, GitHub
  Actions on every pull request), how it ships (CI). Two or three screenshots: a user story, the generated
  test cases, the generated Playwright code. Links to its public repo.
- **JobAgent:** problem (finding and applying for an LIA takes hours per ad), what I built (fetches ads,
  scores them against a profile, drafts a CV and letter, nothing is sent without my approval), how I proved
  it (unit and end-to-end tests per phase), how it ships (runs locally, my own tool). Screenshots with a
  made-up profile and made-up ads only. No link to code: the repo is private.

### Privacy for JobAgent

- Text comes from the code repo's README, `docs/` and tests, never from `private/` or `data/`.
- Screenshots show a made-up profile ("Alex Example"), made-up companies and ads. I check every picture
  before it is committed, like in phase 3.
- No real employer, ad, letter, CV text, email or phone number anywhere in the case.

## Acceptance criteria

- [x] **AC1** Jumps, AI-Powered Test Engineer and JobAgent each open into a case study in their card, with
  the four sections and a facts panel. *Check:* open each at 1440 and 390 px.
- [x] **AC2** The Jumps case looks as it does now (same pictures, clip and text), now from `jumps.mdx`.
  *Check:* side by side with the current preview.
- [x] **AC3** A case file with a missing or misspelled frontmatter field, or a `<CaseShot>` naming a
  missing picture, fails `npm run build` with a message that names the file. *Test:* break one on
  purpose, run the build, revert.
- [x] **AC4** Every number in the cases and on the three cards has a `source` that holds: I re-run or
  re-read each source and note the result in Decisions. Numbers that don't hold are corrected or removed.
  *Check:* the Decisions table lists each number with its source.
- [x] **AC5** No real personal data in the JobAgent case: text and pictures use made-up data only.
  *Check:* I review every JobAgent file and picture; reviewer double-checks.
- [x] **AC6** Nothing inline and within budget: `npm run check` passes; MDX adds no JavaScript to the
  page. *Test:* `npm run build && npm run check`; compare the built JS with today's.
- [x] **AC7** Reads well on a phone: no sideways scroll at 320 px, pictures never wider than the screen,
  Close returns to the card. *Check:* 390 and 320 px.
- [x] **AC8** Pictures still load only after their case is opened. *Check:* network panel, page load
  with all cards closed.
- [x] **AC9** Preview link shows all three cases with headers unchanged. *Check:* branch preview.

Always:
- [x] No personal data from the private tools in any committed file or image.
- [x] Nothing pushed to `main`; commits without Claude attribution.

## Done-check

1. `npm run build && npm run check` passes.
2. On your phone, open each of the three cards on the preview: each reads as a short story with pictures,
   and Close takes you back to the card.
3. Pick any number in a case and ask where it comes from: the source is in its file.

## Open questions

Each with a proposed default, so you can just say yes.

- [ ] **1. AI Test Engineer screenshots.** Default: I run it locally with its mock AI provider and a
  made-up user story, and take the screenshots myself (needs Docker for PostgreSQL, which is installed).
  Alternative: you send them.
- [ ] **2. JobAgent screenshots.** Default: you take them, with a made-up profile and made-up ads, because
  running it myself risks touching its real data. Alternative: I run a copy against an empty, separate data
  folder with made-up content only, never reading `private/` or `data/`.
- [ ] **3. JobAgent's private repo.** Default: the case says "private repo" in the facts panel and links
  nowhere. Alternative: make the repo public later, then add the link.
- [ ] **4. Draft text.** Default: I write the AI Test and JobAgent texts from the repos in your voice
  (plain, first person, short), you read them on the preview and correct anything. Alternative: you write
  the first draft.
- [ ] **5. MDX.** Default: add `@astrojs/mdx` so a case file can place pictures between paragraphs.
  Alternative: plain Markdown, with pictures listed in frontmatter and placed after a named section.

## Decisions

| Date | Decision |
| --- | --- |
| 2026-12-07 | Spec drafted. |
| 2026-12-07 | Approved with all five default answers. |
| 2026-12-07 | Numbers checked (AC4). Jumps at 6aebfcf: `tools/check.sh` runs 50 scenarios, all pass; 108 challenges; duels 30 s; latest release 1.8.17. The game's message limit is 255 bytes, not 250 (the addon caps its own at 250): text corrected. |
| 2026-12-07 | AI Test at a6c485a: `./mvnw test` runs 58 backend tests, 0 failed. The card said 55: corrected to 58. One Playwright E2E test; CI runs on every pull request and push to main. |
| 2026-12-07 | JobAgent at 221cf6a: `./mvnw test` runs 523 tests, 0 failed, 12 of them Playwright E2E (10 classes). "Unit and E2E tests in every phase" did not hold (E2E starts in phase 4): card now says "523 tests, 12 of them Playwright E2E". |
| 2026-12-07 | AI Test screenshots taken locally with the mock AI against a separate, throwaway database and a made-up bookshop project. JobAgent has no screenshots yet (open question 2: Jonathan takes them). |
| 2026-12-07 | AC3: a misspelled frontmatter field fails the build naming the case file; a missing picture fails it naming the picture. Case cards' CurseForge link waits for the real URL (site.links.curseforge is still empty). |
| 2026-12-07 | JobAgent screenshots (open question 2, Jonathan chose "you run a copy"): a fresh clone with no `private/` or `data/`, the repo's made-up example profile, and a local stub serving seven made-up ads and canned AI answers. Real `JOBAGENT_*` settings unset, every outside address pointed at the stub. |
| 2026-12-07 | Jonathan: JobAgent is mostly for his own use, so the case shows finding, scoring and the morning email, not the CV and letter drafting. Review screenshot removed; ads picture cropped to drop the draft buttons; the email shown as text in its exact format (digest/DigestEmail.java) with the same made-up ads. |
| 2026-12-07 | Jonathan checked the preview: "Looks good". Phase 4 done. |
