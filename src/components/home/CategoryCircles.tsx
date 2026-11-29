import Link from "next/link";
import type { Category } from "@/lib/types";
import { CategoryPhoto } from "@/components/ui/CategoryPhoto";

/** Kategori daireleri: kapak fotoğrafı, altın çerçeve. Mobilde yatay kayar. */
export function CategoryCircles({ categories }: { categories: Category[] }) {
  return (
    <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-x-6 sm:gap-y-4 sm:overflow-visible sm:px-0 lg:gap-x-9">
      {categories.map((c, i) => (
        <Link key={c.slug} href={`/kategori/${c.slug}`} className="group flex w-[84px] shrink-0 flex-col items-center text-center sm:w-24 lg:w-[7.5rem]">
          <span className="rounded-full bg-gradient-to-br from-gold-400 via-gold-500 to-orange-500 p-[2.5px] shadow-card transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-hover">
            <CategoryPhoto category={c} eager={i < 5} className="size-[74px] rounded-full border-[3px] border-white sm:size-[5.25rem] lg:size-[6.5rem]" imgClassName="transition duration-500 group-hover:scale-110" />
          </span>
          <span className="mt-2 text-[0.74rem] font-semibold leading-tight text-ink-800 group-hover:text-orange-600 lg:text-[0.82rem]">{c.name}</span>
        </Link>
      ))}
    </div>
  );
}
