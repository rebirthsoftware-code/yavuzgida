"use client";

import Link from "next/link";
import { useSiteConfig } from "@/components/config/ConfigProvider";
import { Truck, Boxes, BadgePercent, Building2, Store, Coffee, MessageCircle } from "lucide-react";
import type { TileIcon, TileStyle } from "@/lib/content";

const ICONS: Record<TileIcon, typeof Truck> = { truck: Truck, percent: BadgePercent, boxes: Boxes, building: Building2, store: Store, coffee: Coffee, chat: MessageCircle };
/** Kutu zemini + metin rengi (tümü aynı palette: fildişi, altın, kahve, koyu yeşil) */
export const TILE_STYLES: Record<TileStyle, string> = {
  green: "banner-d text-white",
  orange: "banner-b text-coal-950",
  blue: "banner-a text-white",
  white: "bg-white border border-ink-200 text-ink-900",
  coal: "bg-coal-900 text-white",
};
const TILE_ICON: Record<TileStyle, string> = {
  green: "bg-white/10 text-gold-300",
  orange: "bg-coal-950/10 text-coal-950",
  blue: "bg-white/10 text-gold-300",
  white: "bg-brand-50 text-brand-700 ring-1 ring-brand-200",
  coal: "bg-gold-500/15 text-gold-400",
};

/**
 * Avantaj şeridi. Kutuların hepsi "Beyaz" ise tek parça, ince çizgilerle bölünmüş sade bir şerit olur;
 * yönetimden renkli kutu seçilirse ayrı kartlar hâlinde gösterilir.
 */
export function CampaignTiles() {
  const tiles = useSiteConfig().tiles;
  if (tiles.length === 0) return null;
  const plain = tiles.every((t) => (t.style ?? "white") === "white");
  if (plain)
    return (
      <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-ink-200/70 bg-white lg:grid-cols-4">
        {tiles.map((t, i) => {
          const I = ICONS[t.icon] ?? Truck;
          return (
            <Link
              key={t.id}
              href={t.href || "/"}
              className={`group flex items-center gap-3 px-4 py-3.5 transition hover:bg-brand-50 sm:px-5 ${i % 2 === 1 ? "border-l border-ink-100" : ""} ${i >= 2 ? "max-lg:border-t max-lg:border-ink-100" : ""} ${i > 0 ? "lg:border-l lg:border-ink-100" : ""}`}
            >
              <I className="size-5 shrink-0 text-brand-600 sm:size-6" strokeWidth={1.6} />
              <span className="min-w-0">
                <span className="block text-[0.8rem] font-semibold leading-tight text-ink-900 sm:text-sm">{t.title}</span>
                <span className="mt-0.5 block text-[0.7rem] leading-tight text-ink-500 sm:text-xs">{t.text}</span>
              </span>
            </Link>
          );
        })}
      </div>
    );
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t) => {
        const I = ICONS[t.icon] ?? Truck;
        return (
          <Link key={t.id} href={t.href || "/"} className={`flex items-center gap-3 rounded-xl p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-hover ${TILE_STYLES[t.style] ?? TILE_STYLES.white}`}>
            <span className={`grid size-11 shrink-0 place-items-center rounded-full ${TILE_ICON[t.style] ?? TILE_ICON.white}`}>
              <I className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-bold leading-tight">{t.title}</span>
              <span className="mt-0.5 block text-xs opacity-75">{t.text}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
