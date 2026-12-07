# jonathanjansson.dev

My personal site, served by Cloudflare Pages at https://jonathanjansson.dev.
Built with [Astro](https://astro.build) to plain static files: no server, and
JavaScript only for the small extras (the card light, copy email).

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
| `src/pages/` | One file per page. `index.astro` is the home page, `work/jumps.astro` the Jumps case study. |
| `src/layouts/Base.astro` | The shared page: head, header, footer, fonts. |
| `src/components/` | Header, footer, project card. |
| `src/data/projects.ts` | The project cards. |
| `src/data/site.ts` | Name, email, LIA dates and links. A link set to `null` is not shown. |
| `src/styles/` | CSS. `art.css` holds one colour per project. |
| `src/scripts/` | The card light (`torch.ts`) and header and copy-email (`site.ts`). |
| `public/` | Copied as is: `_headers`, `favicon.svg`. |

## Add a project card

1. Add an entry to `src/data/projects.ts`. Set `href` to its case page, or `null`.
2. Add its colour to `src/styles/art.css` as `.art-<id>`.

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
