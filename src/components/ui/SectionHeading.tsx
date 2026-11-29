import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function SectionHeading({ title, sub, href, linkLabel = "Tümünü Gör", children }: { title: string; sub?: string; href?: string; linkLabel?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <span aria-hidden className="mb-2 block h-[3px] w-9 rounded-full bg-gold" />
        <h2 className="text-[1.35rem] leading-tight text-ink-900 sm:text-[1.7rem]">{title}</h2>
        {sub && <p className="mt-1 text-sm text-ink-500">{sub}</p>}
      </div>
      <div className="flex items-center gap-3">
        {children}
        {href && (
          <Link href={href} className="group/all inline-flex items-center gap-0.5 rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-brand-800 transition hover:border-brand-500 hover:bg-brand-50">
            {linkLabel} <ChevronRight className="size-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
