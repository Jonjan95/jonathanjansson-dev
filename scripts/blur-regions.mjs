// Lightly blurs rectangles in an image or video, e.g. player names in a
// screenshot: the text can't be read, but its colour (the class colour in
// WoW) still shows. Needs ffmpeg on PATH or in FFMPEG.
//
//   node scripts/blur-regions.mjs <in> <out> <x,y,w,h> [<x,y,w,h> ...] [--sigma 5] [--from 0 --to 9.5]
//
// Rectangles are in the input's pixels. --from/--to (seconds) limit the blur to
// part of a video; give them after a rectangle to apply to that rectangle only.
// For a video the output is H.264 MP4 without audio, ready for public/media/.
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
if (args.length < 3) {
  console.error("Usage: node scripts/blur-regions.mjs <in> <out> <x,y,w,h> ... [--sigma 5] [--from s --to s]");
  process.exit(1);
}
const [input, output, ...rest] = args;

let sigma = 5;
const rects = [];
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (a === "--sigma") sigma = Number(rest[++i]);
  else if (a === "--from") rects.at(-1).from = Number(rest[++i]);
  else if (a === "--to") rects.at(-1).to = Number(rest[++i]);
  else {
    const [x, y, w, h] = a.split(",").map(Number);
    if ([x, y, w, h].some((n) => !Number.isFinite(n))) throw new Error(`Bad rectangle: ${a}`);
    rects.push({ x, y, w, h });
  }
}

// One crop → blur → overlay step per rectangle, chained.
const steps = [];
let last = "0:v";
rects.forEach((r, i) => {
  const when =
    r.from !== undefined || r.to !== undefined
      ? `:enable='between(t,${r.from ?? 0},${r.to ?? 1e9})'`
      : "";
  steps.push(`[${last}]${i === 0 ? "format=gbrp," : ""}split[b${i}][c${i}]`);
  steps.push(`[c${i}]crop=${r.w}:${r.h}:${r.x}:${r.y},gblur=sigma=${sigma}[g${i}]`);
  steps.push(`[b${i}][g${i}]overlay=${r.x}:${r.y}:format=gbrp${when}[o${i}]`);
  last = `o${i}`;
});

const video = /\.(mp4|webm|gif|mov|mkv)$/i.test(input) && /\.mp4$/i.test(output);
const ffArgs = ["-v", "error", "-y", "-i", input, "-filter_complex", steps.join(";"), "-map", `[${last}]`];
if (video) {
  ffArgs.push("-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-preset", "slow", "-tune", "animation", "-movflags", "+faststart");
} else {
  ffArgs.push("-frames:v", "1");
}
ffArgs.push(output);

const ff = process.env.FFMPEG || "ffmpeg";
const run = spawnSync(ff, ffArgs, { stdio: "inherit" });
if (run.error) {
  console.error(`Could not run ${ff}: ${run.error.message}. Set FFMPEG to the ffmpeg path.`);
  process.exit(1);
}
process.exit(run.status ?? 1);
