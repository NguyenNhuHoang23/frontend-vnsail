import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const src = path.join(root, "public", "img", "logo1.jpg");
const outPng = path.join(root, "public", "img", "logo.png");
const outIcoPng = path.join(root, "public", "img", "favicon-temp.png");
const outIco = path.join(root, "app", "favicon.ico");

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

const threshold = 245; // near-white → transparent
for (let i = 0; i < data.length; i += 4) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  if (r >= threshold && g >= threshold && b >= threshold) {
    data[i + 3] = 0;
  }
}

await sharp(data, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .png()
  .toFile(outPng);

// Square favicon with padding, trim empty edges first then fit into 256
const trimmed = await sharp(outPng).trim({ threshold: 10 }).png().toBuffer();
await sharp({
  create: {
    width: 256,
    height: 256,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite([
    {
      input: await sharp(trimmed)
        .resize(220, 220, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer(),
      gravity: "centre",
    },
  ])
  .png()
  .toFile(outIcoPng);

console.log("PNG:", outPng);
console.log("Favicon source PNG:", outIcoPng);
console.log("Size:", info.width, "x", info.height);
