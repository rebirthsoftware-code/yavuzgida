/**
 * Ürün görsellerini siteye uygun hâle getirir: kenar boşluğunu kırpar, 800×800 beyaz kareye ortalar, webp'e çevirir.
 *
 *   node scripts/process-images.mjs <eslesme.tsv>
 *
 * TSV satırı:  <kaynak dosya>\t<marka-klasörü>/<urun-slug>
 * Çıktı:       gorseller/urunler/<marka-klasörü>/<urun-slug>.webp   (GitHub'da durur; site jsDelivr üzerinden çeker)
 * Ardından `node scripts/build-catalog.mjs` görselleri ürünlere otomatik bağlar.
 */
import sharp from "sharp";
import { readFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SIZE = 800;
const PAD = 56;
const list = readFileSync(process.argv[2], "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
let ok = 0;
for (const line of list) {
  const [src, target] = line.split("\t");
  const out = join(ROOT, "gorseller/urunler", `${target}.webp`);
  mkdirSync(dirname(out), { recursive: true });
  try {
    const flat = await sharp(src).rotate().flatten({ background: "#ffffff" }).toBuffer();
    const trimmed = await sharp(flat).trim({ background: "#ffffff", threshold: 14 }).toBuffer();
    const inner = await sharp(trimmed).resize(SIZE - PAD * 2, SIZE - PAD * 2, { fit: "inside", withoutEnlargement: false }).toBuffer();
    await sharp({ create: { width: SIZE, height: SIZE, channels: 3, background: "#ffffff" } }).composite([{ input: inner, gravity: "centre" }]).webp({ quality: 82 }).toFile(out);
    ok++;
    console.log(`${target}.webp  ${(statSync(out).size / 1024).toFixed(0)} KB`);
  } catch (e) {
    console.error(`HATA ${src}: ${e.message}`);
  }
}
console.log(`${ok}/${list.length} görsel işlendi`);
