# [jonathanjansson.dev](https://jonathanjansson.dev)

I'm Jonathan Jansson, a systems developer based in Malmö, Sweden. This is the source for my personal portfolio.

I wanted the site to tell a little of my story before showing my work. As you scroll, the view moves from the forests around Kopparberg, where I grew up, across the lakes to the Öresund Bridge in Malmö.

## Featured projects

Each project opens as a case study on the same page. You can also link directly to it.

- [Jumps](https://jonathanjansson.dev/#jumps) started as a way for my friends and me to count our jumps in World of Warcraft. The addon now syncs a leaderboard between players without a server.
- [JobAgent](https://jonathanjansson.dev/#jobagent) is a Java application that checks new job ads against my profile each morning and emails me the closest matches.
- [Wander](https://jonathanjansson.dev/#wander) is my food and training app. It reads the macros from a picture of my food, plans the week with a grocery list and keeps track of my sessions.

## How the site works

Astro builds the site into static HTML. I write the case studies in MDX and use TypeScript for the scrolling introduction, theme switcher and project navigation. The site supports light and dark themes and respects the reduced motion setting on your device.

| File or directory | What it contains |
| --- | --- |
| [src/pages/index.astro](src/pages/index.astro) | Homepage layout |
| [src/data/opening.ts](src/data/opening.ts) | The three opening scenes and when their text appears |
| [src/data/projects.ts](src/data/projects.ts) | Project summaries, technologies and display order |
| [src/data/cv.ts](src/data/cv.ts) | Shared CV content, work history and current studies |
| [src/content/cases/](src/content/cases/) | Full case studies |
| [tests/](tests/) | Browser and unit tests |

## Updating the CV

Edit `src/data/cv.ts` once for both the interactive page and the download. For a new internship, mark the old entry as `previous`, update its end date and put the new `current` entry first. The homepage uses the short `text`. Both CVs use `detail` when supplied and fall back to `text`. Contact details come from `src/data/site.ts`.

Open `/cv/` locally and use Download PDF to review the two pages. Astro generates `/cv/jonathan-jansson-cv.pdf` on demand in development and as a static file during the build. Keep that path clear in `public/`. If the content no longer fits two A4 pages the build reports which page needs shortening.

## Run locally

With Node.js 24 installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. To preview the production version, run `npm run build` followed by `npm run preview`.

## Testing and deployment

Install Chromium once with `npx playwright install chromium`. The checks run against the built site, so build it first.

```sh
npm run build
npm run check
npm test
```

The build checks enforce the content security policy and file size limits. Playwright tests keyboard navigation, project links and responsive layouts on desktop and phone viewports. Accessibility checks use axe.

[GitHub Actions](.github/workflows/site.yml) also runs Lighthouse before deploying to Cloudflare Pages. Branches get preview deployments, and changes merged into `main` go live once the checks pass.
