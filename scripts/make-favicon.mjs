import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const logoPng = path.join(root, "public", "img", "logo.png");
const outIco = path.join(root, "app", "favicon.ico");
const outPublicIco = path.join(root, "public", "favicon.ico");

const trimmed = await sharp(logoPng).trim({ threshold: 10 }).png().toBuffer();

async function sizeSquare(size) {
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: await sharp(trimmed)
          .resize(Math.round(size * 0.86), Math.round(size * 0.86), {
            fit: "contain",
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          })
          .png()
          .toBuffer(),
        gravity: "centre",
      },
    ])
    .png()
    .toBuffer();
}

const buffers = await Promise.all([16, 32, 48].map(sizeSquare));
const ico = await pngToIco(buffers);
fs.writeFileSync(outIco, ico);
fs.writeFileSync(outPublicIco, ico);
console.log("Wrote", outIco, "and", outPublicIco, `(${ico.length} bytes)`);
