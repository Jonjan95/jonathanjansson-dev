// Case studies: one MDX file per project in src/content/cases/, named after
// the project id in src/data/projects.ts. A project with a file gets a card
// that opens into its case study. The build fails on a missing or misspelled
// frontmatter field and names the file.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const cases = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "./src/content/cases" }),
  schema: z
    .object({
      /** One sentence under the card: what it is and why it matters. */
      lede: z.string().min(1),
      /** Optional clip at the top, from src/assets/work + public/media. */
      media: z.object({ clip: z.string().min(1), label: z.string().min(1) }).strict().optional(),
      shots: z.array(z.object({
        name: z.string().min(1),
        darkName: z.string().min(1).optional(),
        caption: z.string(),
        alt: z.string().min(1),
      }).strict()).default([]),
      /** The facts panel. A number needs a `source`: repo, file or command, and commit. Not shown on the page. */
      facts: z
        .array(z.object({ label: z.string().min(1), value: z.string().min(1), source: z.string().min(1).optional() }).strict())
        .min(1),
      links: z.array(z.object({ label: z.string().min(1), href: z.string().url() }).strict()).default([]),
    })
    .strict(),
});

export const collections = { cases };
