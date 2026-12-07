# Phase 6: Launch polish and go-live

Status: Done
Plan reference: "jonathanjansson.dev Release Plan" artifact, phase 6 "Launch polish and go-live".
Builds on: [phase 2](phase-2-astro-foundation.md) (site, CSP, `site.ts`), [phase 4](phase-4-case-studies.md)
(cases inside their cards, `/#id` links), [phase 5](phase-5-proof.md) (test suite, CI deploy, the 404 page).

## Goal

The site is ready to share. A link pasted into LinkedIn or a chat shows a proper preview card. The tab has
a real icon. Search engines find the one page. The email address and CV on the site are real. Then, with
Jonathan's OK, `main` goes live through CI, and the same test suite passes against jonathanjansson.dev
itself.

## Scope

**In scope**
- **Link previews.** Open Graph and Twitter card tags, plus a canonical URL. One preview image, 1200×630,
  in the site's night look.
- **Favicon set.** Keep `favicon.svg` and add `favicon.ico` and `apple-touch-icon.png`, all from the same
  "JJ" mark.
- **Titles and descriptions.** For the home page and the 404 page. While a case is open (`/#jumps`), the
  tab title names the case.
- **Search engines.** `sitemap.xml` and `robots.txt`. The 404 page gets `noindex`.
- **The 404 page.** Its text stays as it is now: final copy belongs to the copy round (see Out of scope).
- **Email alias.** A Cloudflare Email Routing address on the domain, forwarding to Jonathan's own inbox.
  It replaces the placeholder `email@jonathanjansson.dev` in `site.ts`.
- **CV PDF.** A public PDF from Jonathan without phone number or home address, linked from the header
  and contact section.
- **LinkedIn and CurseForge links.** Filled in if Jonathan gives the URLs. Until then they stay hidden,
  as they are now.
- **Analytics.** Cloudflare Web Analytics, if open question 3 says yes.
- **Go-live.** A pull request from this branch to `main`. "Build, check, deploy" becomes a required check
  for `main`. Jonathan merges, and CI deploys production.
- **Live check.** The Playwright suite can run against any URL, and it runs once against the live site.

**Out of scope** (later or never)
- **The copy round.** Hero, role line, Now, How I work, card lines, the closing, the 404 text and the
  final title wording. Jonathan rewrites these after launch. This phase uses stand-in wording, marked as
  such.
- **A preview image per case.** Cases live inside cards on one page, and link previews can't see a
  `#fragment`, so every link shares the site image. Per-case previews would need a page per case, which
  phase 2 decided against.
- A Swedish version, more case studies, a blog, a light theme, a photo, testing in Firefox and Safari:
  after launch.
- A `www.` redirect, or any other DNS change beyond what Email Routing needs.

## Design

| File | New or changed | Purpose |
| --- | --- | --- |
| `src/layouts/Base.astro` | Changed | Canonical, `og:*` and `twitter:*` tags with absolute URLs from `site` in `astro.config.mjs`; icon links; an optional `noindex` prop. |
| `src/data/site.ts` | Changed | Real email alias, and `cv`, `linkedin` and `curseforge` links when known; one `description` used by the meta tags. |
| `scripts/make-icons.mjs` | New | Renders the preview image and the icons with Playwright from one small HTML page in the site's fonts and colours. Its output is committed, so builds don't need it. Run with `npm run icons`. |
| `public/og.png`, `public/favicon.ico`, `public/apple-touch-icon.png` | New | Output of `make-icons`. |
| `src/pages/sitemap.xml.ts` | New | Static endpoint that lists the home page. No new dependency: `@astrojs/sitemap` is a lot for one URL. |
| `public/robots.txt` | New | Allows all and names the sitemap. Preview URLs stay out of search because Cloudflare already sends `X-Robots-Tag: noindex` on them; AC4 checks that. |
| `src/pages/404.astro` | Changed | `noindex`. |
| `src/scripts/cases.ts` | Changed | Sets `document.title` to "<case title> · Jonathan Jansson" while a case is open, and restores it on close. |
| `public/cv/jonathan-jansson-cv.pdf` | New | Jonathan's public CV. I read the whole file before it is committed. |
| `public/_headers` | Changed, only if analytics | `script-src` and `connect-src` allow Cloudflare's beacon hosts, and nothing else. |
| `playwright.config.ts` | Changed | `BASE_URL` points the browser projects at a deployed site instead of the local server. |
| `tests/meta.spec.ts` | New | Titles, descriptions, canonical, `og:*`, icons, sitemap, robots, `noindex`. |
| `tests/cases.spec.ts`, `tests/email.spec.ts` | Changed | Case tab title; the address is the alias and not the placeholder; the CV link serves a PDF. |
| `scripts/check-dist.mjs` | Changed | Fails the build if the placeholder email is anywhere in `dist/`, or if a file the meta tags name is missing. |
| `README.md` | Changed | Icons script, live check, branch protection, email routing. |

**Proposal: stand-in wording.**
- Home title: "Jonathan Jansson · Systems developer student in Malmö".
- Description: the hero's subline.
- Both live in `site.ts`, so the copy round changes them in one place.

## Acceptance criteria

- [x] **AC1** The home page has a title, a description, a canonical URL and `og:title`, `og:description`,
  `og:url`, `og:image` and `twitter:card=summary_large_image`, all with absolute `https://jonathanjansson.dev`
  URLs. *Test:* `meta.spec`. The image the tag names loads as a 1200×630 PNG.
- [x] **AC2** Every icon the page links to loads: `favicon.svg`, `favicon.ico` and `apple-touch-icon.png`
  (180×180). *Test:* `meta.spec`. A deleted icon fails `npm run check` (try it once).
- [x] **AC3** Opening a case from its card or its `/#id` link puts the case's name in the tab title.
  Closing the case restores the home title. *Test:* `cases.spec`, desktop and phone.
- [x] **AC4** `sitemap.xml` lists only `https://jonathanjansson.dev/`. `robots.txt` names the sitemap. The
  404 page has `noindex`. *Test:* `meta.spec`. *Check:* the branch preview answers with
  `X-Robots-Tag: noindex`.
- [x] **AC5** The email on the page is the alias, and Copy puts it on the clipboard. The placeholder
  appears nowhere in the build. *Test:* `email.spec`, `check-dist`. *Check:* Jonathan sends a mail to
  the alias, and it arrives in his inbox.
- [x] **AC6** The CV link (header and contact) serves a PDF. *Test:* `email.spec` (contact section).
  *Check:* the PDF has no phone number or home address, read before commit.
- [x] **AC7** With analytics on, the live site sends no CSP violations, and visits show up in Cloudflare's
  Web Analytics. The browser fixture fails on any console error, so AC9 also covers the first part.
- [x] **AC8** The Lighthouse budgets and the AC8 rule from phase 5 still hold. The site's own JavaScript
  grows only by the case-title change. *Test:* CI.
- [x] **AC9** After the merge, `BASE_URL=https://jonathanjansson.dev npx playwright test --project=desktop
  --project=phone` passes. The live footer shows the `main` run's check count and links to it.
- [x] **AC10** `main` refuses a direct push and a pull request whose "Build, check, deploy" run is red.
  *Check:* `gh api` shows the rule. A test PR with a broken link can't be merged; it is closed afterwards.

Always:
- [x] No secrets and no personal data in committed files. The only address on the site is the alias.
- [x] Tests make no real network calls, except the live check in AC9, which runs on purpose.

## Done-check

1. `npm run check` and `npm test` are green. CI is green on the branch.
2. Jonathan opens the preview on his phone and PC and pastes the preview link into a LinkedIn draft (not
   posted), where the card shows the image and title.
3. Jonathan sends a mail to the alias, and it arrives.
4. **Jonathan's OK.** I open the pull request to `main`. He merges it, and CI deploys.
5. jonathanjansson.dev shows the new site. The live check (AC9) passes, and I report its result.

## Open questions

Each one has a proposed default, so you can just say yes.

- [ ] **1. Email alias.** *Default:* `hello@jonathanjansson.dev`, forwarding to the inbox you choose.
  - I set up Email Routing in the Cloudflare dashboard, which adds Cloudflare's MX records to the domain.
  - You confirm the destination address from the mail Cloudflare sends you.
  - I don't type your private address anywhere; you enter it in the dashboard.
- [ ] **2. CV.** *Default:* one English PDF, without phone number or address, that you put in the media
  drop folder. Launch waits for it. The other option is to launch without it and add it later; the link
  stays hidden until the file exists.
- [ ] **3. Analytics.** *Default:* Cloudflare Web Analytics, as the plan suggested. It sets no cookies, so
  there's no banner, and the CSP widens only for Cloudflare's two beacon hosts. The other option is no
  analytics, with the CSP unchanged.
- [ ] **4. Protecting `main`.** *Default:* launch goes through a pull request. `main` then requires a pull
  request with a green "Build, check, deploy", with no review required, since you work alone. I turn it
  on with `gh` after you OK it.
- [ ] **5. LinkedIn and CurseForge.** *Default:* send me the two URLs and they go in. Any you skip stays
  hidden at launch.

## Decisions

| Date | Decision |
| --- | --- |
| 2026-12-07 | Drafted. Jonathan: texts change after launch, so this phase uses stand-in wording and doesn't wait for the copy round. |
| 2026-12-07 | Approved with all five default answers. |
| 2026-12-07 | Built: head tags, `npm run icons` (preview image and icons rendered in the site's fonts), sitemap endpoint, robots.txt, `noindex` 404, case tab titles, `BASE_URL` live runs. CI run 47936563896 green, 70 checks; preview sends `X-Robots-Tag: noindex`. |
| 2026-12-07 | `check-dist`'s image rule never ran: a backspace character stood where `\b` should be in `/<img\b/`, and `\s` in a template string lost its backslash. Fixed; a deliberately broken `<img>`, a missing `og.png` and the placeholder email each fail the check now. |
| 2026-12-07 | Web Analytics turned on for the Pages project; Pages injects the beacon on previews too. The CSP allows it. Cloudflare's report endpoint refuses preview hosts with a CORS error, so the test fixture ignores failed reports to `cloudflareinsights.com/cdn-cgi/rum` only; a CSP block still fails. Against the preview: 58 passed, 2 skipped (CV). |
| 2026-12-07 | Email Routing: Cloudflare's MX, DKIM and SPF records added; `hello@` forwards to Jonathan's own inbox (verified by him; the address is only in Cloudflare, not in the repo); everything else is dropped. A test mail arrived. |
| 2026-12-07 | CV: `Jonathan_Jansson_CV_EN.pdf` from the media drop folder (moved to `C:\Users\Jonis\Documents\Dev\portfolio-media`) as `public/cv/jonathan-jansson-cv.pdf`. Read in full before commit: no phone or address, contact is the alias; PDF metadata holds only a title and the Chrome PDF engine. `serve-dist` learned `.pdf`, `.ico` and `.xml`. LinkedIn and CurseForge still to come. |
| 2026-12-08 | **Live.** PR #1 merged (2026-12-07 23:11 UTC); `main` run 47941855034 green, 72 checks, deployed. jonathanjansson.dev shows the new site and its footer links that run. AC9: the browser suite against the live URL passed 60/60, then 120/120 on two more rounds; a first run straight after the deploy had 5 failures while Cloudflare's edge still held the old page. AC7: on the live domain the beacon loads and every report answers 204, no console errors. |
| 2026-12-08 | AC10: `main` requires a pull request and a green "Build, check, deploy", for admins too; no force push or deletion. Scratch PR #2 with a dead link went red at the browser tests, skipped the deploy and showed BLOCKED; closed and its branch deleted. |
