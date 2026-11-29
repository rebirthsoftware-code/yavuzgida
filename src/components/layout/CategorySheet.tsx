"use client";

import Link from "next/link";
import { useState } from "react";
import { X, ChevronRight, ArrowRight } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { CategoryPhoto } from "@/components/ui/CategoryPhoto";
import type { Category } from "@/lib/types";

/**
 * Mobil kategori ekranı: solda kategoriler, sağda seçilen kategorinin alt kategorileri.
 * Kategoriye dokununca alt kategoriler hemen sağda görünür; alt menü (Anasayfa · Kategoriler · …) açık kalır.
 */
export function CategorySheet({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const { catsOpen, setCatsOpen, base } = useCart();
  const [sel, setSel] = useState(0);
  if (!catsOpen || categories.length === 0) return null;
  const c = categories[Math.min(sel, categories.length - 1)];
  const close = () => setCatsOpen(false);
  return (
    <div className="fixed inset-x-0 top-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-[45] flex flex-col bg-white md:hidden" role="dialog" aria-label="Kategoriler">
      <div className="flex items-center justify-between border-b border-ink-200 px-4 py-3 text-ink-900">
        <h2 className="text-lg">Kategoriler</h2>
        <button onClick={close} aria-label="Kapat" className="grid size-9 place-items-center rounded-full hover:bg-paper-100">
          <X className="size-5" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1">
        {/* Sol: kategoriler */}
        <ul className="w-[6.5rem] shrink-0 overflow-y-auto border-r border-ink-100 bg-paper-50 no-scrollbar">
          {categories.map((x, i) => (
            <li key={x.slug}>
              <button onClick={() => setSel(i)} aria-current={i === sel} className={`relative flex w-full flex-col items-center gap-1.5 px-2 py-3 text-center transition ${i === sel ? "bg-white" : ""}`}>
                {i === sel && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-brand-500" />}
                <CategoryPhoto category={x} eager className={`size-12 rounded-full ${i === sel ? "ring-2 ring-brand-500 ring-offset-2" : ""}`} iconClassName="size-5" />
                <span className={`text-[0.68rem] leading-tight ${i === sel ? "font-semibold text-ink-900" : "text-ink-600"}`}>{x.name}</span>
              </button>
            </li>
          ))}
        </ul>
        {/* Sağ: seçilen kategorinin alt kategorileri */}
        <div key={c.slug} className="min-w-0 flex-1 animate-fade-in overflow-y-auto p-3.5">
          <Link href={`${base}/kategori/${c.slug}`} onClick={close} className="relative isolate block h-28 overflow-hidden rounded-2xl bg-coal-900">
            <CategoryPhoto category={c} eager className="absolute inset-0 -z-10" iconClassName="size-10 -translate-y-3 opacity-70" />
            {c.image && <span className="absolute inset-0 -z-10 bg-gradient-to-t from-coal-950/90 via-coal-950/25 to-transparent" />}
            <span className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 ${c.image ? "text-white" : "text-ink-900"}`}>
              <span className="min-w-0">
                <span className="block truncate text-base font-semibold leading-tight">{c.name}</span>
                <span className={`block text-[0.7rem] ${c.image ? "text-white/80" : "text-ink-500"}`}>{counts[c.slug] ?? 0} ürün</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[0.7rem] font-semibold text-ink-900">
                Tümü <ArrowRight className="size-3" />
              </span>
            </span>
          </Link>
          {c.short && <p className="mt-2.5 px-0.5 text-xs text-ink-500">{c.short}</p>}
          {c.subcategories.length > 0 && (
            <>
              <p className="mb-1.5 mt-4 px-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink-400">Alt kategoriler</p>
              <ul className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-200/70">
                {c.subcategories.map((s) => (
                  <li key={s.slug}>
                    <Link href={`${base}/kategori/${c.slug}/${s.slug}`} onClick={close} className="flex items-center justify-between gap-2 bg-white px-3.5 py-3 text-sm text-ink-800 active:bg-brand-50">
                      {s.name}
                      <ChevronRight className="size-4 shrink-0 text-ink-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <Link href={`${base}/kategori/${c.slug}`} onClick={close} className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full bg-gold text-sm font-semibold text-coal-950">
            Tüm {c.name} <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
