# Phase 2: Astro foundation

Status: Done
Plan reference: "jonathanjansson.dev Release Plan" artifact, phase 2 "Foundation" (called "spec 1" there).
Design reference: "Portfolio v0.3 Night Launch" prototype artifact.

## Goal

The site is an Astro project that builds to plain static files. A Cloudflare Pages preview link for this
branch shows the v0.3 Night launch home page and the Jumps case page. The pointer torch lights the cards,
and opening the Jumps card morphs it into the case page. The fonts load from the site itself and the
security headers still hold. The old site on `main` stays live and untouched.

## Scope

**In scope**
- Astro set up as a static site (no server, no adapter, no UI framework).
- One shared layout: head, page glow, sticky header, footer.
- Home page ported from v0.3: hero with the chosen H1 headline, stats, project bento, Now / How I work /
  Toolbox band, contact with copy-email.
- Pointer torch on the cards and the page glow, with the touch fallback (cards keep their corner light).
- The Jumps case page ported from v0.3 as one static page, so the card-to-page morph can be built and
  checked across two real pages.
- Card-to-page morph with cross-document view transitions, and a plain page change where the browser lacks
  them.
- Reduced motion: no entrance animations, no badge ping, no morph.
- Geist and Geist Mono self-hosted.
- `_headers` and the CSP kept, changed only where this phase needs it.
- Cloudflare Pages build settings and branch previews.
- README rewritten for the Astro setup.

**Out of scope** (later phases)
- Screenshots, clips and image pipeline: phase 3 (media). Cards keep their colour gradients.
- Case study template, Markdown content, JobAgent and AI Test Engineer pages, fact-checking the Jumps text:
  phase 4. The ported Jumps page is a stand-in that phase 4 replaces.
- Playwright, axe, Lighthouse, GitHub Actions, the real "N checks passed" footer line, release numbers
  from GitHub: phase 5.
- 404 page, link preview images, favicon set, sitemap, robots.txt, CV PDF, email alias, analytics: phase 6.
- Final copy. The v0.3 texts are ported as they are and swapped when Jonathan approves them in phase 1.
- Light theme. v0.3 is dark only.
- Merging to `main`.

## Design

### Astro and the build

- Current stable Astro (7.x today), pinned in `package-lock.json`. It needs Node 22.23 or newer, so the
  repo gets a `.node-version` file with `24` (the Node used locally) for both local work and Cloudflare.
- `output: "static"`, `site: "https://jonathanjansson.dev"`, `trailingSlash: "always"`, directory-style
  URLs (`/work/jumps/`).
- Nothing inline, so the CSP needs no `'unsafe-inline'`:
  - `build.inlineStylesheets: "never"`: all CSS ships as files in `/_astro/`.
  - `vite.build.assetsInlineLimit: 0`: scripts ship as files, never inlined.
  - No `style="..."` attributes in markup. v0.3 sets each card's colour with `style="--art:..."`; here each
    project's gradient becomes a CSS class instead (`.art-jumps`, `.art-jobagent`, ...).
  - The torch sets `--x`/`--y` with `element.style.setProperty`, which the CSP allows (only style attributes
    in HTML are blocked).
  - No `define:vars`, no `is:inline`, no `<ClientRouter />` (they add inline code).
- *Proposal:* a small `scripts/check-dist.mjs`, run by `npm run check`, that fails if `dist/` has an inline
  `<script>` or `<style>`, a `style=` attribute, or a link to an outside font host. No dependencies, a few
  lines; it guards the CSP until phase 5 brings real tests.

### Files

| File | New or changed | Purpose |
| --- | --- | --- |
| `package.json`, `package-lock.json` | New | `astro`, `@fontsource-variable/geist`, `@fontsource-variable/geist-mono` (both OFL). Scripts: `dev`, `build`, `preview`, `check`. |
| `astro.config.mjs` | New | Static output and the no-inline settings above. |
| `.node-version` | New | `24` |
| `.gitignore` | New | `node_modules/`, `dist/`, `.astro/` |
| `src/layouts/Base.astro` | New | `<html>`, head (title, description, theme-color, favicon, font import), glow, `<Header>`, `<slot>`, `<Footer>`. Props: `title`, `description`. |
| `src/components/Header.astro` | New | v0.3 nav. Links point to `/#work`, `/#now`, `/#contact` so they work from the case page too. |
| `src/components/Footer.astro` | New | v0.3 footer without the mock test line (see open question 2). |
| `src/components/ProjectCard.astro` | New | One bento card, rendered at build time. A link when the project has a case page, otherwise an `<article>`. |
| `src/pages/index.astro` | New | Home: hero, stats, work grid, band, contact. |
| `src/pages/work/jumps.astro` | New | The v0.3 Jumps case page, ported as is. Replaced by the phase 4 template. |
| `src/data/projects.ts` | New | Typed list of the six v0.3 cards: id, kicker, title, blurb, proof line, big figure, size, case page path or none. Replaces `projects.js`. |
| `src/data/site.ts` | New | Name, LIA dates, email, and links (GitHub, LinkedIn, CurseForge, CV). Links not known yet are `null` and are not rendered. |
| `src/styles/global.css` | New | v0.3 tokens, base, header, footer, buttons, view-transition rules, reduced motion. |
| `src/styles/home.css`, `src/styles/case.css` | New | v0.3 home and case styles, plus the per-project `.art-*` gradients. |
| `src/scripts/torch.ts` | New | Pointer torch for cards and glow, ported from v0.3: mouse only, one rAF per frame. |
| `src/scripts/site.ts` | New | Header `stuck` class on scroll, copy-email button. |
| `public/_headers` | Moved + changed | Moved so Astro copies it into `dist/`. See "Headers". |
| `public/favicon.svg` | Moved | Unchanged; a new favicon set is phase 6. |
| `scripts/check-dist.mjs` | New (proposal) | The CSP guard above. |
| `README.md` | Changed | See "README". |
| `index.html`, `style.css`, `main.js`, `projects.js` | Deleted | Replaced by the Astro sources. |

### Pages, routing and the morph

- v0.3 fakes two pages with `#/jumps` and swaps them with `document.startViewTransition`. Here they are two
  real pages: `/` and `/work/jumps/`.
- The morph uses cross-document view transitions, CSS only:
  `@view-transition { navigation: auto; }` in `global.css`.
- Morph names come from CSS classes, never style attributes: the Jumps card's title, kicker and colour layer
  get `jumps-title`, `jumps-kicker` and `jumps-art`. The case page's `h1`, kicker and media box get the same
  names. v0.3's timing (0.5 s, its ease curve, title anchored left) carries over.
- Back from the case page morphs the other way. The browser restores the scroll position, so the reader
  lands on the same card.
- Browsers without cross-document view transitions (Firefox today) get a normal page change, with no errors.
- The click handler and hash router from v0.3 are not needed and are dropped.

### Reduced motion

Under `prefers-reduced-motion: reduce`:
- `@view-transition { navigation: none; }`, so page changes are instant.
- No hero entrance, no scroll-driven card rise, no badge ping, no hover lift on the big figure.
- The torch stays, because it follows the pointer and does not move anything on its own. *(Proposal.)*

### Fonts

- `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`, imported once in `Base.astro`. Vite
  bundles the `woff2` files into `/_astro/` with hashed names.
- Only the `latin` subset is imported. It covers å, ä and ö.
- `font-display: swap`, with fallbacks `system-ui` and `ui-monospace` as in v0.3.
- No request to Google Fonts or any other host.

### Headers

`public/_headers` keeps every current header. The CSP changes by one addition, plus one new rule:

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

- `font-src 'self'` only makes explicit what `default-src` already allows.
- The cache rule is safe because every file in `/_astro/` has a content hash in its name.
- If the build turns out to need anything more (it should not, given the no-inline settings), the change is
  named in the PR, and the CSP never gets `'unsafe-inline'`.

### Cloudflare Pages

Jonathan sets these in the dashboard (Workers & Pages → the project → Settings → Build):

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Node version | from `.node-version` (or env var `NODE_VERSION=24`) |
| Production branch | `main` (unchanged) |
| Preview branches | All non-production branches (the default) |

- Each push to this branch builds a preview at `https://<branch-alias>.<project>.pages.dev`.
- **Risk:** the build settings apply to the whole Pages project. Once they change, `main` must not be pushed
  and production must not be "retried" until launch. The plain-HTML `main` has no `package.json`, so a new
  production build would fail. A failed build leaves the last good deployment live, so the live site stays
  up, but the change would not ship. See open question 1 for a way around this.

### README

Rewritten for the new setup, with the same tone and length as today:
- What the site is and that it is built with Astro to static files.
- `npm install`, `npm run dev`, `npm run build`, `npm run preview`, `npm run check`.
- Where things live: `src/pages`, `src/components`, `src/data/projects.ts`, `src/styles`, `public/_headers`.
- How to add a project card (one entry in `src/data/projects.ts`, one `.art-*` class).
- The rules that stay: no inline scripts or styles (CSP), private tools on subdomains behind Cloudflare
  Access, the root domain never behind Access, no personal data from private tools on the site.
- Deploy: Pages build settings, branch previews, and "pushing to `main` deploys the live site".

### What the old site had that v0.3 drops

The current page lists JobAgent with a link to its private subdomain. The v0.3 JobAgent card has no link,
and this port keeps it that way. The subdomain and Cloudflare Access are not touched.

## Acceptance criteria

The site has no tests yet (phase 5), so each check is manual unless marked `npm run check`.

- [x] **AC1** `npm ci && npm run build` succeeds on a clean checkout with Node 24 and writes `dist/`.
  *Check:* run it; `dist/index.html` and `dist/work/jumps/index.html` exist.
- [x] **AC2** Nothing inline: `dist/` has no inline `<script>` or `<style>` and no `style=` attribute.
  *Test:* `npm run check` (proposal) or a grep of `dist/`.
- [x] **AC3** The home page matches v0.3 side by side at 1440 px and 375 px: hero, stats, six cards in the
  same bento, band, contact, footer. *Check:* compare the preview with the prototype artifact.
- [x] **AC4** The page works without JavaScript: every card, text and link is in the HTML and the case
  page opens from its card. *Check:* DevTools → disable JavaScript → reload both pages.
- [x] **AC5** Torch: with a mouse, the card under the pointer lights up and neighbouring card edges catch
  the light; the page glow follows. On touch (DevTools device mode), cards show the corner light and the
  "Read case study" label without a hover. *Check:* by hand.
- [x] **AC6** Morph: in Chrome or Edge, clicking the Jumps card morphs its title, kicker and colour into the
  case page header; Back morphs back and lands on the same card. *Check:* by hand.
- [x] **AC7** Fallback: in Firefox the same clicks change pages normally, and the console has no errors.
  *Check:* by hand.
- [x] **AC8** Reduced motion: with "prefers-reduced-motion: reduce" emulated, nothing animates on load or
  scroll, the badge does not pulse, and the page change is instant. *Check:* DevTools → Rendering.
- [x] **AC9** Fonts: headings and body render in Geist, labels and figures in Geist Mono. The Network tab
  shows `woff2` files from the site's own `/_astro/` and no request to any other host. *Check:* by hand on
  the preview.
- [x] **AC10** Headers: on the preview, the response headers of `/` match `public/_headers`, and the
  console shows no CSP violation on either page. A `/_astro/` file has the immutable cache header.
  *Check:* DevTools → Network → Headers, and Console.
- [x] **AC11** Keyboard: Tab reaches every link and the copy button in order, focus is always visible, and
  Enter on the Jumps card opens the case page. *Check:* by hand.
- [x] **AC12** No sideways scroll at 320 px on either page. *Check:* DevTools responsive mode.
- [x] **AC13** Copy email: the button copies the address and shows "Copied ✓", then resets. *Check:* by hand.
- [x] **AC14** Unknown links are hidden: LinkedIn, CurseForge and CV links appear only when set in
  `src/data/site.ts`, and no `href="#"` is left in `dist/`. *Check:* grep `dist/`.
- [x] **AC15** Previews: a push to this branch produces a Cloudflare preview link, and
  https://jonathanjansson.dev still shows the old page. *Check:* Cloudflare dashboard and the live site.
- [x] **AC16** The README describes how to run, build, add a project and deploy, and the commands in it
  work as written. *Check:* follow it from a clean clone.

Always (checked by the reviewer):
- [x] No secrets and no personal data in committed files: no phone number, no private email, nothing from
  JobAgent or the CVs.
- [x] No commit or push to `main`.

## Done-check

1. `npm ci`, then `npm run build`, then `npm run check`: all pass.
2. `npm run preview` and open the local URL: home and Jumps look like v0.3. (Local preview does not apply
   `_headers`; the CSP is checked on the Cloudflare preview.)
3. Open the Cloudflare preview link for the branch on the PC and on your phone. Go through AC5 to AC13.
4. Open https://jonathanjansson.dev: still the old page.

## Open questions

Each has a proposed default, so a plain "yes" settles it.

- [x] **1. Pages settings and `main`.** Change the existing Pages project's build settings now, and leave
  `main` frozen until launch. *Default: yes.* The alternative is a second Pages project just for previews,
  with the domain moved over at launch: no risk to `main`, but more setup and a domain switch on launch day.
- [x] **2. Mock footer line.** Drop "24 Playwright checks passed" from the footer until phase 5 makes it
  true, because the preview link is reachable by anyone who has it. *Default: drop it, keep "Built and
  tested by Jonathan Jansson".*
- [x] **3. Jumps case page.** Port the v0.3 Jumps text as is, as a stand-in that phase 4 replaces with
  checked facts. *Default: yes.*
- [x] **4. Placeholder email.** The email alias comes in phase 6. Show the v0.3 placeholder
  `email@jonathanjansson.dev` on the preview until then. *Default: yes.*
- [x] **5. CSP guard script.** Add `scripts/check-dist.mjs` and `npm run check` now. *Default: yes.*
- [x] **6. Torch under reduced motion.** Keep the torch on when reduced motion is set, since it only follows
  the pointer. *Default: yes.*
- [x] **7. URL for case pages.** `/work/jumps/`. *Default: yes.*

## Decisions

| Date | Decision |
| --- | --- |
| 2026-12-07 | Astro, static output, English only, headline H1, closing "Let's build something" for now (release plan). |
| 2026-12-07 | Cross-document view transitions instead of Astro's `<ClientRouter />`, so no inline scripts are needed and the CSP stays strict (proposal in this spec). |
| 2026-12-07 | Spec approved with every open-question default: change the existing Pages project's build settings and freeze `main` until launch; drop the mock footer test line; port the v0.3 Jumps text as a stand-in; placeholder email until the alias exists; add `npm run check`; torch stays on under reduced motion; case pages at `/work/<id>/`. |
| 2026-12-07 | Done: preview https://claude-astro-foundation-d0a9.jonathanjansson-dev.pages.dev checked (headers, CSP, fonts, morph) and confirmed working by Jonathan. `main` untouched. |
| 2026-12-07 | After review: the morph felt like a plain URL switch. Richer transition (header stays put, card parts fly 0.7 s, old page sinks, new page and case content rise in), `<link rel="expect" blocking="render">` so the morph never starts on a half-loaded page, and hover prerender of `/work/*` via a `Speculation-Rules` header (no inline script, CSP unchanged). |
| 2026-12-07 | Jonathan: case studies drop open inside their card on the home page (the click-to-open quest log from design round 2, direction G) instead of opening a new page. `/work/jumps/`, the cross-page morph, `rel=expect` and the speculation rules are removed. The card is a `<details>` (works without JavaScript); `/#jumps` opens it. **Plan change for phase 4:** case studies render inside their cards, not as separate pages. |
| 2026-12-07 | Jonathan: cards took too much space (density review artifact). Three featured cards in a 3-column grid with stack chips and a role/proof line; the rest as compact rows under "More projects"; new "Experience and education" timeline and "How I work" tile (`src/data/experience.ts`). Work section 1268 to 851 px on a laptop. Stack and experience texts are drafts for Jonathan to confirm. |
| 2026-12-07 | Jonathan: this layout stays. Next is filling it with content (media, case studies); a design overhaul, if any, comes later. |
