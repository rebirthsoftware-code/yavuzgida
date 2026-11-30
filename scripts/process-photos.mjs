/**
 * Temsili (ambalajsız) ürün fotoğraflarını kare kırpıp webp'e çevirir: 800×800, kadrajı doldurur.
 * Markalı ambalaj fotoğrafı olmayan dökme ürünler (bitki çayı, çekirdek kahve vb.) içindir;
 * beyaz zeminli ambalaj fotoğrafları için `process-images.mjs` kullanılır.
 *
 *   node scripts/process-photos.mjs <eslesme.tsv>
 *
 * TSV satırı:  <kaynak dosya>\t<marka-klasörü>/<urun-slug>[\t<hizalama: centre|north|south|east|west|attention>]
 * Çıktı:       gorseller/urunler/<marka-klasörü>/<urun-slug>.webp
 * `gorseller/urunler/yavuz-gida/` altındaki görseller sitede "temsili görsel" olarak, kadrajı doldurarak gösterilir (lib/images.ts).
 */
import sharp from "sharp";
import { readFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const list = readFileSync(process.argv[2], "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
let ok = 0;
for (const line of list) {
  const [src, target, position = "centre"] = line.split("\t");
  const out = join(ROOT, "gorseller/urunler", `${target}.webp`);
  mkdirSync(dirname(out), { recursive: true });
  try {
    await sharp(src).rotate().resize(800, 800, { fit: "cover", position }).webp({ quality: 78 }).toFile(out);
    ok++;
    console.log(`${target}.webp  ${(statSync(out).size / 1024).toFixed(0)} KB`);
  } catch (e) {
    console.error(`HATA ${src}: ${e.message}`);
  }
}
console.log(`${ok}/${list.length} fotoğraf işlendi`);
