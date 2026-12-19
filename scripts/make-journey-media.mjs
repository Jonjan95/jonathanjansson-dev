// Makes the pictures for the home page opening, as a clear day and as night,
// as AVIF in several sizes (see styles/media.css) and one webp for old browsers:
//   forest, lakes    Jonathan's own photos from Kopparberg
// The originals stay outside the repo (the drone photos hold GPS positions).
// Only pixels are carried over, and the script fails if a file has metadata.
// Run: node scripts/make-journey-media.mjs "<folder with his photos>"
import { mkdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const [folder] = process.argv.slice(2);
if (!folder) throw new Error("Pass the folder with the Kopparberg photos.");
const media = "public/media", out = `${media}/journey`;
await mkdir(out, { recursive: true });

const PHONE_KB = 86; // the page weighs at most 600 KB on a phone, and 3x phones load larger landscapes

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const luma = (r, g, b) => (r * 0.3 + g * 0.59 + b * 0.11) / 255;

/** Writes a picture, at the given quality or the best that stays under maxKB. */
async function write(img, path, width, quality, maxKB = 298, soften = 0) {
  let big = await img.resize({ width }).png({ compressionLevel: 1 }).toBuffer();
  if (soften) big = await sharp(big).blur(soften).png({ compressionLevel: 1 }).toBuffer();
  const avif = path.endsWith(".avif");
  let file;
  for (; ; quality -= 3) {
    // 10 bits keep the dark skies free of bands; 4:4:4 keeps lamps and cables clean.
    file = await (avif ? sharp(big).avif({ quality, effort: 5, bitdepth: 10, chromaSubsampling: "4:4:4" }) : sharp(big).webp({ quality, effort: 6, smartSubsample: true })).toBuffer();
    if (file.length <= maxKB * 1024 || quality < 30) break;
  }
  await writeFile(path, file);
  const m = await sharp(path).metadata();
  if (m.exif || m.xmp || m.iptc) throw new Error(`${path} carries metadata`);
  console.log(path.replace("public/media/", ""), `${m.width}x${m.height}`, `q${quality}`, `${Math.round(file.length / 1024)} KB`);
}

/** Every size of one picture: [name, width, quality, maxKB], plus a webp for old browsers. */
async function writeSizes(make, base, sizes, old, soften) {
  for (const [name, width, quality, cap] of sizes) await write(make(), `${base}-${name}.avif`, width, quality, cap, soften);
  await write(make(), `${base}${old[0]}.webp`, old[1], 80, old[2], soften);
}

// ---------- Grades ----------
const grades = {
  // Natural colours, a little lighter, with summer haze towards the horizon.
  day: { haze: [214, 231, 244], sky: [0.12, 0.34], land: [0.36, 0] },
  // Day for night: highlights pulled far down, everything towards blue.
  night: { lo: [4, 9, 17], hi: [74, 104, 146], gamma: 2.1, land_gamma: 1.35, keep: 0.05, haze: [22, 37, 61], sky: [0.42, 0.6], land: [0.62, 0.02] },
};

function grade(name, g, data, W, H, horizon) {
  const px = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const haze = v < horizon ? mix(g.sky[0], g.sky[1], ease(v / horizon)) : mix(g.land[0], g.land[1], ease((v - horizon) / 0.3) ** 0.6);
    const gamma = name === "night" ? mix(g.gamma, g.land_gamma, ease((v - horizon) / 0.12)) : 1;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      const l = luma(data[i], data[i + 1], data[i + 2]);
      const t = l ** gamma;
      for (let c = 0; c < 3; c++) {
        const s = data[i + c];
        const graded = name === "night" ? mix(g.lo[c], g.hi[c], t) + (s - l * 255) * g.keep : 255 * (s / 255) ** 0.86;
        px[i + c] = clamp(mix(graded, g.haze[c], haze), 0, 255);
      }
    }
  }
  return px;
}

// ---------- Forest and lakes ----------
const lakesNight = { hi: [104, 140, 188], gamma: 1.7, land_gamma: 1.05, sky: [0.4, 0.45], land: [0.3, 0] };
const photos = [
  { name: "forest", file: "org_fb3d249dcf0091a1_1592658244000.jpg", W: 4000, H: 3000, horizon: 0.515, phone: [0.45, 1], phoneW: [1300, 2000] },
  { name: "lakes", file: "20160506_184012.jpg", W: 4400, H: 2475, horizon: 0.535, phone: [0.2, 0.7], phoneW: [1500, 2200], night: lakesNight },
];
for (const p of photos) {
  const data = await sharp(join(folder, p.file)).rotate().resize(p.W, p.H).removeAlpha().raw().toBuffer();
  for (const [name, g] of Object.entries(grades)) {
    const px = grade(name, { ...g, ...p[name] }, data, p.W, p.H, p.horizon);
    const wide = () => sharp(px, { raw: { width: p.W, height: p.H, channels: 3 } });
    const [from, to] = p.phone.map((v) => Math.round(v * p.W));
    const part = () => wide().extract({ left: from, top: 0, width: to - from, height: p.H });
    const base = `${out}/${p.name}-${name}`;
    await writeSizes(wide, base, [["m", 2200, 60, 200], ["l", 3600, 52]], ["", 1800, 200]);
    await writeSizes(part, base, [["phone", p.phoneW[0], 52, PHONE_KB], ["phone-l", p.phoneW[1], 46, 170]], ["-phone", 900, 84]);
  }
}

// ---------- Cloud: soft noise in the alpha channel; CSS gives it its colour ----------
const FW = 384, FH = 192;
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const noise = (x, y, wrap) => {
  const xi = Math.floor(x), yi = Math.floor(y), u = ease(x - xi), v = ease(y - yi);
  const a = (i, j) => hash((i + wrap) % wrap, j);
  return mix(mix(a(xi, yi), a(xi + 1, yi), u), mix(a(xi, yi + 1), a(xi + 1, yi + 1), u), v);
};
const cloud = Buffer.alloc(FW * FH * 4, 255);
for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
  let n = 0, amp = 0.5;
  for (let o = 0; o < 4; o++) { const f = 3 * 2 ** o; n += amp * noise((x / FW) * f, (y / FH) * f * 1.4 + o * 17, f); amp /= 2; }
  const edge = ease(y / (FH * 0.4)) * ease((FH - y) / (FH * 0.4));
  cloud[(y * FW + x) * 4 + 3] = 255 * edge * ease((n - 0.25) / 0.45);
}
await sharp(cloud, { raw: { width: FW, height: FH, channels: 4 } }).webp({ quality: 50, alphaQuality: 95, effort: 6 }).toFile(`${out}/cloud.webp`);
console.log("cloud", Math.round((await stat(`${out}/cloud.webp`)).size / 1024), "KB");
