"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Flame, Percent, Coffee, LayoutGrid, X, ArrowRight } from "lucide-react";
import { useCategories } from "@/components/config/ConfigProvider";
import { useCart } from "@/components/cart/CartProvider";
import { CategoryPhoto } from "@/components/ui/CategoryPhoto";

/**
 * Kategori çubuğu.
 * "Kategoriler" düğmesi tıklanınca tüm kategoriler alt kategorileriyle birlikte açılır (mobilde kategori ekranı);
 * tek tek kategorilerin üzerine gelince o kategorinin alt kategorileri görünür.
 */
export function CategoryBar({ counts, hasDeals = false }: { counts: Record<string, number>; hasDeals?: boolean }) {
  const categories = useCategories();
  const { setCatsOpen } = useCart();
  const [hover, setHover] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!all) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAll(false);
    const onDown = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setAll(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [all]);

  const closeAll = () => {
    setAll(false);
    setHover(null);
  };
  const hovered = !all && hover ? categories.find((x) => x.slug === hover) : undefined;

  return (
    <div ref={ref} className="relative border-t border-ink-100 bg-white" onMouseLeave={() => setHover(null)}>
      <nav className="mx-auto flex max-w-[1320px] items-center gap-0 overflow-x-auto px-2 no-scrollbar sm:px-4">
        {/* Mobil: kategori ekranını açar · Masaüstü: tüm kategoriler paneli */}
        <button onClick={() => setCatsOpen(true)} className="my-1.5 mr-1.5 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-coal-900 px-3.5 py-1.5 text-[0.8rem] font-semibold text-white md:hidden">
          <LayoutGrid className="size-3.5 text-gold-400" /> Kategoriler
        </button>
        <button
          onClick={() => {
            setHover(null);
            setAll((v) => !v);
          }}
          aria-expanded={all}
          className={`my-1.5 mr-2 hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-[0.82rem] font-semibold transition md:flex ${all ? "bg-brand-500 text-coal-950" : "bg-coal-900 text-white hover:bg-coal-800"}`}
        >
          {all ? <X className="size-4" /> : <LayoutGrid className="size-4 text-gold-400" />} Kategoriler
          <ChevronDown className={`size-3.5 transition ${all ? "rotate-180" : "text-white/60"}`} />
        </button>
        {hasDeals && (
          <Link href="/urunler?etiket=indirim" onMouseEnter={() => setHover(null)} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-[0.85rem] font-bold text-brand-700 hover:bg-brand-50">
            <Percent className="size-3.5" /> Fırsatlar
          </Link>
        )}
        <Link href="/urunler" onMouseEnter={() => setHover(null)} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-[0.85rem] font-semibold text-ink-800 hover:text-brand-700">
          <Flame className="size-3.5 text-brand-600" /> Tüm Ürünler
        </Link>
        <Link href="/ozel-harman" onMouseEnter={() => setHover(null)} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-[0.85rem] font-semibold text-gold-600 hover:text-brand-800">
          <Coffee className="size-3.5" /> Özel Harman
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/kategori/${c.slug}`}
            onMouseEnter={() => setHover(c.slug)}
            onClick={closeAll}
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap px-2.5 py-2.5 text-[0.82rem] font-medium transition ${hovered?.slug === c.slug ? "text-brand-700 shadow-[inset_0_-2px_0_#bd8c30]" : "text-ink-700 hover:text-brand-700"}`}
          >
            {c.name}
            <ChevronDown className="hidden size-3 text-ink-300 xl:block" />
          </Link>
        ))}
      </nav>

      {/* Tüm kategoriler (tıklayınca) */}
      {all && (
        <div className="absolute inset-x-0 top-full z-40 hidden max-h-[calc(100vh-11rem)] overflow-y-auto border-t border-ink-100 bg-white shadow-menu animate-slide-down md:block">
          <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-x-8 gap-y-7 px-4 py-7 lg:grid-cols-4">
            {categories.map((c) => (
              <div key={c.slug} className="min-w-0">
                <Link href={`/kategori/${c.slug}`} onClick={closeAll} className="group flex items-center gap-3">
                  <CategoryPhoto category={c} eager className="size-12 shrink-0 rounded-xl" imgClassName="transition duration-500 group-hover:scale-110" iconClassName="size-5" />
                  <span className="min-w-0">
                    <span className="block truncate text-[0.95rem] font-semibold text-ink-900 group-hover:text-brand-700">{c.name}</span>
                    <span className="block text-xs text-ink-500">{counts[c.slug] ?? 0} ürün</span>
                  </span>
                </Link>
                <ul className="mt-3 space-y-1.5 border-l border-ink-100 pl-4 text-sm">
                  {c.subcategories.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/kategori/${c.slug}/${s.slug}`} onClick={closeAll} className="text-ink-700 transition hover:text-brand-700">
                        {s.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href={`/kategori/${c.slug}`} onClick={closeAll} className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline">
                      Tümünü gör <ArrowRight className="size-3.5" />
                    </Link>
                  </li>
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tek kategori (üzerine gelince) */}
      {hovered && (
        <div className="absolute inset-x-0 top-full z-40 hidden border-t border-ink-100 bg-white shadow-menu lg:block animate-fade-in">
          <div className="mx-auto grid max-w-[1320px] grid-cols-[1fr_280px] gap-8 px-4 py-6">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <CategoryPhoto category={hovered} eager className="size-11 shrink-0 rounded-xl" iconClassName="size-5" />
                <div>
                  <p className="font-semibold text-ink-900">{hovered.name}</p>
                  <p className="text-xs text-ink-500">
                    {counts[hovered.slug] ?? 0} ürün · {hovered.short}
                  </p>
                </div>
              </div>
              <ul className="grid grid-cols-3 gap-x-6 gap-y-2 text-sm">
                <li>
                  <Link href={`/kategori/${hovered.slug}`} onClick={closeAll} className="font-semibold text-brand-700 hover:underline">
                    Tüm {hovered.name}
                  </Link>
                </li>
                {hovered.subcategories.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/kategori/${hovered.slug}/${s.slug}`} onClick={closeAll} className="text-ink-700 hover:text-brand-700 hover:underline">
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <Link href={`/kategori/${hovered.slug}`} onClick={closeAll} className="group relative isolate flex min-h-40 flex-col justify-end overflow-hidden rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${hovered.color}, ${hovered.color}cc)` }}>
              {hovered.image && (
                <>
                  <CategoryPhoto category={hovered} eager className="absolute inset-0 -z-10" imgClassName="transition duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 -z-10 bg-gradient-to-t from-coal-950/90 via-coal-950/35 to-coal-950/5" />
                </>
              )}
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">{counts[hovered.slug] ?? 0} ürün</p>
              <p className="mt-1 text-lg font-semibold leading-tight">{hovered.name}</p>
              <p className="mt-1 text-xs opacity-80">Tümünü incele →</p>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
