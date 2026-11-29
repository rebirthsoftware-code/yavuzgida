"use client";

import Link from "next/link";
import { X, ChevronRight } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { CategoryPhoto } from "@/components/ui/CategoryPhoto";
import type { Category } from "@/lib/types";

export function CategorySheet({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const { catsOpen, setCatsOpen, base } = useCart();
  if (!catsOpen) return null;
  return (
    <div className="fixed inset-0 z-[45] flex flex-col bg-paper-50 pb-16 md:hidden" role="dialog" aria-label="Kategoriler">
      <div className="flex items-center justify-between border-b border-ink-200 bg-white px-4 py-3 text-ink-900">
        <h2 className="text-lg">Tüm Kategoriler</h2>
        <button onClick={() => setCatsOpen(false)} aria-label="Kapat" className="grid size-9 place-items-center rounded-lg hover:bg-paper-100">
          <X className="size-5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-2.5">
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              href={`${base}/kategori/${c.slug}`}
              onClick={() => setCatsOpen(false)}
              className={`relative isolate block h-28 overflow-hidden rounded-xl bg-coal-900 shadow-card ${i === 0 && categories.length % 2 === 1 ? "col-span-2" : ""}`}
            >
              <CategoryPhoto category={c} eager className="absolute inset-0 -z-10" iconClassName="size-10 -translate-y-3 opacity-70" />
              {c.image && <span className="absolute inset-0 -z-10 bg-gradient-to-t from-coal-950/90 via-coal-950/20 to-transparent" />}
              <span className={`absolute inset-x-0 bottom-0 p-2.5 ${c.image ? "text-white" : "text-ink-900"}`}>
                <span className="block text-sm font-bold leading-tight">{c.name}</span>
                <span className={`block text-[0.68rem] ${c.image ? "text-white/75" : "text-ink-500"}`}>{counts[c.slug] ?? 0} ürün</span>
              </span>
            </Link>
          ))}
        </div>
        <ul className="mt-4 divide-y divide-ink-100 rounded-lg bg-white shadow-card">
          {categories.map((c) => (
            <li key={c.slug}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-ink-900">
                  {c.name}
                  <ChevronRight className="size-4 text-ink-400 transition group-open:rotate-90" />
                </summary>
                <ul className="pb-2">
                  {c.subcategories.map((s) => (
                    <li key={s.slug}>
                      <Link href={`${base}/kategori/${c.slug}/${s.slug}`} onClick={() => setCatsOpen(false)} className="block px-6 py-1.5 text-sm text-ink-600">
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
