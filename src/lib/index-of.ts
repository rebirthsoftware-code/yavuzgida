import type { Product, ProductIndex } from "./types";

/** Tam üründen hafif liste kaydı üretir (sunucu bileşenlerinden satırlara geçerken) */
export function toIndex(p: Product): ProductIndex {
  return {
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    art: p.art,
    rating: p.rating,
    reviews: p.reviews,
    sold: p.sold,
    category: p.category,
    subcategory: p.subcategory,
    tags: p.tags,
    variants: p.variants,
    hue: p.hue,
    popularity: p.popularity,
    createdAt: p.createdAt,
    ...(p.image ? { image: p.image } : {}),
    ...(p.panelOnly ? { panelOnly: true } : {}),
  };
}

export const minPriceOf = (p: ProductIndex) => Math.min(...p.variants.map((v) => v.price));
/** Fiyatı girilmemiş ürün: mağazada "Fiyat sorunuz" olarak gösterilir, sepete eklenmez. */
export const priceOnRequest = (price: number) => !(price > 0);
export const inStockOf = (p: ProductIndex) => p.variants.some((v) => v.inStock);
