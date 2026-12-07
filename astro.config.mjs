// @ts-check
import { defineConfig } from "astro/config";

// Static site. Nothing may be inlined: the CSP in public/_headers allows
// scripts and styles from 'self' only, with no 'unsafe-inline'.
export default defineConfig({
  site: "https://jonathanjansson.dev",
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory",
    inlineStylesheets: "never",
  },
  vite: {
    build: {
      // 0 = never inline scripts or assets as data: URLs or inline code.
      assetsInlineLimit: 0,
    },
  },
});
