import sharp from "sharp";

const original = process.argv[2];
if (!original) throw Error("Provide the original Thijs JPG");
for (const [width, quality] of [[2200,48],[1200,43]]) {
  await sharp(original).resize(width).avif({quality,effort:5}).toFile(`public/media/oresund-${width}.avif`);
}

// Take the open water below the breakwater. Crossfade the last rows
// into the preceding ones so a vertical repeat has no hard seam.
const width = 2048, height = 720, overlap = 128;
const pixels = await sharp(original)
  .extract({ left: 0, top: 4550, width: 4000, height: 1450 })
  .resize(width, height, {fit:"fill"}).removeAlpha().raw().toBuffer();
const stride = width * 3;
for (let y=0; y<overlap; y++) {
  const weight = (1 - Math.cos(Math.PI * y / (overlap-1))) / 2;
  for (let x=0; x<stride; x++) {
    const i = y * stride + x;
    pixels[i] = Math.round(pixels[i+(height-overlap)*stride]*(1-weight) + pixels[i]*weight);
  }
}
await sharp(pixels.subarray(0,(height-overlap)*stride), {
  raw:{width,height:height-overlap,channels:3}
}).resize(1200).webp({quality:70}).toFile("public/media/oresund-water.webp");
