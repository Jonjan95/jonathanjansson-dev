// Every browser test fails on a console error or an uncaught exception, which
// includes anything the Content Security Policy blocks.
import { test as base, expect } from "@playwright/test";

export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("console", (m) => {
        if (m.type() !== "error") return;
        // A 404 page is meant to answer 404; the browser logs that as an error.
        if (/status of 404/.test(m.text())) return;
        // Cloudflare Web Analytics (added by Pages on deployed sites) may refuse
        // a report from a host it isn't set up for, such as a preview URL. That
        // is Cloudflare's side; a CSP block of the beacon still fails the test.
        const rum = /cloudflareinsights\.com\/cdn-cgi\/rum/;
        if (!/Content Security Policy/i.test(m.text()) && (rum.test(m.text()) || rum.test(m.location().url))) return;
        errors.push(m.text());
      });
      page.on("pageerror", (e) => errors.push(e.message));
      await use(errors);
      expect(errors, "console errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const CASES = ["jumps", "aitest", "jobagent"] as const;

/** Media files Astro builds for case pictures and clips. */
export const CASE_MEDIA = /\/_astro\/.+\.(avif|webp|jpe?g|png)$|\/media\/.+\.(mp4|webm)$/;
