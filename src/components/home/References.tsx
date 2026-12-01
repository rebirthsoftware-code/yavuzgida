"use client";

import Link from "next/link";
import { useSiteConfig, useText } from "@/components/config/ConfigProvider";
import { BadgeCheck, MapPin, ArrowRight } from "lucide-react";

const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toLocaleUpperCase("tr-TR");

/**
 * Referanslar (güven bölümü): solda başlık ve rakamlar, sağda çalışılan işletmeler.
 * Mobilde işletmeler üçer satırlık sayfalar hâlinde yana kaydırılır (adlar kesilmez);
 * `compact` (kurumsal sayfa) düzeninde başlık üstte, liste altta durur. Logo yoksa monogram gösterilir.
 */
export function References({ compact = false }: { compact?: boolean }) {
  const { references, referenceStats: stats } = useSiteConfig();
  const title = useText("home.refs.title");
  const sub = useText("home.refs.sub");
  const note = useText("home.refs.note");
  // Referans girilmemişse bölüm hiç gösterilmez (örnek / uydurma işletme listelenmez)
  if (references.length === 0) return null;
  const side = !compact;
  return (
    <section className={`overflow-hidden rounded-3xl border border-ink-200/70 bg-white ${side ? "lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.65fr)]" : ""}`}>
      {/* Başlık + rakamlar */}
      <div className={`bg-[linear-gradient(160deg,#fbf6ea_0%,#fffdf8_100%)] p-6 sm:p-9 ${side ? "flex flex-col border-b border-ink-100 lg:border-b-0 lg:border-r" : "grid gap-6 border-b border-ink-100 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-10"}`}>
        <div>
          <p className="flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-brand-700">
            <span className="inline-block h-px w-7 bg-brand-500" /> Referanslarımız
          </p>
          <h2 className="mt-3 text-[1.6rem] leading-tight text-ink-900 sm:text-[2rem]">{title}</h2>
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ink-600">{sub}</p>
        </div>
        <div className={side ? "mt-6 flex flex-1 flex-col" : ""}>
          {stats.length > 0 && (
            <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-brand-200/80 bg-brand-200/80 ${side ? "" : "sm:grid-cols-4"}`}>
              {stats.map((s) => (
                <div key={s.label} className="bg-white px-4 py-4 sm:px-5">
                  <dt className="font-display text-[1.7rem] leading-none text-ink-900 sm:text-[2rem]">{s.value}</dt>
                  <dd className="mt-1.5 text-[0.66rem] font-medium uppercase tracking-[0.12em] text-ink-500">{s.label}</dd>
                </div>
              ))}
            </dl>
          )}
          {side && (
            <Link href="/kurumsal" className="mt-6 inline-flex h-11 items-center justify-center gap-2 self-start rounded-full bg-coal-900 px-6 text-sm font-semibold text-white transition hover:bg-coal-800 max-sm:self-stretch">
              Kurumsal teklif alın <ArrowRight className="size-4 text-gold-400" />
            </Link>
          )}
        </div>
      </div>

      {/* İşletmeler */}
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-3 sm:px-6">
          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-ink-500 sm:text-[0.66rem] sm:tracking-[0.18em]">Birlikte çalıştığımız işletmeler</p>
          <p className="shrink-0 text-xs text-ink-400 sm:hidden">Kaydırın →</p>
        </div>
        <ul
          className={`-mb-px -mr-px grid flex-1 snap-x snap-mandatory auto-cols-[84%] grid-flow-col grid-rows-3 overflow-x-auto no-scrollbar sm:auto-cols-auto sm:grid-flow-row sm:grid-rows-none sm:grid-cols-2 sm:overflow-visible ${side ? "xl:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-4"}`}
        >
          {references.map((r) => (
            <li key={r.name} className="flex snap-start items-center gap-3.5 border-b border-r border-ink-100 px-5 py-4 sm:px-6">
              {r.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.logo} alt="" className="size-12 shrink-0 rounded-xl object-contain" />
              ) : (
                <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-50 font-display text-[0.95rem] text-brand-800 ring-1 ring-brand-200">
                  {initials(r.name)}
                </span>
              )}
              <span className="min-w-0">
                <span className="flex items-start gap-1 text-[0.92rem] font-semibold leading-tight text-ink-900">
                  <span className="min-w-0">{r.name}</span>
                  <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-brand-600" aria-label="Doğrulanmış referans" />
                </span>
                <span className="mt-0.5 block text-xs text-ink-500">{r.type}</span>
                <span className="mt-0.5 flex items-center gap-1 text-[0.7rem] text-ink-400">
                  <MapPin className="size-3 shrink-0" /> {r.city}
                  {r.since ? ` · ${r.since}'den beri` : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-ink-100 bg-paper-50 px-5 py-3 text-xs text-ink-500 sm:px-6">
          <p>{note}</p>
          {!side && (
            <Link href="/kurumsal#teklif" className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline">
              Kurumsal teklif alın <ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
