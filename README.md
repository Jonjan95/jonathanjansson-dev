# [jonathanjansson.dev](https://jonathanjansson.dev)

I'm Jonathan Jansson, a systems developer based in Malmö, Sweden. This is the source for my personal portfolio.

I wanted the site to tell a little of my story before showing my work. As you scroll, the view moves from the forests around Kopparberg, where I grew up, across the lakes to the Öresund Bridge in Malmö.

## Featured projects

Each project opens as a case study on the same page. You can also link directly to it.

- [Jumps](https://jonathanjansson.dev/#jumps) started as a way for my friends and me to count our jumps in World of Warcraft. The addon now syncs a leaderboard between players without a server.
- [JobAgent](https://jonathanjansson.dev/#jobagent) is a Java application that checks new job ads against my profile each morning and emails me the closest matches.
- [The Hub](https://jonathanjansson.dev/#hub) is the workflow I use to plan changes across projects, keep work separate with Git worktrees and review the results before shipping.

## How the site works

Astro builds the site into static HTML. I write the case studies in MDX and use TypeScript for the scrolling introduction, theme switcher and project navigation. The site supports light and dark themes and respects the reduced motion setting on your device.

| File or directory | What it contains |
| --- | --- |
| [src/pages/index.astro](src/pages/index.astro) | Homepage layout |
| [src/data/opening.ts](src/data/opening.ts) | The three opening scenes and when their text appears |
| [src/data/projects.ts](src/data/projects.ts) | Project summaries, technologies and display order |
| [src/content/cases/](src/content/cases/) | Full case studies |
| [tests/](tests/) | Browser and unit tests |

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
