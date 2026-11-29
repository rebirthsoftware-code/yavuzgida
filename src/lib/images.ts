import { site } from "./site";

/**
 * Görsel adresi çözümleyici.
 *  - Tam adres (https://…) veya kök yol (/…) aynen kullanılır.
 *  - Göreli yol (ör. "urunler/unicomix/x.webp") GitHub'daki `gorseller/` klasöründen CDN ile çekilir.
 */
export function imageUrl(src: string | undefined | null): string | undefined {
  if (!src) return undefined;
  if (/^(https?:)?\/\//.test(src) || src.startsWith("/") || src.startsWith("data:")) return src;
  return `${site.images.base}/${src.replace(/^\.?\//, "")}`;
}
