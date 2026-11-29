// Açık zemin logosu üretir: node scripts/logo-light.mjs public/brand/logo.png public/brand/logo-light.png 560
// Parlak (krem) tonları altına, altın tonlarını koyu bronza çeker; saydamlık korunur.
import sharp from "sharp";
const [, , src, out, w] = process.argv;

const img = sharp(src).ensureAlpha();
const { data, info } = await (w ? img.resize(Number(w)) : img).raw().toBuffer({ resolveWithObject: true });
const lo = [0x4a, 0x30, 0x06], mid = [0x86, 0x5b, 0x10], hi = [0xb8, 0x88, 0x2c];
for (let i = 0; i < data.length; i += 4) {
  const L = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
  const t = Math.min(1, Math.max(0, (L - 0.25) / 0.7));
  const [a, b, k] = t < 0.55 ? [lo, mid, t / 0.55] : [mid, hi, (t - 0.55) / 0.45];
  for (let c = 0; c < 3; c++) data[i + c] = Math.round(a[c] + (b[c] - a[c]) * k);
}
await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(out);
console.log(out, info.width, info.height);

