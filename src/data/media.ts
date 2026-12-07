// Screenshots and clips, found by file name so adding one is a file drop:
//   src/assets/work/<project id>.png          the project's screenshot
//   src/assets/work/<clip>-poster.png         first frame of a clip
//   public/media/<clip>.mp4 and <clip>.webm   the encoded clip (README: "Add a clip")
// A project without a screenshot keeps its colour gradient.
import type { ImageMetadata } from "astro";
import { existsSync } from "node:fs";

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/work/*.{png,jpg,jpeg,webp}", {
  eager: true,
});

const byName: Record<string, ImageMetadata> = {};
for (const [path, mod] of Object.entries(files)) {
  const name = path.split("/").pop()!.replace(/\.[^.]+$/, "");
  byName[name] = mod.default;
}

/** The screenshot for a project, or undefined. Fails the build when a
 *  screenshot has no alt text, so no image ships without one. */
export function shotFor(p: { id: string; alt?: string }): ImageMetadata | undefined {
  const shot = byName[p.id];
  if (shot && !p.alt?.trim()) {
    throw new Error(`src/assets/work/${p.id} has no alt text: add \`alt\` to "${p.id}" in src/data/projects.ts`);
  }
  return shot;
}

export interface ClipFiles {
  poster: ImageMetadata;
  mp4: string;
  webm?: string;
}

/** A clip's poster and video URLs, or undefined until both poster and MP4 exist. */
export function clipFor(name: string): ClipFiles | undefined {
  const poster = byName[`${name}-poster`];
  if (!poster || !existsSync(`public/media/${name}.mp4`)) return undefined;
  return {
    poster,
    mp4: `/media/${name}.mp4`,
    webm: existsSync(`public/media/${name}.webm`) ? `/media/${name}.webm` : undefined,
  };
}
