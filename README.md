# jonathanjansson.dev

My personal site, served by Cloudflare Pages at https://jonathanjansson.dev.
Plain HTML, CSS and a little JS. No build step.

## Add a project

Add one line to `projects.js`:

```js
{ name: "Name", description: "One sentence.", url: "https://x.jonathanjansson.dev", access: "private" },
```

`access` is `"public"` or `"private"`. Private tools live on subdomains behind
Cloudflare Access (login required). The root domain stays public: never put it
behind Access, and never publish personal data from private tools here.

## Preview locally

```
npx serve .
```

## Deploy

Pushing to `main` deploys to Cloudflare Pages.
