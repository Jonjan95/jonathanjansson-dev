# jonathanjansson.dev

My personal site, served by Cloudflare Pages at https://jonathanjansson.dev.
Built with [Astro](https://astro.build) to plain static files: no server, and
JavaScript only for the small extras (the theme toggle, copy email, case study links).
The chrome is the Daylight portfolio: the Öresund Bridge on a clear day (light) or at night (dark),
scrolling away into its own water, with personality in the project and case content (see
`docs/specs/phase-7-daylight-portfolio.md`).

## Run it

Needs Node 24 (see `.node-version`).

```
npm install
npm run dev       # local dev server with reload
npm run build     # build the site into dist/
npm run check     # after a build: fails if anything in dist/ breaks the CSP
npm test          # after a build: browser tests, axe and unit tests (Playwright)
npm run lighthouse  # after a build: Lighthouse budgets
npm run preview   # serve dist/ locally
```

`npm test` serves `dist/` with `scripts/serve-dist.mjs`, which applies
`public/_headers` like Cloudflare does, so a CSP violation fails a test. The
first time, install the browser: `npx playwright install chromium`. For
Lighthouse on Windows, point it at that browser:
`CHROME_PATH=$(node -e "console.log(require('playwright-core').chromium.executablePath())") npm run lighthouse`.

## Tests

| File | Checks |
| --- | --- |
| `tests/links.spec.ts` | Every `#` link has a target; no empty or `#` links; outside links are https; site links answer 200. |
| `tests/keyboard.spec.ts` | Tab reaches nav, cards and contact links in order, always with a visible focus ring; Enter opens a card. |
| `tests/cases.spec.ts` | Each case opens by click and by `/#id`, has its four sections and facts, loads its pictures only when opened; Close goes back to the card; the tab title names the open case. |
| `tests/layout.spec.ts` | No sideways scroll at 320 and 390 px with any case open. |
| `tests/motion.spec.ts` | With reduced motion nothing animates and the clip stays paused. |
| `tests/email.spec.ts` | Copy puts the address on the clipboard; it's the site alias; the CV link serves a PDF (skipped until there is one). |
| `tests/theme.spec.ts` | Light/Dark toggle flips `data-theme`, the bridge picture and its water; the bridge scrolls away; cards have no pointer light; header JJ mark does not duplicate the hero name. |
| `tests/crossing.spec.ts` | The home page opening: scroll cue, the flight from the forest to the bridge, the words that change on the way, section links and Back land right, contrast, reduced motion, no scripts. |
| `tests/meta.spec.ts` | Title, description, canonical, link preview tags and image, icons, sitemap, robots.txt, `noindex` on the 404 page. |
| `tests/notfound.spec.ts` | Unknown addresses answer 404 with the 404 page. |
| `tests/a11y.spec.ts` | axe finds no violations on the home page, the 404 page and each open case. |
| `tests/facts.spec.ts` | The numbers read from GitHub (unit tests, no browser). |

Every browser test also fails on any console error, which includes anything the
CSP blocks. Each runs at desktop and phone size. Budgets for Lighthouse are in
`lighthouserc.json`.

To run the browser tests against a deployed site instead of a local build:

```sh
BASE_URL=https://jonathanjansson.dev npx playwright test --project=desktop --project=phone
```

## Link preview and icons

`public/og.png` (1200×630), `public/apple-touch-icon.png` and
`public/favicon.ico` are made from `public/favicon.svg` and the hero text by
`npm run icons`, and committed. Run it again after changing the mark, the
hero, or the daylight chrome. Titles and the description live in `src/data/site.ts`.

## Numbers on the page

Every number about a project comes from `src/data/facts.ts`. The Jumps release
and scenario count are read from GitHub when the site is built; the rest are
written there by hand with their source. Use them in a case file's frontmatter
as `{jumps.release}`, or in its text as `{facts.jumps.release}` after
`import { facts } from "../../data/facts";`. An unknown name fails the build.
Without internet, a local build uses `src/data/facts.cache.json` and says so;
`npm run facts:cache` refreshes it.

## Where things live

| Path | What |
| --- | --- |
| `src/pages/index.astro` | The home page (the site is one page). |
| `src/layouts/Base.astro` | The shared page: head, header, footer, fonts. |
| `src/components/` | Header, footer, project card, case study template; `case/` holds the blocks a case file can use. |
| `src/data/projects.ts` | The project cards. |
| `src/data/site.ts` | Name, email, LIA dates and links. A link set to `null` is not shown. |
| `src/data/facts.ts` | Every number shown about a project (see Numbers on the page). |
| `src/content/cases/` | The case studies, one MDX file per project. |
| `tests/`, `playwright.config.ts`, `lighthouserc.json` | The checks (see Tests). |
| `.github/workflows/site.yml` | CI: build, check, test, deploy. |
| `src/styles/` | CSS. `art.css` holds one colour per project. |
| `src/scripts/` | Case study links (`cases.ts`), theme toggle, header and copy email (`site.ts`, `theme.ts`). `public/theme-init.js` sets the theme before first paint. |
| `public/` | Copied as is: `_headers`, `favicon.svg`. |

## Change the words at the top of the home page

Every word of the opening, and where in the scroll it appears and disappears, is in
`src/data/opening.ts`, with notes in the file. Save it and the dev server shows the change.

## Add a project card

1. Add an entry to `src/data/projects.ts`, with `stack` (the chips) and an
   optional `role` and `proof` line.
2. `featured: true` makes it one of the cards at the top (keep it to three).
   Anything else becomes a compact row under "More projects".
3. For a featured card, add its colour to `src/styles/art.css` as `.art-<id>`.

Jobs, LIA and school for the "Experience and education" timeline live in
`src/data/experience.ts`.

## Write a case study

A featured project gets a case study when `src/content/cases/<id>.mdx` exists,
named after its id in `projects.ts`. The card then drops open on the page to
show it, and `/#<id>` links straight to it open. Copy `jumps.mdx` to start.

- **Frontmatter:** `lede` (one sentence), an optional lead `media` clip,
  `facts` for the panel on the right, and `links`. The build fails on a
  missing or misspelled field and names the file.
- **Every number needs a source.** Give the fact a `source` (repo, file or
  command, and commit); it is not shown on the page. For a number in the text,
  put the source in a `{/* comment */}` at the top of the file.
- **Body:** Markdown with four `##` sections: The problem, What I built, How I
  proved it, How it ships. Between paragraphs you can place `<CaseShot>`,
  `<Term>` (a terminal block), `<Flow>` (numbered steps) and `<Tags>`; import
  them at the top like `jumps.mdx` does.

## Add a screenshot or clip

The forest and lake pictures in `public/media/journey/` are Jonathan's own photos,
graded by `scripts/make-journey-media.mjs`. The originals hold GPS positions: never
add them to the repo. The script writes no metadata and fails if a file has any.

The bridge uses [Thijs’s Malmö photograph](https://unsplash.com/photos/yrocTpGaFhY) under the [Unsplash License](https://unsplash.com/license). Run `node scripts/make-oresund-water.mjs <original.jpg>` to generate both responsive sizes and the water. Night lighting is applied separately. Keep the original and unused previews outside public/.

Screenshots only appear inside an opened case study, never on the closed
cards. Save a PNG as `src/assets/work/<name>.png`, cropped to what matters but
at its full resolution, and place it in the case file:
`<CaseShot name="<name>" alt="what it shows" caption="..." />`. It is never
shown larger than the file, so it stays sharp. The build fails if the file or
the alt text is missing.

Clips: 5 to 8 seconds, no sound, under 1.5 MB. Encode the recording with
ffmpeg, then save its first frame as `src/assets/work/<name>-poster.png`:

```sh
ffmpeg -i in.mp4 -t 8 -vf scale=720:-2 -an -c:v libx264 -pix_fmt yuv420p -crf 28 -preset slow -movflags +faststart public/media/<name>.mp4
ffmpeg -i in.mp4 -t 8 -vf scale=720:-2 -an -c:v libvpx-vp9 -b:v 0 -crf 40 -row-mt 1 public/media/<name>.webm
ffmpeg -i public/media/<name>.mp4 -frames:v 1 src/assets/work/<name>-poster.png
```

Show it at the top of a case with `media: { clip: <name>, label: "..." }` in
the frontmatter (see `jumps.mdx`). It plays only while on screen, and never by
itself with reduced motion.

Screenshots of the private tools (JobAgent) use made-up data only: a made-up
profile, companies and ads. Real player names never go on the site: in a screenshot they are replaced
with made-up names set in the game's own letters (see the phase 3 spec).

Before committing any media, check it for other people's names, emails, real
job ads or letters, and file paths. `npm run check` fails on an image over
300 KB, a clip over 1.5 MB, or an `<img>` without width, height or alt.

## Rules

- **Nothing inline.** The CSP in `public/_headers` allows scripts, styles and
  fonts from this site only. No inline `<script>` or `<style>`, no `style="..."`
  attributes, no outside fonts. `npm run check` catches these. Set CSS variables
  from scripts with `element.style.setProperty`, which the CSP allows.
- **Private tools stay private.** They live on subdomains behind Cloudflare
  Access (login required). The root domain stays public: never put it behind
  Access, and never publish personal data from private tools here.
- **Outside hosts.** The only ones the CSP allows are Cloudflare Web
  Analytics' beacon (`static.cloudflareinsights.com`, reporting to
  `cloudflareinsights.com`), which Cloudflare Pages adds to every page.

## Deploy

GitHub Actions (`.github/workflows/site.yml`) runs on every push and pull
request: it reads the numbers from GitHub, builds, runs `npm run check`, the
tests and the Lighthouse budgets, then builds once more with the footer line
("N checks passed", linking to the run) and deploys to Cloudflare Pages.
**Nothing is deployed when any check fails**: the preview or live site stays as
it was.

- **Pushing to `main` deploys the live site.**
- Pushing any other branch deploys a preview at
  `https://<branch>.jonathanjansson-dev.pages.dev`. Do the work on a branch and
  check the preview before merging.

### One-time setup (Jonathan)

Until this is done, the workflow runs every check but skips the deploy, and
Cloudflare keeps building the site itself as before.

1. Cloudflare dashboard → My Profile → API Tokens → Create Token → "Create
   Custom Token": permission **Account · Cloudflare Pages · Edit**, limited to
   your account. Copy the token.
2. Your account id: Workers & Pages → the right-hand column of the overview.
3. GitHub → the repo → Settings → Secrets and variables → Actions → New
   repository secret: `CLOUDFLARE_API_TOKEN` (the token) and
   `CLOUDFLARE_ACCOUNT_ID` (the id).
4. Cloudflare → Workers & Pages → jonathanjansson-dev → Settings → Builds →
   **pause automatic deployments** (or disconnect Git), so only CI deploys.
5. Push any commit: the run ends with "Deploy to Cloudflare Pages".

At launch (phase 6): make the "Build, check, deploy" check required for `main`
(Settings → Branches), so a pull request can't merge with a failing check.
