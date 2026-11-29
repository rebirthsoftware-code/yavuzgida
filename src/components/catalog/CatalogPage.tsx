import { Suspense } from "react";
import Link from "next/link";
import { Catalog } from "./Catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { Category } from "@/lib/types";
import { CategoryPhoto } from "@/components/ui/CategoryPhoto";
import { Coffee, ArrowRight } from "lucide-react";

export function CatalogPage({
  title,
  count,
  crumbs,
  fixedCategory,
  fixedSub,
  category,
  subCounts,
  base = "",
}: {
  title: string;
  count: number;
  crumbs: { label: string; href?: string }[];
  fixedCategory?: string;
  fixedSub?: string;
  category?: Category;
  subCounts?: Record<string, number>;
  /** Panelde "/panel" */
  base?: string;
}) {
  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-12 pt-3">
      <Breadcrumbs items={crumbs} home={base ? { label: "Panel", href: base } : undefined} />
      {category?.image ? (
        <div className="relative isolate mt-3 overflow-hidden rounded-xl bg-coal-900 text-white">
          <CategoryPhoto category={category} eager className="absolute inset-y-0 right-0 -z-10 w-full sm:w-[52%]" imgClassName="object-[center_38%]" />
          <span className="absolute inset-0 -z-10 bg-gradient-to-r from-coal-950 via-coal-950/85 to-coal-950/30 sm:from-[48%] sm:via-coal-950/60 sm:via-[66%] sm:to-transparent" />
          <div className="max-w-2xl px-4 py-5 sm:px-7 sm:py-7">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-gold-400">
              {fixedSub ? `${category.name} · ` : ""}
              {count} ürün
            </p>
            <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">{title}</h1>
            {!fixedSub && category.description && <p className="mt-2 line-clamp-2 text-sm text-white/80">{category.description}</p>}
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-xl text-ink-900 sm:text-2xl">{title}</h1>
          <span className="text-sm text-ink-500">{count} ürün</span>
        </div>
      )}
      {category && !fixedSub && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {category.subcategories.map((s) => (
            <Link key={s.slug} href={`${base}/kategori/${category.slug}/${s.slug}`} className="shrink-0 rounded-full border border-ink-200 bg-white px-3.5 py-1.5 text-sm font-medium text-ink-700 transition hover:border-orange-500 hover:text-orange-600">
              {s.name} <span className="text-ink-400">({subCounts?.[s.slug] ?? 0})</span>
            </Link>
          ))}
        </div>
      )}
      {fixedCategory === "kahve" && !base && (
        <Link href="/ozel-harman" className="mt-4 flex items-center gap-4 rounded-xl bg-coal-900 px-5 py-4 text-white transition hover:bg-coal-800">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-400">
            <Coffee className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">Kendi markanızla espresso: Özel Harman</span>
            <span className="block text-xs text-ink-300">Orijin oranlarını belirleyin, markanızın adıyla paketleyelim. Minimum 10 kg.</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-gold-400" />
        </Link>
      )}
      <div className="mt-4">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-white" />}>
          <Catalog fixedCategory={fixedCategory} fixedSub={fixedSub} />
        </Suspense>
      </div>
    </div>
  );
}
