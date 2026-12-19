// @ts-check
import { defineConfig } from "astro/config";
import storyEditor from "./scripts/story-editor.mjs";
import mdx from "@astrojs/mdx";

// Static site. Nothing may be inlined: the CSP in public/_headers allows
// scripts and styles from 'self' only, with no 'unsafe-inline'.
export default defineConfig({
  site: "https://jonathanjansson.dev",
  output: "static",
  trailingSlash: "always",
  // Case studies are MDX: Markdown that can place a screenshot or clip.
  integrations: [mdx()],
  build: {
    format: "directory",
    inlineStylesheets: "never",
  },
  vite: {
    plugins: [storyEditor],
    build: {
      // 0 = never inline scripts or assets as data: URLs or inline code.
      assetsInlineLimit: 0,
    },
  },
});
