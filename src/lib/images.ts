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

/**
 * Temsili fotoğraf mı? Markalı ambalaj fotoğrafı olmayan dökme ürünlerde (bitki çayı, çekirdek kahve vb.)
 * ürünü gösteren serbest lisanslı fotoğraf kullanılır; bunlar `urunler/yavuz-gida/` altında durur,
 * kadrajı doldurarak gösterilir ve ürün sayfasında "Temsili görsel" notu taşır (bkz. scripts/process-photos.mjs).
 */
export function isRepresentativePhoto(src: string | undefined | null): boolean {
  return Boolean(src && /(^|\/)urunler\/yavuz-gida\//.test(src));
}
