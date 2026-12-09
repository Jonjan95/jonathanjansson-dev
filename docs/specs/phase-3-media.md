# Phase 3: Media

Status: Done
Plan reference: "jonathanjansson.dev Release Plan" artifact, phase 3 "Media" (called "spec 2" there).
Builds on: [phase 2](phase-2-astro-foundation.md) (one-page site, three featured cards, project rows,
case studies that drop open inside their card).

## Goal

Every project on the home page shows a real picture of the thing itself instead of only a colour
gradient, and the Jumps case study shows the addon in use. The page still loads fast on a phone, and
nothing private is in any image.

## Scope

**In scope**
- Screenshots for the six projects: Jumps, AI-Powered Test Engineer, JobAgent, Riffle, IdleGame, the
  WoW addons.
- One short muted loop for the Jumps case study (a jump duel), replacing the "Screenshot or short clip"
  placeholder.
- Build-time image pipeline: AVIF and WebP in phone and desktop sizes, with width and height set so
  nothing jumps while loading.
- Where the images sit on featured cards and project rows, and how they look in the layout from phase 2.
- A privacy pass on every image and clip before it is committed.
- Fallback: a project without media keeps its gradient exactly as today, so media can land one project
  at a time.

**Out of scope** (later phases)
- Case study text, and the JobAgent and AI Test Engineer case studies: phase 4. Their cards get images
  now; their case media comes with phase 4.
- Lighthouse budgets and automated performance checks in CI: phase 5. This phase checks by hand.
- Link preview images (`og:image`) and the favicon set: phase 6.
- A photo of Jonathan: still optional, decided later.
- Any change to the layout beyond fitting the images in.

## Design

### What Jonathan provides

| Project | What | Note |
| --- | --- | --- |
| Jumps | Leaderboard screenshot; 5–8 s clip of a jump duel | In-game names: see open question 3 |
| AI-Powered Test Engineer | The app generating tests from a user story | Made-up story text |
| JobAgent | The main view with **made-up** data | Never a real ad, letter, company or the private folder |
| Riffle | A gameplay screenshot | |
| IdleGame | A gameplay screenshot | |
| WoW addons | One screenshot, e.g. Windfall or SealTracker in game | |

Screenshots as PNG, at least 1600 px wide, 16:10 or close (cropped at build time otherwise). Clip as
whatever the recorder gives (MP4 from Xbox Game Bar or OBS is fine).

### Where files live

| File | New or changed | Purpose |
| --- | --- | --- |
| `src/assets/work/<id>.png` | New | Source screenshot per project. Astro turns it into AVIF/WebP at build; the PNG itself is never served. |
| `public/media/jumps-duel.mp4`, `jumps-duel.webm` | New | The encoded clip (see Clips). Served as is. |
| `src/assets/work/jumps-duel-poster.png` | New | First frame of the clip, shown before it plays and with reduced motion. |
| `src/data/projects.ts` | Changed | Optional `image` (imported asset) and `alt` per project. No image means gradient, as now. |
| `src/components/ProjectCard.astro` | Changed | Renders the image in the card when set. |
| `src/components/ProjectRow.astro` | Changed | Renders a small thumbnail when set. |
| `src/components/Clip.astro` | New | `<video>` with poster, sources, no autoplay attribute. |
| `src/scripts/clips.ts` | New | Plays a clip while it is on screen, pauses it off screen; does nothing with reduced motion. |
| `src/components/cases/JumpsCase.astro` | Changed | Uses `Clip` instead of the placeholder box. |
| `src/styles/home.css`, `case.css` | Changed | Image placement, thumbnail, clip frame. |
| `scripts/check-dist.mjs` | Changed | Also fails on a served image over 300 KB or an `<img>` without width/height. |
| `README.md` | Changed | How to add a screenshot or clip. |

### Images

- Astro's built-in `<Picture>` from `astro:assets` (sharp is already installed with Astro): formats
  `avif` and `webp`, fallback `jpg`. No `layout` option, because the responsive layouts add inline
  styles that the CSP blocks; `npm run check` catches that if it slips in.
- Widths: card images 400, 640 and 960 px with `sizes` matching the 3-column grid and the one-column
  phone layout; row thumbnails 120 and 240 px; case media 700 and 1400 px.
- Featured card images load eagerly only for the first card on a phone; everything else is
  `loading="lazy"` and `decoding="async"`.
- Alt text describes what is in the picture ("The Jumps leaderboard with a weekly goal at 60 %"),
  written per image in `projects.ts`.
- CSP: `img-src 'self' data:` already covers it. Video falls under `default-src 'self'`. No header change.

### Placement (proposal, see open question 1)

- **Featured card:** a 16:10 image at the top of the face, inset 12 px with rounded corners, the card's
  gradient glowing behind and around it. The "Open case study" label and the big figure sit on top of
  the image's corner. The torch still lights the card. The card grows by about 110 px on a laptop.
- **Project row:** a 4:3 thumbnail, 96 px wide, left of the title from 600 px up. Hidden on narrow phones
  so rows stay short.
- **Open case:** the clip replaces the placeholder box in the same spot.

### Clips

- Encoded once, locally, and committed; the build does not touch video.
- MP4 (H.264, for every browser) plus WebM (VP9, smaller where supported), 720 px wide, no audio,
  5–8 s, target under 1.5 MB each.
- Encoding needs `ffmpeg`, which is not on this PC yet (see open question 4).
- `<video muted loop playsinline preload="none" poster=...>`: nothing downloads until it is on screen.
  The script starts it when visible and pauses it off screen. With reduced motion, or without
  JavaScript, it shows the poster with native controls, so it never plays by itself.

### Privacy pass

Before any media is committed, I open it and check for: real names other than Jonathan's, email
addresses, real job ads or letters, company names from the job search, file paths with the Windows user
name, and anything from JobAgent's private folder. Anything found is cropped, blurred, or the shot is
retaken. The result is noted per file in the Decisions table.

## Acceptance criteria

- [x] **AC1** *(changed, see Decisions)* Each of the six projects shows its screenshot (featured cards and rows) at 1440, 390 and
  320 px wide, with no sideways scroll. *Check:* screenshots at those widths.
- [x] **AC2** The built HTML serves AVIF with WebP and JPG fallbacks, each `<img>` has width, height and
  alt text, and no served image is over 300 KB. *Test:* `npm run build && npm run check`.
- [x] **AC3** Nothing inline: `npm run check` still passes (no `style=` from the image component).
  *Test:* `npm run check`.
- [x] **AC4** A project with no `image` looks exactly as it does today. *Check:* temporarily drop one
  image and compare.
- [x] **AC5** Phone load: on a 390 px viewport, the first screen downloads under 500 KB of images, and
  images below the fold only load when scrolled to. *Check:* network panel in the browser pane, cache
  disabled.
- [x] **AC6** The page does not shift as images load (width/height or aspect-ratio reserved).
  *Check:* reload on a throttled connection and watch the cards.
- [x] **AC7** The Jumps clip plays when opened and visible, pauses when scrolled away, downloads nothing
  before the case is opened, and with reduced motion shows the poster without playing.
  *Check:* browser pane with and without emulated reduced motion; network panel.
- [x] **AC8** Each clip file is under 1.5 MB and has no audio track. *Check:* file size and `ffprobe`.
- [x] **AC9** Every committed image and clip passed the privacy pass, noted in Decisions.
  *Check:* reviewer reads the notes and looks at the files.
- [x] **AC10** Preview link on Cloudflare shows the images and clip with the security headers unchanged.
  *Check:* open the branch preview, compare response headers with today's.

Always (from the coordinator's rules):
- [ ] No personal data from the private tools (JobAgent, CVs) in any committed file or image.
- [ ] Nothing pushed to `main`; commits without Claude attribution.

## Done-check

1. `npm run build && npm run check` passes.
2. Open the branch preview on your phone: every card has its picture, the page feels as fast as
   before, and opening Jumps plays the duel clip.
3. Turn on "reduce motion" in the phone's settings: the clip shows a still picture instead.

## Open questions

Each with a proposed default, so you can just say yes.

- [ ] **1. Image on the featured cards.** Default: a 16:10 image at the top of each card as described
  under Placement (cards grow about 110 px). Alternative: keep cards as they are and show images only
  in rows and open case studies.
- [ ] **2. Who takes the screenshots.** Default: you take them at the PC (the plan has this as yours);
  I crop, convert and place them. For AI Test Engineer, IdleGame and Riffle I can run them locally and
  capture the screenshots myself if you prefer, using made-up data.
- [ ] **3. Guild members' names in Jumps.** Default: shoot the leaderboard and duel with made-up or
  test names (or your own characters only), since other players' names are their data. Fallback: blur
  them.
- [ ] **4. ffmpeg for the clip.** Default: install it with `winget install Gyan.FFmpeg` (your OK needed,
  it changes the PC) and I encode the clip. Alternative: you export a small MP4 yourself and I only
  check its size.
- [ ] **5. Clips beyond Jumps.** Default: Jumps only in this phase; other clips come with their case
  studies in phase 4 if they help.

## Decisions

| Date | Decision |
| --- | --- |
| 2026-12-07 | Spec drafted. |
| 2026-12-07 | Approved by Jonathan with all five defaults: images on featured cards, he takes the screenshots, made-up or own names in Jumps shots, ffmpeg installed with winget, clip for Jumps only. |
| 2026-12-07 | Pipeline built and checked with throwaway test-pattern media (not committed): AVIF/WebP/JPG at 400/640/960 (cards) and 120/240 (rows), width/height on every `<img>`, CSP check clean. Without media the built page is identical to the previous commit apart from asset names (AC4). Clip plays on screen, pauses off screen, stays paused if the visitor paused it, and with reduced motion only shows its poster (AC7). Deviation from Design: the clip poster sits in `data-poster` and the script sets it near the screen, because a `poster` attribute downloads even inside a closed case; without JavaScript the clip shows controls but no poster. A screenshot without `alt` fails the build. Cards grow about 160 px on a laptop (477 px tall), not the estimated 110. AC1, AC5, AC6, AC8 to AC10 wait for the real media. |
| 2026-12-07 | Privacy pass, first batch. From the media drop folder (then `Pictures\portfolio`, now `C:\Users\Jonis\Documents\Dev\portfolio-media`): jumps1 (Overview) shows only Jonathan's own character, used as `src/assets/work/jumps.png` (cropped to 16:10). jumps2 (Leaderboard) shows eleven other players' character names: **not used**. jumps3 (Challenges) and jumps4 (Settings) are clean but not used yet. From the JumpCounter simulator replay (branch `claude/sim-replay-1ce601`): all names invented, message log holds only made-up IDs and realms; `duel-live.png` used as the clip poster, `duel.gif` encoded as the clip. |
| 2026-12-07 | Deviations, Jumps clip: the simulator replay instead of a game recording (it shows the testing story; the in-game look is on the card). It runs 22 s, not 5 to 8 s, to keep the duel from invite to result; 465 KB H.264, no audio. WebM dropped (it came out larger than the MP4). The clip is capped at its own 776 px width so it never upscales. Cards with a screenshot hide the big figure, which sat on top of the picture. |
| 2026-12-07 | Checked: phone first screen 29 KB of images, layout shift 0, no sideways scroll at 1440, 390 and 320 px; clip plays on screen at 1440 and 320. AC1 waits for AI Test Engineer, JobAgent, Riffle, IdleGame and the addons screenshots (they keep their gradient until then); AC9 per batch; AC10 after the push. |
| 2026-12-07 | AC10: preview (deploy of bca23e5) serves the clip as video/mp4 and images as AVIF with the immutable cache; CSP and other headers unchanged; `/#jumps` opens and plays the clip with no console errors. |
| 2026-12-07 | Jonathan: the card picture was pixelated and too big. Card images are now a 2:1 band (was 16:10), at quality 90, never upscaled, and the source is cropped to the part worth showing (Jumps: top-left of the Overview, 640 x 320) so it shows near its real size. Also corrected the Jumps origin: friends on both factions first, guild support after; card blurb matched. |
| 2026-12-07 | **Scope change (Jonathan):** no pictures on the closed cards or project rows; pictures only inside an opened case study. The card picture was also pixelated because the open card stretched a 640 px crop to ~1075 px. Now: `CaseShot` shows the full Overview (1124 px source) in the Jumps case under "What I built", never upscaled, AVIF/WebP at quality 90, loading only once the case is opened. Shot.astro, row thumbnails and the `alt` field on projects are gone. Nothing loads on the home page before a card is opened. Fixed the one-column case grid on phones (`minmax(0,1fr)`) so a wide picture cannot push the text past the screen. **AC1 now reads:** each project with a case study shows its pictures inside the case; projects without a case keep their gradient card. AI Test Engineer and JobAgent pictures therefore come with their case studies in phase 4; Riffle, IdleGame and the addons stay text rows. |
| 2026-12-07 | Jonathan: blur every player name, his own included, lightly enough that class colours still show; same in the clip. New `scripts/blur-regions.mjs` (ffmpeg gblur in RGB). Leaderboard (jumps2) added to the Jumps case under "What I built", with all twelve names, the header name and the "behind <name>" footer blurred. Overview header name blurred. Clip and poster re-made from the simulator duel with these rectangles at 775 px (poster x1.6, sigma 9): `110,57,78,18 465,57,84,18 206,96,88,18 570,96,76,18 47,304,332,58 402,304,332,58 78,474,158,200 508,474,246,200`. That covers the client headers, the duel window titles, the whole chat block (names sit at varying spots in it), the From/To columns and the payload column of the message log. Clip now 325 KB. |
| 2026-12-07 | Jonathan: the blur did not hide names well; use made-up names instead, and no blur on the clip (its names are invented). Clip and poster are back to the unblurred originals (commit bca23e5). In the leaderboard and Overview, every real name (Jonathan's included) is replaced by a made-up one, set in the game's own Friz Quadrata letters cut from text in the same screenshot (titles, ranks, names), recoloured in each row's class colour, on the same baseline, with the game's 1 px drop shadow; the old text and its shadow are painted over with the row's background. New names, top to bottom: Thalric, Morwenna, Bramwell, Jorvel (Jonathan), Saelith, Kestrel, Dorran, Liraelle, Garrick, Fenwick, Tobren, Wendolyn; header "Jorvel <Meteor>", footer "behind Bramwell". The tooling was one-off (sharp, in the session scratchpad); `scripts/blur-regions.mjs` removed. |
| 2026-12-07 | Jonathan: Forever names have two parts; use two-part made-up names of about the original lengths. Now: Thal Rook, Morwen Ashgrove, Bram Holt, Jaro Mell (Jonathan), Saela Dorn, Kestrel Whitmoor, Dorran Kell, Liraelle Fawkes, Garrick Ravenmoor, Fenwick Tarrow, Tob Rell, Wendolyn Ashby; header "Jaro Mell <Meteor>" (the header size only has capital J and M to build from), footer "behind Bram Holt". |
| 2026-12-07 | Phase done (Jonathan: "Perfect"). AC1 as changed: Jumps shows its pictures and clip inside its case; AI Test Engineer and JobAgent pictures move to phase 4 with their case studies; Riffle, IdleGame and the addons stay text rows. AC9: every committed picture passed the privacy pass (real names replaced). |
| 2026-12-09 | Jonathan: "Yes, use it". The duel clip is the simulator view again, now with the real game windows: two clients side by side, each showing JumpCounter's duel and main frames as recorded in the game client, plus the addon message log (JumpCounter branch `claude/sim-replay-1ce601`, `docs/media/replay/duel-real.mp4`). Replaces the in-game-only cut of 2026-12-08, which never shipped. 21 s at 776 x 700, no audio; MP4 505 KB, WebM 431 KB. The poster is a mid-duel frame (13 to 10, 0:18 left), not the first frame, so the reduced-motion still shows the duel underway. All names (Brannoc Vell, Seliwen Dawn) and message IDs are invented. |
