"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";
import { PackArt } from "./PackArt";
import { isRepresentativePhoto } from "@/lib/images";

/** Görsel + küçük resimler (fotoğraf yoksa her boy için ambalaj görseli). */
export function Gallery({ product }: { product: Product }) {
  const [i, setI] = useState(0);
  const v = product.variants[i] ?? product.variants[0];
  return (
    <div className="flex gap-3">
      <div className={`hidden w-16 flex-col gap-2 ${product.variants.length > 1 ? "sm:flex" : ""}`}>
        {product.variants.map((x, k) => (
          <button key={x.id} onClick={() => setI(k)} aria-label={x.label} className={`grid aspect-square place-items-center rounded-md border bg-paper-50 ${k === i ? "border-brand-500" : "border-ink-200 hover:border-ink-400"}`}>
            <PackArt art={product.art} hue={product.hue} name={product.name} brand={product.brand} className="h-12" />
          </button>
        ))}
      </div>
      <div className="product-stage relative aspect-square flex-1 overflow-hidden rounded-xl border border-ink-200/80">
        <ProductImage name={product.name} brand={product.brand} art={product.art} hue={product.hue} image={product.image} label={v.label} sizes="(min-width: 1024px) 40vw, 100vw" priority />
        {isRepresentativePhoto(product.image) && <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[0.68rem] font-medium text-ink-600 shadow-card backdrop-blur">Temsili görsel</span>}
      </div>
    </div>
  );
}
