"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Check, Truck, MessageCircle } from "lucide-react";
import { useState } from "react";
import type { ProductIndex } from "@/lib/types";
import { useCart } from "@/components/cart/CartProvider";
import { formatPrice } from "@/lib/format";
import { Stars } from "@/components/ui/Stars";
import { ProductImage } from "./ProductImage";
import { useSiteConfig } from "@/components/config/ConfigProvider";
import { priceOnRequest } from "@/lib/index-of";
import { whatsappLink } from "@/lib/whatsapp";

/** Pazar yeri ürün kartı: görsel, rozetler, marka + ad, puan, fiyat, sepete ekle. */
export function ProductCard({ p, priority, compact }: { p: ProductIndex; priority?: boolean; compact?: boolean }) {
  const { commerce, contact } = useSiteConfig();
  const { add, qtyOf, showPrices, base } = useCart();
  const v = p.variants.find((x) => x.inStock) ?? p.variants[0];
  const inCart = qtyOf(p.slug, v.id);
  const [fav, setFav] = useState(false);
  const [flash, setFlash] = useState(false);
  const pct = v.oldPrice ? Math.round((1 - v.price / v.oldPrice) * 100) : 0;
  const ask = showPrices && priceOnRequest(v.price);
  const freeShip = !ask && v.price >= commerce.freeShippingThreshold;
  const soldLabel = p.sold >= 1000 ? `${(p.sold / 1000).toFixed(1).replace(".0", "")}B+` : `${p.sold}`;

  const addToCart = () => {
    add({ slug: p.slug, variantId: v.id, name: p.name, brand: p.brand, variantLabel: v.label, sku: v.sku, price: v.price, qty: 1, hue: p.hue, art: p.art, image: p.image, category: p.category });
    setFlash(true);
    setTimeout(() => setFlash(false), 1000);
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200/60 bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-hover">
      <Link href={`${base}/urun/${p.slug}`} className="product-stage relative block aspect-[4/5] overflow-hidden" aria-label={p.name}>
        <ProductImage name={p.name} brand={p.brand} art={p.art} hue={p.hue} image={p.image} label={v.label} priority={priority} className="transition-transform duration-500 group-hover:scale-[1.05]" />
        <span className="absolute left-2 top-2 flex flex-col gap-1">
          {showPrices && pct > 0 && <span className="rounded bg-red-600 px-1.5 py-0.5 text-[0.7rem] font-extrabold text-white">%{pct}</span>}
          {p.tags.includes("cok-satan") && <span className="rounded bg-brand-500 px-1.5 py-0.5 text-[0.65rem] font-bold text-coal-950">Çok Satan</span>}
          {p.tags.includes("yeni") && <span className="rounded bg-brand-700 px-1.5 py-0.5 text-[0.65rem] font-bold text-white">Yeni</span>}
        </span>
        {p.variants.length > 1 && <span className="absolute bottom-2 left-2 rounded bg-white/90 px-1.5 py-0.5 text-[0.65rem] font-semibold text-ink-700">+{p.variants.length - 1} boy</span>}
      </Link>
      <button
        onClick={() => setFav((f) => !f)}
        aria-label="Favorilere ekle"
        className={`absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-white/90 opacity-0 shadow-card backdrop-blur transition focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100 ${fav ? "text-brand-600" : "text-ink-400 hover:text-brand-600"}`}
      >
        <Heart className="size-4" fill={fav ? "currentColor" : "none"} />
      </button>

      <div className={`flex flex-1 flex-col ${compact ? "p-2.5" : "p-3"}`}>
        <p lang="en" className="truncate text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-400">{p.brand}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.35rem] font-sans text-[0.84rem] font-medium leading-snug text-ink-900">
          <Link href={`${base}/urun/${p.slug}`} className="transition hover:text-brand-700">
            {p.name} {v.label}
          </Link>
        </h3>
        {p.reviews > 0 && (
          <div className="mt-1.5">
            <Stars rating={p.rating} count={p.reviews} />
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-1 text-[0.65rem] font-semibold">
          {showPrices && freeShip && (
            <span className="inline-flex items-center gap-1 rounded bg-green-100 px-1.5 py-0.5 text-green-600">
              <Truck className="size-3" /> Kargo Bedava
            </span>
          )}
          {p.sold > 0 && <span className="rounded bg-brand-50 px-1.5 py-0.5 text-brand-800">{soldLabel} satıldı</span>}
          {v.caseQty && <span className="rounded-full bg-paper-100 px-2 py-0.5 font-medium text-ink-500">Koli: {v.caseQty} adet</span>}
        </div>
        <div className="mt-auto pt-3">
          {!showPrices ? (
            <span className="text-xs font-semibold text-ink-500">Anlaşmalı fiyatınız geçerlidir</span>
          ) : ask ? (
            <span className="whitespace-nowrap text-sm font-bold text-ink-700">Fiyat sorunuz</span>
          ) : v.oldPrice ? (
            <div className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="whitespace-nowrap text-xs text-ink-400 line-through">{formatPrice(v.oldPrice)}</span>
              <span className="whitespace-nowrap text-[1.05rem] font-bold tracking-tight text-brand-800">{formatPrice(v.price)}</span>
            </div>
          ) : (
            <span className="whitespace-nowrap text-[1.05rem] font-bold tracking-tight text-ink-900">{formatPrice(v.price)}</span>
          )}
          {ask ? (
            <a href={whatsappLink(`Merhaba, ${p.brand} ${p.name} ${v.label} için fiyat almak istiyorum.`, contact.whatsapp)} target="_blank" rel="noopener" className="mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[#25d366] text-[0.8rem] font-semibold text-[#128c4a] transition hover:bg-[#25d366] hover:text-white">
              <MessageCircle className="size-4" /> Fiyat Al
            </a>
          ) : (
          <button
            onClick={addToCart}
            disabled={!v.inStock}
            className={`mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-full border text-[0.8rem] font-semibold transition disabled:opacity-50 ${
              flash ? "border-green-600 bg-green-600 text-white" : inCart > 0 ? "border-brand-500 bg-brand-50 text-brand-800 hover:bg-brand-100" : "border-ink-200 bg-white text-ink-800 hover:border-brand-500 hover:bg-brand-500 hover:text-coal-950"
            }`}
          >
            {flash ? <Check className="size-3.5" /> : <ShoppingCart className="size-3.5" />}
            {flash ? "Eklendi" : inCart > 0 ? `${showPrices ? "Sepette" : "Listede"} (${inCart}) · Ekle` : v.inStock ? (showPrices ? "Sepete Ekle" : "Listeye Ekle") : "Tükendi"}
          </button>
          )}
        </div>
      </div>
    </article>
  );
}
