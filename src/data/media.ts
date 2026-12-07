// Screenshots and clips for the case studies, found by file name:
//   src/assets/work/<name>.png                a screenshot, shown with <CaseShot name="<name>">
//   src/assets/work/<clip>-poster.png         first frame of a clip
//   public/media/<clip>.mp4 (and .webm)       the encoded clip (README: "Add a clip")
// Pictures only appear inside an opened case study, never on the closed cards.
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

/** A screenshot by file name (without extension). Fails the build when it
 *  is missing, so a typo never ships an empty figure. */
export function imageFor(name: string): ImageMetadata {
  const img = byName[name];
  if (!img) throw new Error(`No screenshot src/assets/work/${name}.png (or .jpg/.webp)`);
  return img;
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
