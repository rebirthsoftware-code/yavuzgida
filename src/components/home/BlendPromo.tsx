import Link from "next/link";
import { ArrowRight, Coffee, Tag, Flame } from "lucide-react";
import { PackArt } from "@/components/product/PackArt";
import { getSiteConfig } from "@/lib/site-config";
import { t } from "@/lib/content";

/** Özel harman (private label espresso) tanıtım bandı. */
export async function BlendPromo() {
  const config = await getSiteConfig();
  const tx = (k: string) => t(config, k);
  return (
    <section className="relative overflow-hidden rounded-3xl border border-brand-200/80 bg-[radial-gradient(900px_420px_at_88%_10%,#f3e2bd_0%,#fbf6ea_55%,#fffdf8_100%)] text-ink-900">
      <div className="grid gap-6 p-6 sm:p-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <div>
          <p className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-brand-700">
            <span className="inline-block h-px w-7 bg-brand-500" /> {tx("blend.kicker")}
          </p>
          <h2 className="mt-3 text-2xl leading-tight sm:text-[2.1rem]">{tx("blend.title")}</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-700 sm:text-[0.95rem]">
            {tx("blend.text")}
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-700">
            <li className="flex items-center gap-1.5">
              <Coffee className="size-4 text-brand-600" /> {tx("blend.b1")}
            </li>
            <li className="flex items-center gap-1.5">
              <Tag className="size-4 text-brand-600" /> {tx("blend.b2")}
            </li>
            <li className="flex items-center gap-1.5">
              <Flame className="size-4 text-brand-600" /> {tx("blend.b3")}
            </li>
          </ul>
          <Link href="/ozel-harman" className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-coal-950 shadow-[0_10px_24px_-12px_rgb(150_105_26/0.7)] hover:brightness-105">
            {tx("blend.cta")} <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="hidden items-end justify-center gap-3 lg:flex">
          {[
            { b: "NOVA COFFEE", n: "House Espresso", h: 24 },
            { b: "KADIKÖY ROASTERS", n: "Signature Blend", h: 18 },
            { b: "SİZİN MARKANIZ", n: "Espresso Blend", h: 30 },
          ].map((x, i) => (
            <div key={x.b} className={i === 1 ? "w-[32%]" : "w-[26%]"}>
              <PackArt art="pouch" hue={x.h} name={x.n} brand={x.b} label="1 kg" className="w-full drop-shadow-[0_18px_22px_rgba(80,50,15,0.28)]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
