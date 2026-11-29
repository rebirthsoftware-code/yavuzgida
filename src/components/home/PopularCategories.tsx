import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/lib/types";
import { CategoryPhoto } from "@/components/ui/CategoryPhoto";

/**
 * Kategori vitrin kartları: kapak fotoğrafı üstünde ad ve ürün sayısı.
 * Izgara boş kalmasın diye baştaki kartlar gerektiği kadar iki sütuna yayılır (mobil 2, masaüstü 4 sütun).
 */
export function PopularCategories({ counts, categories }: { counts: Record<string, number>; categories: Category[] }) {
  const picks = categories.slice(0, 8);
  const n = picks.length;
  const wideMobile = n % 2; // ilk kart mobilde geniş
  const wideDesktop = (4 - (n % 4)) % 4; // ilk k kart masaüstünde geniş
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {picks.map((c, i) => {
        const m = i < wideMobile;
        const d = i < wideDesktop;
        const span = m && d ? "col-span-2" : m ? "col-span-2 md:col-span-1" : d ? "md:col-span-2" : "";
        return (
          <Link key={c.slug} href={`/kategori/${c.slug}`} className={`group relative isolate block h-40 overflow-hidden rounded-xl bg-coal-900 shadow-card transition hover:shadow-hover sm:h-48 lg:h-56 ${span}`}>
            <CategoryPhoto category={c} className="absolute inset-0 -z-10" imgClassName="transition duration-700 ease-out group-hover:scale-105" iconClassName="size-14 -translate-y-4 opacity-70" />
            {c.image && <span className="absolute inset-0 -z-10 bg-gradient-to-t from-coal-950/90 via-coal-950/25 to-transparent" />}
            <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white/90 text-coal-900 opacity-0 shadow-card transition duration-300 group-hover:opacity-100 max-md:hidden">
              <ArrowUpRight className="size-4" />
            </span>
            <span className={`absolute inset-x-0 bottom-0 p-3.5 sm:p-4 ${c.image ? "text-white" : "text-ink-900"}`}>
              <span className={`block text-[0.65rem] font-bold uppercase tracking-[0.16em] ${c.image ? "text-gold-400" : "text-ink-500"}`}>{counts[c.slug] ?? 0} ürün</span>
              <span className="mt-0.5 block text-base font-extrabold leading-tight sm:text-lg">{c.name}</span>
              {c.short && <span className={`mt-0.5 line-clamp-1 text-xs ${c.image ? "text-white/75" : "text-ink-500"} ${d || m ? "" : "max-sm:hidden"}`}>{c.short}</span>}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
