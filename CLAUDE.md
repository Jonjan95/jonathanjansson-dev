# jonathanjansson.dev

Jonathan's personal site and portfolio, live at https://jonathanjansson.dev. Astro builds it
to static files; GitHub Actions checks and deploys it to Cloudflare Pages. `README.md` has
the details: how to run it, the tests, where things live, how to add a card, case study,
screenshot or clip. Read it before changing anything.

## Rules

- **`main` is live.** Every push to `main` deploys the site, and `main` is protected: no
  direct pushes, only pull requests with a green "Build, check, deploy" check.
- **How a change ships:** work on a branch (pushing a branch is fine, it deploys a preview
  at `https://<branch>.jonathanjansson-dev.pages.dev`). Open a PR to `main` and queue it
  with `gh pr merge <n> --auto --merge`: GitHub merges it once the check passes, so no one
  waits on CI. Then tell Jonathan what went live. Never bypass the check (no admin merge,
  no turning protection or the required check off).
- **Specs first for bigger work.** A new phase or feature gets a spec in `docs/specs/`
  (`/new-spec`), and no code until Jonathan approves it. Text changes and small fixes
  don't need one.
- **Personal data.** Only what is on the site now and approved: his name, "Malmö, Sweden",
  the `hello@jonathanjansson.dev` alias, GitHub, LinkedIn, CurseForge and the public CV
  PDF (`public/cv/`, no phone or address). Never his private email, phone, address or
  employers' internals.
- **Private tools stay private.** Nothing from JobAgent's `private/` or `data/` folders
  ever goes on the site: no real job ads, matches, letters, CV versions or contacts.
  JobAgent is shown with made-up data only. Private repos (JobAgent, Riffle, NogSkeleton)
  are described in general terms and never linked.
- **AI-Powered-Test-Engineer** stays a small part of the site.
- **Nothing inline.** The CSP in `public/_headers` allows only this site plus Cloudflare
  Web Analytics. No inline scripts or styles; `npm run check` catches these.
- **Commits** carry no Claude attribution and no Co-Authored-By line.

## Checking a change

```
npm run build
npm run check
npm test
```

All must pass before a PR. For visual changes also look at the branch preview at desktop
and phone width. Run the `reviewer` agent on bigger diffs.

## Privacy guard

`.claude/hooks/guard-privacy.ps1` runs before every Bash/PowerShell call. It blocks
`git commit` and `git push` when the changes or the command contain:

- an email address other than `@jonathanjansson.dev` or a `noreply` address,
- a phone number,
- a term from `.claude/private-terms.txt`,
- a path into JobAgent's `private/` or `data/` folders (in the command).

`private-terms.txt` holds Jonathan's real details, one term per line, `#` for comments.
It is gitignored and must never be committed. The guard reads it from this checkout or
from the main checkout, so worktrees share one list. Without a list it blocks every commit.
