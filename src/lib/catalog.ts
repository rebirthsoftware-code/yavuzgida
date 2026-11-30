import type { Product, ProductIndex } from "./types";
import { categories, categoryMap } from "./categories";
import { mergeCatalog, effectiveCategories } from "./content";
import type { Category } from "./types";
import { toIndex } from "./index-of";
import { loadContent } from "@/server/content-cache";
import catalogJson from "@/data/catalog.json";

/**
 * Katalog erişimi (sunucu tarafı).
 * Temel ürünler `data/catalog.json`dan gelir; yönetim panelindeki düzenlemeler (fiyat, stok, ad,
 * görsel, gizleme, yeni ürün) üstüne bindirilir. Sonuç içerik önbelleğiyle birlikte yenilenir.
 */
export const baseProducts = catalogJson as Product[];

export type Catalog = {
  products: Product[];
  index: ProductIndex[];
  bySlug: Map<string, Product>;
  counts: Record<string, number>;
  brands: string[];
};

/** "shop": herkese açık mağaza (yalnızca panele özel ürünler hariç) · "panel": anlaşmalı müşteri paneli (tümü) */
export type Scope = "shop" | "panel";

export async function getCatalog(scope: Scope = "shop"): Promise<Catalog> {
  const { patches, customs, config } = await loadContent();
  const visible = new Set(effectiveCategories(config, undefined, scope).map((c) => c.slug));
  const products = mergeCatalog(baseProducts, patches, customs).filter((p) => visible.has(p.category) && (scope === "panel" || !p.panelOnly));
  const counts: Record<string, number> = {};
  for (const p of products) counts[p.category] = (counts[p.category] ?? 0) + 1;
  return {
    products,
    index: products.map(toIndex),
    bySlug: new Map(products.map((p) => [p.slug, p])),
    counts,
    brands: [...new Set(products.map((p) => p.brand))].sort((a, b) => a.localeCompare(b, "tr")),
  };
}

export async function getProducts(scope: Scope = "shop"): Promise<Product[]> {
  return (await getCatalog(scope)).products;
}

export async function getProduct(slug: string, scope: Scope = "shop"): Promise<Product | undefined> {
  return (await getCatalog(scope)).bySlug.get(slug);
}

export function minPrice(p: Product): number {
  return Math.min(...p.variants.map((v) => v.price));
}

export async function productsIn(category: string, subcategory?: string, scope: Scope = "shop"): Promise<Product[]> {
  return (await getProducts(scope)).filter((p) => p.category === category && (!subcategory || p.subcategory === subcategory));
}

export async function countIn(category: string, subcategory?: string, scope: Scope = "shop"): Promise<number> {
  return (await productsIn(category, subcategory, scope)).length;
}

export async function categoryCounts(scope: Scope = "shop"): Promise<Record<string, number>> {
  return (await getCatalog(scope)).counts;
}

export async function bestSellers(limit = 12, scope: Scope = "shop"): Promise<Product[]> {
  return [...(await getProducts(scope))].sort((a, b) => b.popularity - a.popularity).slice(0, limit);
}

export async function newArrivals(limit = 12): Promise<Product[]> {
  return [...(await getProducts())].sort((a, b) => (a.createdAt === b.createdAt ? b.popularity - a.popularity : a.createdAt < b.createdAt ? 1 : -1)).slice(0, limit);
}

export async function discounted(limit = 12): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.tags.includes("indirim")).sort((a, b) => b.popularity - a.popularity).slice(0, limit);
}

export async function related(p: Product, limit = 8, scope: Scope = "shop"): Promise<Product[]> {
  const all = await getProducts(scope);
  const same = all.filter((x) => x.slug !== p.slug && x.subcategory === p.subcategory && x.category === p.category);
  const more = all.filter((x) => x.slug !== p.slug && x.category === p.category && x.subcategory !== p.subcategory);
  return [...same, ...more].slice(0, limit);
}

export async function getBrands(): Promise<string[]> {
  return (await getCatalog()).brands;
}

/** Yönetim ayarları uygulanmış kategori listesi (gizliler hariç, adlar güncel). */
export async function getCategories(scope: Scope = "shop"): Promise<Category[]> {
  const { config } = await loadContent();
  return effectiveCategories(config, undefined, scope);
}

export async function getCategoryBySlug(slug: string, scope: Scope = "shop"): Promise<Category | undefined> {
  return (await getCategories(scope)).find((c) => c.slug === slug);
}

export { categories, categoryMap };
