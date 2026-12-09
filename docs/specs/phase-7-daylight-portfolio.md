# Phase 7: Daylight portfolio

Status: Draft
Plan reference: Portfolio redesign — calm daylight chrome (chosen from design direction 5; renamed).
Builds on: [phase 2](phase-2-astro-foundation.md) (site shell, CSP, fonts), [phase 4](phase-4-case-studies.md)
(cases inside cards), [phase 5](phase-5-proof.md) (tests, axe, budgets), [phase 6](phase-6-launch.md) (live site).

## Goal

The site reads as a calm personal portfolio in cool northern daylight — a person who builds tools —
not as a dark SaaS landing page and not as JobAgent product chrome. Personality and flair live in
project and case content; the site shell stays quiet. Geography stays factual (Malmö / Lund / remote
where true today) without branding the concept or hero as a Malmö product.

## Direction name

**Recommended: Daylight portfolio**

| Name | Why |
| --- | --- |
| **Daylight portfolio** (pick this) | Names the chrome feel, not a city. Portable if Jonathan looks for work outside Malmö. Matches the calm / not-crazy brief. |
| Northern light | More atmospheric; still portable. Slightly easier to confuse with aurora branding. |
| Harbor calm | Evokes the mock atmosphere; risks locking mood to a harbor photo forever. |

### Rename rationale (portable beyond Malmö)

Direction 5 was brainstormed as “Malmö light / place-rooted.” Zivv chose that visual calm, with an
explicit rename: he will likely look for work outside Malmö, so the concept must not be branded
“Malmö light” and the hero must not treat Malmö-as-identity as the product. Keep Malmö (and Lund /
remote) as factual location copy where it is true today — About, experience, contact — without
making geography the direction name or the hero’s brand signal.

## Scope

This phase is the **written design approval**. No visual implementation until Jonathan / Zivv
approve this spec (and answer the open questions). Implementation is a later PR against the
approved decisions.

**In scope (this document)**
- Name the direction and lock the calm / daylight personality for the chrome.
- Define first-viewport IA, palette and type intent, work-section role, contact, About place rules.
- Explicit non-goals and anti-patterns (no JobAgent chrome, no esports guild hero, no purple SaaS).
- Acceptance criteria for a future implementation PR (testable once built).
- Open questions with proposed defaults.

**Out of scope** (later or never)
- Shipping CSS / markup / media for the redesign in this PR (spec only).
- Rewriting case study bodies or adding new clips (existing proof stays; media-first card faces can be a follow-on).
- Changing JobAgent from “personal tool” framing, or showing real JobAgent data.
- A Swedish locale, blog, multi-page work routes, dark/light theme toggle.
- Direction 3 (one hero case) or 7 (guild maker) as the primary chrome — guild texture stays in About / Jumps content only.
- Recreating JobAgent UI metaphors anywhere in the portfolio shell.

## Design

### Personality

- **Chrome:** calm, quiet, high-key daylight. Few controls; typography and atmosphere do the work.
- **Content:** personality, guild origin, tools-for-myself honesty, and proof live in cases and About —
  not in badges, glow, or marketing dual-CTA chrome.
- **Anti-confusion:** a hiring manager should never mistake the site for a job-matching product or a
  generic AI-tool marketing page.

### Visual direction (intent for implementation)

Grounded in the Daylight portfolio mock (formerly labeled Malmö light): cool northern light, soft
sky / water atmosphere, name as the hero brand signal, one short supporting line, one CTA.

| Token intent | Direction | Avoid |
| --- | --- | --- |
| Background | High-key mist blues / pale greys; optional full-bleed daylight / harbor atmosphere image as the plane behind the hero | Flat product-dark `#07080a`; purple-indigo SaaS gradients; warm cream + terracotta cliché |
| Ink | Deep charcoal / navy for primary text | Soft grey on light that fails contrast |
| Accent | Minimal; underline / text link for the single CTA | Glow orbs, neon, rounded-full status pills as hero ornaments |
| Type | Expressive self-hosted pairing (keep CSP: site-only fonts). Name reads as brand; display weight for the H1 name | Default Inter / Roboto / system stacks; slogan-sized H1 that overpowers the name |
| Motion | 2–3 quiet entrances (e.g. hero fade/rise, CTA underline); respect `prefers-reduced-motion` | Constant badge ping, heavy scroll theatre |

**Hero composition (first viewport — one job)**

Brand-first, left- or naturally aligned (not centered SaaS stack). Budget:

1. Header: name (and existing nav / email or contact affordance as today or quieter).
2. **H1 = brand:** Jonathan Jansson (not a product tagline as the biggest text).
3. One short role / context line (see open question 1 for location wording).
4. One supporting sentence (keep the maker line: “Most of what I build started as something I needed myself.” unless copy round changes it).
5. One primary CTA → work (`#work` or equivalent).
6. Optional dominant atmosphere image as full-bleed background behind that text — not an inset card.

Do **not** put in the first viewport: featured project cards, stats strips, dual competing CTAs,
status badge with ping, chip rows, or case media competing with the name.

### Hero IA vs today

| Today | Daylight portfolio |
| --- | --- |
| Centered dark hero; badge + slogan H1 + description + two buttons | Name as H1; quiet role line; one sentence; one CTA; daylight atmosphere |
| Work grid immediately fights for equal attention after a short hero | Work starts clearly below the first viewport; still proof-heavy once you scroll |
| `theme-color` / OG night look | Update meta theme and `og.png` with the daylight system when implementing |

### Work section (secondary chrome, proof-heavy content)

- Remains the proof surface: featured cases (problem → built → proved → ships), facts with sources,
  screenshots/clips inside open cases, torch / drop-open patterns can stay if they still fit the
  quieter shell (open question 2).
- Closed faces should not look like product dashboard tiles; prefer calm surfaces — media-first
  faces are allowed as a follow-on, not required to approve this direction.
- AI-Powered-Test-Engineer stays a small part of the site.
- JobAgent stays a personal-tool case with **made-up data only**; never portfolio chrome that
  resembles match scores, inbox lists, or app sidebars.

### About and place

- About may keep student-in-Malmö and guild origin texture (Jonathan’s words; draft remains until he rewrites).
- Place is factual biography, not brand: do not title sections “Malmö” or use city as a logo lockup.
- Experience timeline already names Jensen YH, Malmö — fine as fact.

### Contact

- One clear ask at the end (existing “Give me an idea.” tone is fine).
- Keep “Malmö, Lund or remote” (or approved variant) as availability — portable, not city-branded.
- Alias `hello@jonathanjansson.dev`, public CV PDF, LinkedIn / GitHub / CurseForge only — no private email, phone, or address.

### Files an implementation would touch (map only — not this PR)

| File | New or changed | Purpose |
| --- | --- | --- |
| `src/styles/global.css`, `home.css`, maybe `art.css` | Changed | Daylight tokens; hero layout; quieter chrome |
| `src/pages/index.astro` | Changed | Hero markup IA; drop badge / dual CTA if approved |
| `src/layouts/Base.astro` | Changed | `theme-color`; optional atmosphere markup; remove night glow if unused |
| `src/data/site.ts` | Changed | Title / description / status copy for daylight framing |
| `src/styles/fonts.css` | Changed if needed | Self-hosted display / body pairing under CSP |
| `public/` atmosphere asset (if used) | New | Optimized full-bleed hero plane; privacy-checked |
| `scripts/make-icons.mjs`, `public/og.png`, icons | Changed | Daylight link preview and mark |
| `tests/*` | Changed as needed | Selectors / a11y / meta expectations for new hero |
| `README.md` | Changed lightly | Note the daylight direction if setup text mentions the night look |

### Accessibility and CSP

- Contrast: body and H1 text on atmosphere must meet WCAG AA; if the photo is busy, use a soft scrim — not illegible light-grey ink.
- Focus rings stay visible on light surfaces.
- `prefers-reduced-motion`: no required motion; clips stay paused as today.
- CSP in `public/_headers` unchanged in spirit: no inline scripts/styles; fonts and images from this site only; Cloudflare Web Analytics only as outside host. Atmosphere images are self-hosted.
- axe suite and Lighthouse budgets must still pass after implementation.

### What not to do

- Do not brand the direction or UI copy as “Malmö light.”
- Do not ship JobAgent product chrome (scores, dense tables, filter chips as primary UI, app shell).
- Do not make the hero an esports / neon guild landing (guild story belongs in About / Jumps).
- Do not default to purple SaaS, cream-terracotta editorial cliché, or a broadsheet dense-columns look.
- Do not put cards, stats, or dual CTAs in the first viewport.
- Do not publish private JobAgent `private/` / `data/` content or real personal contacts beyond the approved public set in CLAUDE.md.

## Acceptance criteria

For the **implementation** PR (after this spec is Approved). Each is testable.

- [ ] **AC1** First viewport shows Jonathan’s name as the dominant brand text, one short supporting sentence, and a single primary CTA to work — no status-ping badge and no dual equal CTAs. *Check:* desktop and phone preview; *Test:* keyboard / links still reach `#work`.
- [ ] **AC2** Palette and type match the daylight tokens in Decisions (cool high-key light, deep ink, self-hosted fonts). No purple-indigo marketing gradient as the hero plane. *Check:* visual review on branch preview.
- [ ] **AC3** Location is not the product name: no “Malmö light” labeling in UI; Malmö / Lund / remote appear only as factual About / contact / experience copy per Decisions. *Check:* grep / copy review.
- [ ] **AC4** Work section below the fold remains proof-heavy: featured cases open with four sections and sourced facts; JobAgent screenshots stay made-up data only. *Test:* `cases.spec`, `facts` rules; privacy check on media.
- [ ] **AC5** Contact still exposes only the public alias, CV, and approved links; availability line covers Malmö, Lund or remote (or the approved wording). *Test:* `email.spec`.
- [ ] **AC6** `npm run build`, `npm run check`, `npm test` pass; axe clean on home and open cases; reduced motion respected. *Test:* CI “Build, check, deploy”.
- [ ] **AC7** Link preview (`og.png`) and `theme-color` match the daylight system. *Test:* `meta.spec`; *Check:* LinkedIn draft card.

Always (from CLAUDE.md):
- [ ] No secrets and no personal data beyond the approved public set.
- [ ] Tests make no real network calls (except an intentional live check if re-run).

## Done-check

**This draft (spec PR)**

1. Jonathan / Zivv read this file and answer the open questions (or accept defaults).
2. Status moves to **Approved**; Decisions table filled.
3. Only then: a separate implementation branch / PR.

**After implementation (later)**

1. Branch preview at desktop and phone width looks like one calm composition in the first viewport.
2. Work and a case study still prove shipped tools within one scroll past the hero.
3. Green CI; merge via PR with required check — never bypass.

## Open questions

Each with a proposed default. Resolved ones move to Decisions.

- [ ] **1. Location line in the hero.** How to word role / place without a Malmö-branded hero?
  - *Default:* Hero subline = `Systems developer student` **without** a city, or with a soft portable form such as `Systems developer student · Sweden` / `· Öresund` only if Jonathan wants a place hint. Keep **Malmö** in About and **Malmö, Lund or remote** in contact. Tab title drops “in Malmö” or becomes “Jonathan Jansson · Systems developer student”.
  - Alternatives: keep `· Malmö` as a quiet factual suffix (not the direction name); or `Open to junior roles · Malmö, Lund or remote` as the single context line.
- [ ] **2. Atmosphere image.** Use a full-bleed daylight / harbor (or abstract northern-light) photo behind the hero, or palette + typography only?
  - *Default:* full-bleed atmosphere if a rights-clear, privacy-clean asset is available; otherwise soft gradient / sky wash with the same tokens — no fake stock that implies a false employer or private location detail.
- [ ] **3. Work card chrome.** Keep pointer torch + gradient art faces for now, or require calmer / media-first faces in the same implementation PR?
  - *Default:* keep interaction patterns (torch, drop-open cases) in v1 of daylight; quiet the surrounding page chrome first. Media-first faces as a follow-on PR.
- [ ] **4. Status badge.** Remove the green-ping “Open to junior…” badge from the hero entirely?
  - *Default:* remove from hero; openness stays in contact (and optionally a quiet header or About line), so the first viewport stays one composition.
- [ ] **5. Fonts.** Keep Geist, or pick a new self-hosted display + body pair for daylight?
  - *Default:* keep Geist for the first implementation pass (faster, CSP-safe); revisit expressive pairing only if the preview still feels product-generic.

## Decisions

| Date | Decision |
| --- | --- |
| 2026-12-09 | Visual calm of direction 5 chosen; rename to **Daylight portfolio** (not “Malmö light”); personality in content, not chrome; spec before any redesign code. |
