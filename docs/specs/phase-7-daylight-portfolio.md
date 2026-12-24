# Phase 7: Daylight portfolio

Status: Done
Plan reference: Portfolio redesign — calm daylight chrome (chosen from design direction 5; renamed).
Builds on: [phase 2](phase-2-astro-foundation.md) (site shell, CSP, fonts), [phase 4](phase-4-case-studies.md)
(cases inside cards), [phase 5](phase-5-proof.md) (tests, axe, budgets), [phase 6](phase-6-launch.md) (live site).

## Goal

The site reads as a calm personal portfolio in cool northern daylight — a person who builds tools —
not as a dark SaaS landing page and not as JobAgent product chrome. Personality and flair live in
project and case content; the site shell stays quiet. Geography stays factual (Malmö / Lund / remote
where true today) without branding the concept or hero as a Malmö product.

## Direction name

**Daylight portfolio** (locked)

| Name | Why |
| --- | --- |
| **Daylight portfolio** (chosen) | Names the chrome feel, not a city. Portable if Jonathan looks for work outside Malmö. Matches the calm / not-crazy brief. |
| Northern light | Alternate considered; more atmospheric, still portable. |
| Harbor calm | Alternate considered; risks locking mood to a harbor photo. |

### Rename rationale (portable beyond Malmö)

Direction 5 was brainstormed as “Malmö light / place-rooted.” Zivv chose that visual calm, with an
explicit rename: he will likely look for work outside Malmö, so the concept must not be branded
“Malmö light” and the hero must not treat Malmö-as-identity as the product. Keep Malmö (and Lund /
remote) as factual location copy where it is true today — including a quiet `· Malmö` hero suffix,
About, experience, and contact — without making geography the direction name or the hero’s brand
signal (the H1 remains the name).

## Scope

This phase is the **written design approval**. Visual implementation is a **later PR** against these
decisions. This document’s PR lands the approved spec only.

**In scope (this document)**
- Name the direction and lock the calm / daylight personality for the chrome.
- Define first-viewport IA, palette and type intent, work-section role, contact, About place rules.
- Explicit non-goals and anti-patterns (no JobAgent chrome, no esports guild hero, no purple SaaS).
- Acceptance criteria for a future implementation PR (testable once built).
- Open questions resolved into Decisions.

**Out of scope** (later or never)
- Shipping CSS / markup / media for the redesign in this PR (spec only).
- Rewriting case study bodies or adding new clips (existing proof stays; media-first card faces can be a follow-on).
- Changing JobAgent from “personal tool” framing, or showing real JobAgent data.
- A Swedish locale, blog, multi-page work routes.
- Direction 3 (one hero case) or 7 (guild maker) as the primary chrome — guild texture stays in About / Jumps content only.
- Recreating JobAgent UI metaphors anywhere in the portfolio shell.
- A bright midday / sunny “flashbang” hero photo (the Öresund fog/night pictures are the approved atmosphere).

## Design

### Personality

- **Chrome:** calm, quiet, soft/dimmed daylight. Few controls; typography and restrained palette do the work.
- **Content:** personality, guild origin, tools-for-myself honesty, and proof live in cases and About —
  not in badges, glow, or marketing dual-CTA chrome.
- **Anti-confusion:** a hiring manager should never mistake the site for a job-matching product or a
  generic AI-tool marketing page.

### Visual direction (intent for implementation)

Cool northern light via **palette + type**, over Jonathan’s Öresund Bridge pictures
(fog morning = light, night = dark). The bridge is the top of the page and scrolls up and away;
its water carries on behind the rest of the page. Name as the hero brand signal; role line with quiet `· Malmö`; one
supporting sentence; one CTA. Soft/dimmed chrome over the photo — no sunny flashbang.

| Token intent | Direction | Avoid |
| --- | --- | --- |
| Background | Öresund fog/night picture at the top, scrolling with the page; below it a water tile cut from the same picture, under a mist veil so text meets AA | Fixed or parallax backgrounds (janky on phones); bright midday / sunny flashbang photo; flat product-dark `#07080a`; purple-indigo SaaS gradients; warm cream + terracotta cliché |
| Ink | Deep charcoal / navy for primary text | Soft grey on light that fails contrast |
| Accent | Minimal; underline / text link for the single CTA | Glow orbs, neon, rounded-full status pills as hero ornaments |
| Type | Self-hosted (CSP). v1 keeps Geist unless a later pass revisits. Name reads as brand; display weight for the H1 name | Default Inter / Roboto / system stacks; slogan-sized H1 that overpowers the name |
| Motion | 2–3 quiet entrances (e.g. hero fade/rise, CTA underline); respect `prefers-reduced-motion` | Constant badge ping, heavy scroll theatre |

**Hero composition (first viewport — one job)**

Brand-first, left- or naturally aligned (not centered SaaS stack). Budget:

1. Header: JJ mark + nav; email and Fog/Night theme toggle on the right (name is not duplicated in the header).
2. **H1 = brand:** Jonathan Jansson (not a product tagline as the biggest text).
3. One line under the name that changes with the scroll: the forest where he grew up, then nothing but the
   view, then the south. A small place label above the name (Kopparberg, Malmö) follows it.
4. At the bridge, one smaller line with what he does and the maker line. All words and their scroll points
   are in `src/data/opening.ts`. (2026-12-17; before that a fixed role line and sentence.)
5. One primary CTA → work (`#work` or equivalent).
6. The Öresund Bridge picture fills the first screen (fog light / night dark), sky on the left behind
   the text, bridge on the right. It is not fixed: it scrolls up and away with the page. Its bottom
   fades into a water tile cut from the picture’s own water (mirrored so it repeats without a join),
   which runs behind the rest of the page. One mist veil lies over both, so there is no edge to see.

Do **not** put in the first viewport: featured project cards, stats strips, dual competing CTAs,
status badge with ping, chip rows, or case media competing with the name.

### Hero IA vs today

| Today | Daylight portfolio |
| --- | --- |
| Centered dark hero; badge + slogan H1 + description + two buttons | Name as H1; `Systems developer student · Malmö`; one sentence; one CTA; over the Öresund fog/night picture |
| Work grid immediately fights for equal attention after a short hero | Work starts clearly below the first viewport; still proof-heavy once you scroll |
| `theme-color` / OG night look | Fog/night `theme-color`; `og.png` with the daylight system |

### Work section (secondary chrome, proof-heavy content)

- Remains the proof surface: featured cases (problem → built → proved → ships), facts with sources,
  screenshots/clips inside open cases.
- Cards keep drop-open cases. The pointer torch (card light that follows the mouse) is **removed**.
  Cards are glass on the water: fog-white by day, deep blue at night, with the project’s colour as a
  soft wash across the top. Backdrop blur only on large screens with a mouse; phones get denser glass.
  Case study panels (terminal, inbox, flow, rail) follow the theme; the media box (clip, placeholder art) stays dark in both.
- Opening a case never moves the cards: the faces keep their places and the case study opens as a
  full-width panel in the row below (on a phone, right under its card). Browsers without
  `::details-content` keep the older full-row card. Media-first closed faces are a follow-on PR.
- Closed faces should not look like product dashboard tiles.
- AI-Powered-Test-Engineer stays a small part of the site.
- JobAgent stays a personal-tool case with **made-up data only**; never portfolio chrome that
  resembles match scores, inbox lists, or app sidebars.

### About and place

- About may keep student-in-Malmö and guild origin texture (Jonathan’s words; draft remains until he rewrites).
- Place is factual biography, not brand: do not title sections “Malmö” or use city as a logo lockup.
- Experience timeline already names Jensen YH, Malmö — fine as fact.

### Contact

- One clear ask at the end (existing “Give me an idea.” tone is fine).
- Keep “Malmö, Lund or remote” as availability — portable, not city-branded.
- Openness to junior roles lives here (or a quiet non-hero line), **not** as a green-ping hero badge.
- Alias `hello@jonathanjansson.dev`, public CV PDF, LinkedIn / GitHub / CurseForge only — no private email, phone, or address.

### Files an implementation would touch (map only — not this PR)

| File | New or changed | Purpose |
| --- | --- | --- |
| `src/styles/global.css`, `home.css`, `art.css`, `case.css` | Changed | Fog/night tokens; the sea (picture + water tile + veil); hero layout; glass cards; themed case panels |
| `src/pages/index.astro` | Changed | Hero markup IA; drop status badge and dual CTA |
| `src/layouts/Base.astro` | Changed | `.sea` element; `theme-color`; blocking `public/theme-init.js` so the theme is set before first paint |
| `public/media/oresund-{fog,night}.webp`, `oresund-{fog,night}-water.webp` | New | Jonathan’s two pictures at full size (1672×941), and the water tiles cut from them |
| `src/scripts/torch.ts` | Removed | Pointer light on the cards |
| `src/components/Header.astro`, `src/scripts/site.ts` | Changed | JJ-only home mark; Fog/Night toggle; email-only chrome |
| `src/data/site.ts` | Changed | Title / description / status copy for daylight framing |
| `src/styles/fonts.css` | Unchanged for v1 | Keep Geist; revisit only if preview still feels product-generic |
| `scripts/make-icons.mjs`, `public/og.png`, icons | Changed | Daylight link preview and mark |
| `tests/*` | Changed as needed | Selectors / a11y / meta expectations for new hero |
| `README.md` | Changed lightly | Note the daylight direction if setup text mentions the night look |

### Accessibility and CSP

- Contrast: body and H1 text on soft/dimmed daylight surfaces must meet WCAG AA, including text that sits
  directly on the picture or the water (axe can’t judge text on images, so check by pixel sampling).
- Focus rings stay visible on light surfaces.
- `prefers-reduced-motion`: no required motion; clips stay paused as today.
- CSP in `public/_headers` unchanged in spirit: no inline scripts/styles; fonts and images from this site only; Cloudflare Web Analytics only as outside host.
- axe suite and Lighthouse budgets must still pass after implementation.

### What not to do

- Do not brand the direction or UI copy as “Malmö light.”
- Do not ship a bright midday / sunny “flashbang” hero photo (the Öresund fog/night pictures are approved).
- Do not ship JobAgent product chrome (scores, dense tables, filter chips as primary UI, app shell).
- Do not make the hero an esports / neon guild landing (guild story belongs in About / Jumps).
- Do not default to purple SaaS, cream-terracotta editorial cliché, or a broadsheet dense-columns look.
- Do not put cards, stats, dual CTAs, or a green-ping status badge in the first viewport.
- Do not publish private JobAgent `private/` / `data/` content or real personal contacts beyond the approved public set in CLAUDE.md.

## Acceptance criteria

For the **implementation** PR (separate from this approved spec). Each is testable.

- [ ] **AC1** First viewport shows Jonathan’s name as the dominant brand text, role line with quiet `· Malmö`, one short supporting sentence, and a single primary CTA to work — no status-ping badge and no dual equal CTAs. *Check:* desktop and phone preview; *Test:* keyboard / links still reach `#work`.
- [ ] **AC2** Palette and type match the fog/night daylight tokens (cool chrome over the Öresund pictures, deep ink, Geist for v1). No purple-indigo marketing gradient and no sunny flashbang. *Check:* visual review on branch preview.
- [ ] **AC3** Location is not the product name: no “Malmö light” labeling in UI; hero uses quiet `· Malmö` suffix only; About / contact / experience keep factual Malmö / Lund / remote copy. *Check:* grep / copy review.
- [ ] **AC4** Work section below the fold remains proof-heavy: featured cases open with four sections and sourced facts; JobAgent screenshots stay made-up data only. *Test:* `cases.spec`, `facts` rules; privacy check on media.
- [ ] **AC5** Contact still exposes only the public alias, CV, and approved links; availability line covers Malmö, Lund or remote. *Test:* `email.spec`.
- [ ] **AC6** `npm run build`, `npm run check`, `npm test` pass; axe clean on home and open cases; reduced motion respected. *Test:* CI “Build, check, deploy”.
- [ ] **AC7** Link preview (`og.png`) and `theme-color` match the daylight system. *Test:* `meta.spec`; *Check:* LinkedIn draft card.

Always (from CLAUDE.md):
- [ ] No secrets and no personal data beyond the approved public set.
- [ ] Tests make no real network calls (except an intentional live check if re-run).

## Done-check

**This approved spec**

1. Open questions answered; Status is **Approved**; Decisions table complete. ✓
2. Spec-only PR merges to `main` with green required check.
3. Implementation waits for a separate branch / PR.

**After implementation (later)**

1. Branch preview at desktop and phone width looks like one calm composition over the Öresund picture — fog/night toggle works; the bridge scrolls away and the water carries on with no visible seam; no sunny flashbang.
2. Work and a case study still prove shipped tools within one scroll past the hero.
3. Green CI; merge via PR with required check — never bypass.

## Open questions

All resolved — see Decisions.

## Decisions

| Date | Decision |
| --- | --- |
| 2026-12-09 | Visual calm of direction 5 chosen; rename to **Daylight portfolio** (not “Malmö light”); personality in content, not chrome; spec before any redesign code. |
| 2026-12-09 | **Hero location:** quiet `· Malmö` suffix on the role line (`Systems developer student · Malmö`). Not drop city entirely; Malmö is not the brand — the H1 stays the name. |
| 2026-12-09 | **Atmosphere (v1, amended, Jonathan: his two pictures, “light version is in morning (dim) and night is the darkmode”):** Öresund Bridge pictures — fog = light, night = dark — with Fog/Night toggle. Not a sunny flashbang. |
| 2026-12-09 | **Atmosphere (amended again, Jonathan):** the bridge scrolls up and away with the page; the water extends seamlessly behind the rest of the page in both themes. Nothing fixed, no parallax (smooth on phones, nothing to switch off for reduced motion). Full-size pictures, not 1100 px stills. |
| 2026-12-09 | **Header chrome:** JJ mark only (no duplicate name); email + theme toggle on the right. |
| 2026-12-09 | **Status badge:** drop the green-ping “Open to junior…” badge from the first viewport. Openness stays in contact (or a quiet non-hero line). |
| 2026-12-09 | **Work card chrome (v1 default):** keep drop-open cases; media-first faces as a follow-on. |
| 2026-12-09 | **Cards (Jonathan):** remove the mouse-following light completely; restyle the cards as glass that fits the water in both themes. |
| 2026-12-09 | **Opening a case (Jonathan):** opening JobAgent pushed it under Jumps and felt jumpy. The case now opens as a panel under the row and the faces stay put. |
| 2026-12-09 | **Fonts (v1 default):** keep Geist; revisit expressive pairing only if the preview still feels product-generic. |
| 2026-12-17 | **Opening words (Jonathan):** no route line from Kopparberg to Malmö at the bottom. The words under the name change with the scroll instead, replacing the fixed role line and sentence; the name and the link stay still. Easy to change in one file, `src/data/opening.ts`. |
| 2026-12-09 | Spec marked **Approved**. Visual redesign is a later PR — not started in the spec landing. |
| 2026-12-24 | Spec marked **Done**. The redesign went live with PR #9 on 2026-12-09 and the scrolling opening with PR #11 on 2026-12-19. The criteria above were not ticked one by one. |
