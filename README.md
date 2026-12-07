# jonathanjansson.dev

My personal site, served by Cloudflare Pages at https://jonathanjansson.dev.
Built with [Astro](https://astro.build) to plain static files: no server, and
JavaScript only for the small extras (the card light, copy email, case study links).

## Run it

Needs Node 24 (see `.node-version`).

```
npm install
npm run dev       # local dev server with reload
npm run build     # build the site into dist/
npm run check     # after a build: fails if anything in dist/ breaks the CSP
npm run preview   # serve dist/ locally
```

The local servers don't apply `public/_headers`, so check the CSP on a
Cloudflare preview link (see Deploy).

## Where things live

| Path | What |
| --- | --- |
| `src/pages/index.astro` | The home page (the site is one page). |
| `src/layouts/Base.astro` | The shared page: head, header, footer, fonts. |
| `src/components/` | Header, footer, project card. `cases/` holds the case studies that open inside their card. |
| `src/data/projects.ts` | The project cards. |
| `src/data/site.ts` | Name, email, LIA dates and links. A link set to `null` is not shown. |
| `src/styles/` | CSS. `art.css` holds one colour per project. |
| `src/scripts/` | The card light (`torch.ts`), case study links (`cases.ts`), header and copy email (`site.ts`). |
| `public/` | Copied as is: `_headers`, `favicon.svg`. |

## Add a project card

1. Add an entry to `src/data/projects.ts`, with `stack` (the chips) and an
   optional `role` and `proof` line.
2. `featured: true` makes it one of the cards at the top (keep it to three).
   Anything else becomes a compact row under "More projects".
3. For a featured card, add its colour to `src/styles/art.css` as `.art-<id>`.

Jobs, LIA and school for the "Experience and education" timeline live in
`src/data/experience.ts`.

To give it a case study, set `hasCase: true`, add a component in
`src/components/cases/` and register it in `ProjectCard.astro`. The card then
drops open on the page to show it, and `/#<id>` links straight to it open.

## Add a screenshot or clip

Screenshots only appear inside an opened case study, never on the closed
cards. Save a PNG as `src/assets/work/<name>.png`, cropped to what matters but
at its full resolution, and place it in the case component:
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

Show it with `<Clip clip={clipFor("<name>")} label="..." />` (see
`src/components/cases/JumpsCase.astro`). It plays only while on screen, and
never by itself with reduced motion.

Player names are lightly blurred in every picture and clip (the class colour still
shows). `scripts/blur-regions.mjs` does it with ffmpeg, from rectangles in the
input's pixels:

```sh
node scripts/blur-regions.mjs in.png src/assets/work/<name>.png 108,46,134,22 86,164,154,260
```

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

## Deploy

Cloudflare Pages builds the site from GitHub:

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | from `.node-version` |
| Production branch | `main` |
| Preview branches | all other branches |

- **Pushing to `main` deploys the live site.**
- Pushing any other branch builds a preview at
  `https://<branch>.<project>.pages.dev`. Do the work on a branch and check the
  preview before merging.
